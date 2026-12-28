'use strict';
const fs = require('node:fs/promises');
const { O_RDONLY, O_NOFOLLOW, O_DIRECTORY } = require('node:fs').constants;
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const store = require('./storage');
const sync = require('./sync');

const layouts = { month: '{:%Y/%m}', day: '{:%Y/%m/%d}', year: '{:%Y}', flat: 'none' };
const binary = process.env.IPB_ENGINE || 'icloudpd';
const portBridge = process.env.IPB_PORT_BRIDGE;
const jobs = new Map();
const authStates = new Set(['need_password', 'need_mfa', 'supplied_password', 'supplied_mfa', 'checking_password', 'checking_mfa']);
const workerHost = slot => '127.0.1.' + slot;
const stateFile = account => 'status-' + account.id + '.json';

// Persist only known reason codes, never downloader output.
const diagnostics = [
  ['syncScopeChanged', /manifest belongs to another account, library or configuration/i],
  ['syncManifestAccess', /cannot safely read auto-delete manifest|unsupported manifest version|invalid complete generation|cannot lock auto-delete destination|auto-delete lock is a symbolic link|Skipping overlapping auto-delete run/i],
  ['appleSetup', /Apple iCloud setup is not complete|Webservice not available/i],
  ['appleIndexing', /has not finished indexing|library is still indexing/i],
  ['appleListing', /iCloud listed only \d+ of \d+ items/i],
  ['appleThrottled', /might be trying to throttle|too many requests/i],
  ['appleService', /service (?:temporarily )?unavailable|server returned 503|temporar(?:y|ily) refusing to serve icloudpd/i],
  ['appleWebAccess', /web access to iCloud data is disabled|access iCloud data on the web/i],
  ['appleConsent', /device consent|approval.*trusted device|timed out.*consent/i],
  ['appleLibrary', /Unknown library:|library is still indexing/i],
  ['appleSignIn', /invalid email\/password|failed to initiate srp|failed to verify two.factor|invalid authentication token|failed to log in|authentication required for account/i],
  ['appleTLS', /certificate.verify.failed|SSLCertVerificationError|unable to get local issuer certificate/i],
  ['appleNetwork', /could not connect to iCloud|name resolution|connection (?:refused|timed out|lost)|network is unreachable|ReadTimeout|ConnectTimeout/i],
  ['space', /No space left on device|Disk quota exceeded/i],
  ['unavailable', /read.only file system|Permission denied|Could not create folder/i],
  ['appleDownload', /Could not download|Could not find URL to download|IOError while writing file/i]
];

function reportableError(line) {
  return diagnostics.find(([, pattern]) => pattern.test(line))?.[0] || null;
}

function reportableAppleCode(line) {
  return line.match(/\((ZONE_NOT_FOUND|AUTHENTICATION_FAILED|ACCESS_DENIED|TRY_AGAIN_LATER|421|429|450|500|503|-20101)\)\s*$/)?.[1] || null;
}

function recordEngineCompletion(completion, line) {
  if (/\bAll photos and videos have been downloaded\s*$/.test(line)) completion.complete = true;
  if (!/\b(?:ERROR|CRITICAL)\b/.test(line.slice(0, 40))) return;
  const reason = reportableError(line);
  if (reason === 'appleIndexing') completion.indexing = true;
  else completion.failure = reason || completion.failure || 'engine';
}

function recordInventory(inventory, line) {
  const count = line.match(/\bDownloading (\d+|the first) original,alternative photos? (?:and videos|or video) to /);
  if (count) {
    const total = count[1] === 'the first' ? 1 : Number(count[1]);
    if (Number.isSafeInteger(total)) Object.assign(inventory, { total, checked: 0 });
  }
  const short = line.match(/\biCloud listed only (\d+) of (\d+) items in /);
  if (short) {
    const checked = Number(short[1]);
    const total = Number(short[2]);
    if (Number.isSafeInteger(total) && Number.isSafeInteger(checked) && checked < total) {
      Object.assign(inventory, { total, checked });
    }
  }
}

function engineFailure(exitCode, completion, diagnosis) {
  if (completion.failure) return completion.failure === 'engine' && exitCode !== 0
    ? diagnosis || completion.failure : completion.failure;
  if (exitCode === 0 && (completion.complete || !completion.indexing)) return null;
  return diagnosis || (completion.indexing ? 'appleIndexing' : (exitCode === 2 ? 'engineArgs' : 'engine'));
}

function backupHistory(state) {
  if (Array.isArray(state.history)) return state.history;
  const history = [];
  if (state.finished && ['success', 'error', 'auth'].includes(state.result)) {
    history.push({
      finished: state.finished, result: state.result, error: state.error,
      newFiles: state.totals?.newFiles
    });
  }
  if (state.lastSuccess && state.lastSuccess !== history[0]?.finished) {
    history.push({ finished: state.lastSuccess, result: 'success' });
  }
  return history;
}

function recentBackupHistory(history, now = Date.now()) {
  const cutoff = now - 7 * 24 * 60 * 60 * 1000;
  return history.filter(run => run.finished >= cutoff);
}

function engineArgs(account, cookies, work, listLibraries = false) {
  return ['--webui-host', workerHost(account.slot), '--webui-api', '--password-provider', 'webui',
    '--mfa-provider', 'webui', '--cookie-directory', cookies, '--no-progress-bar', '--log-level', 'info',
    ...(account.adp ? ['--adp-web-access'] : []),
    '--username', account.appleId, ...(listLibraries ? ['--list-libraries'] : [
    '--directory', work, '--folder-structure', layouts[account.layout],
    '--library', account.library, '--size', 'original', '--size', 'alternative', '--live-photo-size', 'original',
    '--file-match-policy', 'name-id7', '--keep-unicode-in-filenames', '--live-photo-mov-filename-policy', 'suffix',
    ...(account.mode === 'sync' ? ['--auto-delete'] : []),
    ...(account.xmp ? ['--xmp-sidecar'] : [])])];
}

function local(job, route, fields) {
  const body = fields ? new URLSearchParams(fields).toString() : null;
  return new Promise((resolve, reject) => {
    const req = http.request({ host: job.host, port: job.port, path: route,
      method: body === null ? 'GET' : 'POST',
      headers: body === null ? {} : { 'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body) } }, res => {
      let content = '';
      res.setEncoding('utf8');
      res.on('data', chunk => {
        content += chunk;
        if (content.length > 65536) req.destroy(Error('engine'));
      });
      res.on('error', reject);
      res.on('end', () => res.statusCode === 200 ? resolve(content) : reject(Error('engine')));
    });
    req.setTimeout(2000, () => req.destroy(Error('engine')));
    req.on('error', reject);
    req.end(body);
  });
}

function available(host, port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(port, host, () => {
      const assigned = server.address().port;
      server.close(error => error ? reject(error) : resolve(assigned));
    });
  });
}

async function privateDir(location) {
  await fs.mkdir(location, { mode: 0o700 }).catch(error => { if (error.code !== 'EEXIST') throw error; });
  if (process.platform === 'win32') {
    if (!(await fs.lstat(location)).isDirectory()) throw Error('privateFolder');
    return;
  }
  const directory = await fs.open(location, O_RDONLY | O_NOFOLLOW | O_DIRECTORY).catch(() => { throw Error('privateFolder'); });
  try {
    const stat = await directory.stat();
    if (stat.uid !== process.geteuid()) throw Error('privateFolder');
    if ((stat.mode & 0o777) !== 0o700) {
      await directory.chmod(0o700).catch(() => { throw Error('privateFolder'); });
      if (((await directory.stat()).mode & 0o777) !== 0o700) throw Error('privateFolder');
    }
  } finally { await directory.close(); }
}

function signal(job, sig) {
  if (!job.child?.pid || job.child.exitCode !== null || job.child.signalCode !== null) return;
  try {
    if (process.platform === 'win32') job.child.kill(sig);
    else process.kill(-job.child.pid, sig);
  } catch (error) { if (error.code !== 'ESRCH') throw error; }
}

async function run(account, job, retry = null) {
  const previous = await store.read(stateFile(account), {});
  let next = { ...previous, history: backupHistory(previous), started: retry?.started ?? Date.now(), result: 'running', next: null, error: null };
  if (!job.listLibraries) await store.write(stateFile(account), next);
  const libraries = new Set();
  let result = 'error';
  let error = 'engine';
  let stateUpdate = Promise.resolve();
  let polling;
  let handshakeTimer;
  let totals;
  const completion = { complete: false, indexing: false, failure: null };
  let diagnosis = null;
  let exitCode = null;
  let permissionsVersion = retry?.permissionsVersion || previous.permissionsVersion;
  let appleCode = null;
  let phase = 'starting';
  const inventory = { total: null, checked: 0 };
  try {
    const archive = job.listLibraries ? null : await store.checkFolder(account.folder, account.minFree);
    if (archive && archive !== account.target) throw Error('targetChanged');
    const working = archive && path.join(archive, '.icloudpd-work-' + account.id);
    if (working) await privateDir(working);
    const journal = working && account.mode === 'sync' ? await sync.prepare(account, working, archive) : null;
    const cookies = path.join(store.data, 'session-' + account.id);
    await privateDir(cookies);
    if (working && !permissionsVersion) {
      await store.repairLegacyPermissions(working, archive, () => job.cancelled);
      permissionsVersion = 1;
    }
    if (store.qnap && !portBridge) throw Error('portBridge');
    job.port = await available(job.host, portBridge ? 0 : 8080);
    if (job.cancelled) throw Error('interrupted');
    const env = { ...process.env, TZ: 'Europe/Berlin' };
    const stdio = ['ignore', 'pipe', 'pipe'];
    if (portBridge) {
      Object.assign(env, { LD_PRELOAD: portBridge, IPB_WORKER_HOST: job.host, IPB_WORKER_PORT: String(job.port) });
      stdio.push('pipe');
    }
    job.child = spawn(binary, engineArgs(account, cookies, working, job.listLibraries), {
      detached: process.platform !== 'win32', stdio, env, windowsHide: true
    });
    job.ready = !portBridge;
    if (portBridge) {
      const proof = job.child.stdio[3];
      proof.setEncoding('utf8');
      let message = '';
      proof.on('data', chunk => {
        if (job.ready || message.length >= 15) return;
        message += chunk;
        if (message === 'ipb-bind-ready\n') {
          job.ready = true;
          clearTimeout(handshakeTimer);
        }
      });
      proof.on('error', () => {});
      handshakeTimer = setTimeout(() => signal(job, 'SIGKILL'), 30_000);
    }
    const observe = line => {
      if (/Skipping auto-delete:/.test(line)) {
        if (/scope|configuration.*match/i.test(line)) completion.syncError = 'syncScopeChanged';
        else if (/Permission denied|read.only|symlink/i.test(line)) completion.syncError = 'syncManifestAccess';
        else if (/still indexing/i.test(line)) completion.syncError = 'appleIndexing';
        else if (/incomplete or changing Recently Deleted listing/i.test(line)) completion.syncError = 'syncRecentlyDeleted';
        else if (/Incomplete or changing library listing|Visible library changed|Changing library count|Asset appeared in multiple listings|invalid, duplicate or skipped iCloud asset|active-library scan did not complete/i.test(line)) {
          completion.syncError ||= 'syncListingChanged';
        } else if (/Empty library listing|empty active-library generation/i.test(line)) {
          completion.syncError ||= 'syncListingEmpty';
        }
      }
      if (/\bProcessing user:/.test(line)) phase = 'apple';
      if (/\bDownloading \d+/.test(line)) phase = 'download';
      appleCode ||= reportableAppleCode(line);
      recordEngineCompletion(completion, line);
      if (!job.listLibraries) {
        recordInventory(inventory, line);
        if (inventory.total !== null) job.inventory = inventory;
      }
      const observed = reportableError(line);
      if (observed === 'syncScopeChanged') diagnosis = observed;
      else diagnosis ||= observed;
    };
    const output = (stream, libraryOutput = false) => {
      const handle = line => {
        observe(line);
        if (libraryOutput && /^SharedSync-[A-Za-z0-9._-]{1,108}$/.test(line) && libraries.size < 64) libraries.add(line);
      };
      stream.setEncoding('utf8');
      let tail = '';
      stream.on('data', chunk => {
        const lines = (tail + chunk).split(/[\r\n]/);
        tail = lines.pop().slice(-1024);
        for (const line of lines) handle(line);
      });
      stream.on('end', () => { if (tail) handle(tail); });
    };
    output(job.child.stdout, job.listLibraries);
    output(job.child.stderr);
    let pollingInFlight = false;
    polling = setInterval(async () => {
      if (!job.ready || pollingInFlight) return;
      pollingInFlight = true;
      try {
        const status = JSON.parse(await local(job, '/api/status'));
        if (job.finished) return;
        const auth = authStates.has(status.state) ? status.state : null;
        if (typeof status.error === 'string') {
          diagnosis ||= reportableError(status.error);
          appleCode ||= reportableAppleCode(status.error);
        }
        if (auth) phase = 'apple';
        if (auth && !job.authSince) job.authSince = Date.now();
        if (!auth) job.authSince = null;
        if (!job.listLibraries && job.auth !== auth) {
          stateUpdate = stateUpdate.then(() => store.write(stateFile(account), { ...next, auth }))
            .catch(() => console.error('Anmeldestatus konnte nicht gespeichert werden.'));
        }
        job.auth = auth;
        job.authError = Boolean(auth && status.error);
        job.authReason = job.authError && typeof status.error === 'string' ? reportableError(status.error) : null;
        const { photos_count: total, photos_counter: checked } = status.progress || {};
        if (!job.listLibraries && Number.isSafeInteger(total) && total > 0) {
          if (inventory.total === null) inventory.total = total;
          if (inventory.total === total && Number.isSafeInteger(checked) && checked >= 0 && checked <= total) {
            inventory.checked = Math.max(inventory.checked, checked);
            job.inventory = inventory;
          }
        }
        job.progress = Number(status.progress?.photos_percent) || 0;
        job.downloaded = Number(status.downloaded_total) || 0;
        if (auth && Date.now() - job.authSince > 20 * 60_000) signal(job, 'SIGKILL');
      } catch { /* The upstream listener may still be starting or already closed. */ }
      finally { pollingInFlight = false; }
    }, 1000);
    const code = await new Promise((resolve, reject) => {
      job.child.once('error', reject);
      job.child.once('close', resolve);
    });
    exitCode = Number.isInteger(code) ? code : null;
    clearInterval(polling);
    job.finished = true;
    await stateUpdate;
    if (job.cancelled) throw Error('interrupted');
    if (!job.ready) throw Error('portBridge');
    if (working) {
      if (await store.destination(account.folder) !== archive) throw Error('folder');
      totals = await store.publish(working, archive, () => job.cancelled);
    }
    if (job.auth) { result = 'auth'; error = job.authReason || diagnosis || 'auth'; }
    else if (totals?.conflicts) error = 'conflict';
    else if (totals?.partial) error = 'partial';
    else {
      error = engineFailure(code, completion, diagnosis);
      if (!error && journal) {
        if (code !== 0) throw Error('syncScanIncomplete');
        await sync.finish(account, working, archive, journal, () => job.cancelled);
        completion.complete = true;
      }
      if (!error) result = 'success';
    }
  } catch (cause) {
    if (cause.message === 'syncScanIncomplete') error = completion.syncError || 'syncScanIncomplete';
    else if (['space', 'folder', 'targetChanged', 'privateFolder', 'symlink', 'interrupted', 'portBridge', 'archivePermissions'].includes(cause.message)) error = cause.message;
    else if (['ENOENT', 'EACCES', 'EROFS', 'ENOTDIR'].includes(cause.code)) error = 'unavailable';
    else if (cause.code === 'ENOSPC') error = 'space';
    else if (cause.code === 'EADDRINUSE') error = 'port';
  } finally { clearInterval(polling); clearTimeout(handshakeTimer); }
  if (!retry && !job.cancelled && error === 'syncRecentlyDeleted') {
    job.finished = false;
    job.ready = false;
    job.inventory = null;
    job.progress = 0;
    return run(account, job, { started: next.started, totals, permissionsVersion });
  }
  if (retry?.totals) {
    totals = totals ? { ...totals, newFiles: totals.newFiles + retry.totals.newFiles } : retry.totals;
  }
  if (job.listLibraries) {
    await store.write(stateFile(account), { ...previous, libraryDiscovery: {
      result, error, libraries: result === 'success' ? [...libraries].sort() : []
    } });
    return;
  }
  const now = Date.now();
  const failures = result === 'error' ? (previous.failures || 0) + 1 : 0;
  const history = recentBackupHistory([{ finished: now, result, error, newFiles: totals?.newFiles }, ...next.history], now);
  if (inventory.total !== null) next.inventory = {
    total: inventory.total, checked: completion.complete ? inventory.total : inventory.checked,
    finished: now, confirmed: result === 'success' && completion.complete
  };
  next = { ...next, history, result, error, exitCode, appleCode, phase, permissionsVersion, auth: null, finished: now, failures, totals: totals || previous.totals,
    lastSuccess: result === 'success' ? now : previous.lastSuccess,
    next: result === 'auth' || account.scheduleMode === 'daily' ? null : now + (result === 'success' ? account.minutes : Math.min(account.minutes, 5 * 2 ** Math.min(failures - 1, 5))) * 60_000 };
  await store.write(stateFile(account), next);
}

function start(account, listLibraries = false) {
  if (!account.enabled || jobs.has(account.id)) throw Error('busy');
  const job = { host: workerHost(account.slot), listLibraries };
  jobs.set(account.id, job);
  job.done = run(account, job).catch(() => console.error('Sicherungsstatus konnte nicht gespeichert werden.'))
    .finally(() => jobs.delete(account.id));
}

async function credentials(account, kind, value) {
  const job = jobs.get(account.id);
  if (!job || job.finished || job.auth !== (kind === 'password' ? 'need_password' : 'need_mfa')) throw Error('authState');
  if (typeof value !== 'string' || (kind === 'code' ? !/^[0-9]{6}$/.test(value) : !value || value.length > 1024)) throw Error('invalid');
  await local(job, '/' + kind, { [kind]: value });
}

async function stop() {
  const active = [...jobs.values()];
  for (const job of active) {
    job.cancelled = true;
    signal(job, 'SIGTERM');
  }
  const timeout = setTimeout(() => {
    for (const job of active) signal(job, 'SIGKILL');
  }, 4000);
  try { await Promise.all(active.map(job => job.done)); }
  finally { clearTimeout(timeout); }
}
module.exports = { layouts, engineArgs, stateFile, jobs, start, stop, credentials, workerHost, reportableError, reportableAppleCode, recordEngineCompletion, engineFailure, backupHistory, recentBackupHistory, recordInventory };
