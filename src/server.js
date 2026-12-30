'use strict';
const fs = require('node:fs/promises');
const { constants } = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const crypto = require('node:crypto');
const store = require('./storage');
const engine = require('./engine');
const { dueAt } = require('./schedule');
const monitor = require('./monitor');
const pkg = require('../package.json');
const prefix = '/iCloudPhotosBackup';
const port = Number(process.env.IPB_PORT || 19886);
const web = path.resolve(__dirname, '../public');
const fresh = () => ({ accounts: [] });
let config, page;
let shuttingDown = false;
let queue = Promise.resolve();
const csrf = crypto.randomBytes(32).toString('hex');

function serialized(action) {
  const next = queue.then(action);
  queue = next.catch(() => {});
  return next;
}

async function body(req) {
  let total = 0;
  const chunks = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 16384) throw Error('invalid');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString());
    if (!value || Array.isArray(value) || typeof value !== 'object') throw Error();
    return value;
  } catch { throw Error('invalid'); }
}

async function save(next) {
  await store.write('config.json', next);
  config = next;
}
const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const clean = (value, limit) => typeof value === 'string' && value.trim().length <= limit && !/[\x00-\x1f\x7f]/.test(value);
const email = value => clean(value, 254) && /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(value);
const lookup = id => config.accounts.find(item => item.id === id);
const { retentionModes } = require('./sync');

async function saveAccount(input) {
  const old = lookup(input.id);
  if (input.id && !old) throw Error('invalid');
  if (old && engine.jobs.has(old.id)) throw Error('busy');
  const mode = input.mode ?? old?.mode ?? 'backup';
  const retentionMode = input.retentionMode ?? old?.retentionMode ?? 'days';
  const retentionLimit = retentionMode === 'manual' ? null : input.retentionLimit ?? old?.retentionLimit ?? (retentionMode === 'runs' ? 10 : 30);
  if (!['backup', 'sync'].includes(mode) || !retentionModes.includes(retentionMode) ||
      (retentionMode !== 'manual' && !integer(retentionLimit, 1, 3650))) throw Error('invalid');
  const layout = mode === 'sync' ? 'flat' : input.layout;
  const scheduleMode = input.scheduleMode ?? 'interval';
  const dailyTime = scheduleMode === 'daily' ? input.dailyTime : null;
  if (!['interval', 'daily'].includes(scheduleMode) || (scheduleMode === 'daily' &&
      (typeof dailyTime !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(dailyTime)))) throw Error('invalid');
  const minutes = scheduleMode === 'interval' ? input.minutes : old?.minutes || 360;
  const scheduleSince = scheduleMode !== (old?.scheduleMode || 'interval') || dailyTime !== (old?.dailyTime || null)
    ? Date.now() : old?.scheduleSince;
  const slot = old?.slot || Array.from({ length: 64 }, (_, index) => index + 10)
    .find(test => !config.accounts.some(item => item.slot === test));
  if (!slot || !clean(input.name, 80) || !input.name.trim() || !email(input.appleId) ||
      !integer(minutes, 15, 43200) || !integer(input.freeMiB, 64, 1048576) ||
      !Object.hasOwn(engine.layouts, layout) || !clean(input.library, 120) ||
      !clean(input.folder, 1024)) throw Error('invalid');
  const folder = path.resolve(input.folder);
  const target = await store.destination(input.folder).catch(() => { throw Error('folder'); });
  const account = { id: old?.id || crypto.randomUUID(), slot, name: input.name.trim(), appleId: input.appleId.toLowerCase(),
    created: old?.created || Date.now(), folder, target, layout, mode, retentionMode, retentionLimit, library: input.library.trim() || 'PrimarySync',
    minutes, scheduleMode, dailyTime, scheduleSince, minFree: input.freeMiB * 1048576, enabled: input.enabled === true,
    xmp: input.xmp === true, adp: input.adp === true };
  for (const other of config.accounts.filter(item => item.id !== account.id)) {
    if (store.inside(target, other.target) || store.inside(other.target, target)) throw Error('overlap');
  }
  const started = old && (await store.read(engine.stateFile(old), {})).started;
  if (started && ((old.mode || 'backup') !== mode ||
      ['folder', 'target', 'layout', 'library', 'appleId'].some(key => old[key] !== account[key]))) throw Error('locked');
  if (mode === 'sync' && !started && (await fs.readdir(target)).length) throw Error('syncFolder');
  const accounts = old ? config.accounts.map(item => item.id === old.id ? account : item) : [...config.accounts, account];
  await save({ ...config, accounts });
}

async function accountView(account) {
  const state = await store.read(engine.stateFile(account), {});
  const running = engine.jobs.get(account.id);
  const last = state.lastSuccess || null;
  const scheduled = dueAt(account, state);
  return { ...account, freeMiB: account.minFree / 1048576,
    status: !account.enabled ? 'disabled' : running?.auth ? 'auth' : running ? 'running' :
      state.result === 'running' ? 'error' : state.result || 'ready',
    auth: running?.auth || (state.result === 'auth' ? 'required' : null),
    authError: running?.authError || false,
    authReason: running?.authReason || null,
    error: state.result === 'running' && !running ? 'interrupted' : state.error,
    last, next: account.enabled && !running ? scheduled : null, totals: state.totals,
    progress: running?.progress || 0, downloaded: running?.downloaded ?? state.totals?.newFiles ?? 0,
    inventory: running?.inventory ? { ...running.inventory, running: true } : state.inventory,
    history: engine.recentBackupHistory(engine.backupHistory(state)), libraryDiscovery: running?.listLibraries ? null : state.libraryDiscovery,
    finished: state.finished, exitCode: state.result === 'error' ? state.exitCode : null,
    appleCode: state.result === 'error' ? state.appleCode : null,
    phase: state.result === 'error' && Number.isInteger(state.exitCode) ? state.phase : null };
}

async function tick() {
  if (shuttingDown) return;
  for (const account of config.accounts) {
    if (!account.enabled || engine.jobs.has(account.id)) continue;
    const state = await store.read(engine.stateFile(account), {}).catch(() => ({ result: 'auth' }));
    const due = dueAt(account, state);
    if (due !== null && due <= Date.now()) startBackup(account);
  }
}

function json(res, code, payload) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function startBackup(account) {
  engine.start(account);
  if (store.qnap && account.mode === 'sync') {
    monitor.writeQuLog('Foto-Sync gestartet · ' + account.name, false)
      .catch(() => console.error('Foto-Sync-Startmeldung konnte nicht an QuLog übergeben werden.'));
  }
}

function desktopTasks() {
  const tasks = config.accounts.flatMap(account => {
    const job = engine.jobs.get(account.id);
    if (!job || job.listLibraries || job.cancelled) return [];
    const name = account.mode === 'sync' ? 'Foto-Synchronisierung' : 'iCloud-Fotosicherung';
    const inventory = job.inventory;
    const checkedProgress = inventory?.total > 0 ? inventory.checked / inventory.total * 100 : 0;
    const progress = Math.round(Math.min(99, Math.max(0, job.progress || 0, checkedProgress)));
    return [{
      task_id: account.slot,
      task_name: name,
      type_name: 'iCloud Photos Backup',
      status: 3,
      status_msg: job.finished ? 'Lokale Dateien werden abgeglichen' :
        job.auth ? 'Apple-Anmeldung erforderlich' : `Fortschritt: ${progress} %`,
      progress
    }];
  });
  return { datas: { tasks } };
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  let uri = url.pathname;
  while (uri.startsWith(prefix + '/')) uri = uri.slice(prefix.length);
  uri = uri.replace(/^\/api\//, '/').replace(/\/+$/, '') || '/';
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (uri === '/qts-tasks' && (req.method === 'GET' || req.method === 'POST')) {
    if (req.headers['sec-fetch-site'] === 'cross-site') return json(res, 403, { error: 'reload' });
    return json(res, 200, desktopTasks());
  }
  if (req.method === 'GET') {
    if (uri === prefix) { res.writeHead(302, { Location: prefix + '/' }); return res.end(); }
    if (uri === '/health') {
      res.setHeader('X-IPB-Service', pkg.version);
      return json(res, 200, { ok: true, version: pkg.version });
    }
    if (uri === '/') {
      res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'nonce-" + csrf +
        "'; style-src 'nonce-" + csrf + "'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'");
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(page);
    }
    if (req.headers['x-ipb-token'] !== csrf) return json(res, 403, { error: 'reload' });
    if (uri === '/folders') return json(res, 200, await store.listFolders(url.searchParams.get('path') || undefined));
    if (uri === '/overview') {
      const accounts = await Promise.all(config.accounts.map(accountView));
      return json(res, 200, { accounts, version: pkg.version, build: pkg.build, engine: '1.37.0',
        watchdog: await store.read('watchdog.json', {}) });
    }
    return json(res, 404, { error: 'invalid' });
  }
  if (req.method !== 'POST' || req.headers['x-ipb-token'] !== csrf ||
      req.headers['sec-fetch-site'] === 'cross-site' || !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
    return json(res, 403, { error: 'reload' });
  }
  const input = await body(req);
  if (uri === '/folders') return json(res, 201, await store.createFolder(input.parent, input.name));
  if (uri === '/runall') {
    const started = await serialized(() => {
      if (shuttingDown) throw Error('interrupted');
      const ready = config.accounts.filter(account => account.enabled && !engine.jobs.has(account.id));
      for (const account of ready) startBackup(account);
      return ready.length;
    });
    return json(res, 202, { started });
  }
  if (uri === '/testwarning') {
    if (!store.qnap) throw Error('qulogFailed');
    await monitor.writeQuLog('Watchdog: TESTWARNUNG – manuell ausgelöster Benachrichtigungstest.');
  } else if (uri === '/testwatchdog') {
    const findings = await monitor.check(config.accounts, true);
    return json(res, 200, { findings });
  } else {
    await serialized(async () => {
      if (shuttingDown) throw Error('interrupted');
      if (uri === '/account') return saveAccount(input);
      const account = lookup(input.id);
      if (!account) throw Error('invalid');
      if (uri === '/run') return startBackup(account);
      if (uri === '/discover') return engine.start(account, true);
      if (uri === '/renew') {
        if (!account.enabled || engine.jobs.has(account.id)) throw Error('busy');
        const session = path.join(store.data, 'session-' + account.id);
        await fs.rm(session, { recursive: true, force: true });
        return startBackup(account);
      }
      if (uri === '/password' || uri === '/code') {
        if (store.qnap && !/^https:\/\//.test(req.headers.origin || '')) throw Error('https');
        return engine.credentials(account, uri.slice(1), input.value);
      }
      throw Error('invalid');
    });
  }
  return json(res, 200, { ok: true });
}

const errors = new Set(['busy', 'invalid', 'folder', 'folderName', 'folderExists', 'archivePermissions', 'overlap', 'locked', 'syncFolder', 'authState', 'https', 'qulogFailed', 'interrupted', 'engine']);
async function main() {
  process.umask(0o077);
  await fs.mkdir(store.data, { recursive: true, mode: 0o700 });
  if (!store.qnap) await fs.mkdir(store.root, { recursive: true });
  const stat = await fs.lstat(store.data);
  if (!stat.isDirectory() || (process.platform !== 'win32' && (stat.mode & 0o077))) throw Error('Invalid state directory');
  await fs.access(store.data, constants.W_OK);
  config = await store.read('config.json', fresh());
  if (Object.hasOwn(config, 'smtp')) {
    const { smtp, ...upgraded } = config;
    await save(upgraded);
  }
  const [html, css, js] = await Promise.all(['index.html', 'style.css', 'app.js'].map(file => fs.readFile(path.join(web, file), 'utf8')));
  const avatar = await fs.readFile(path.join(web, 'kulmi84.svg'), 'base64');
  page = html.replace('%%AVATAR%%', () => 'data:image/svg+xml;base64,' + avatar).replaceAll('%%NONCE%%', csrf).replace('%%STYLE%%', () => css)
    .replace('%%SCRIPT%%', () => 'const token=' + JSON.stringify(csrf) +
      ';const apiRoot=' + JSON.stringify(store.qnap ? prefix + '/api/' : '/api/') + ';\n' + js);
  const server = http.createServer((req, res) => void route(req, res).catch(error => {
    if (!res.headersSent && !res.destroyed) json(res, 400, { error: errors.has(error.message) ? error.message : 'unavailable' });
  }));
  server.on('error', () => { console.error('iCloud Photos Backup konnte nicht starten.'); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => {
    const schedule = () => serialized(tick).catch(() => console.error('Sicherungszeitplan konnte nicht geprüft werden.'));
    const timer = setInterval(schedule, 15000);
    schedule();
    const stop = async () => {
      if (shuttingDown) return;
      shuttingDown = true;
      clearInterval(timer);
      server.close();
      await queue;
      await engine.stop();
    };
    process.on('SIGTERM', () => void stop());
    process.on('SIGINT', () => void stop());
  });
}
main().catch(() => { console.error('iCloud Photos Backup konnte nicht starten.'); process.exitCode = 1; });
