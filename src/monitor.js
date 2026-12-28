'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { execFile } = require('node:child_process');
const store = require('./storage');
const { stateFile } = require('./engine');
const { intervalMinutes } = require('./schedule');

async function inspect(account, state, now = Date.now()) {
  const issues = [];
  try { await store.checkFolder(account.folder, account.minFree); }
  catch (error) { issues.push(error.message === 'space' || error.code === 'ENOSPC' ? 'space' : 'unavailable'); }
  if (state.result === 'error') issues.push(state.error || 'engine');
  if (state.result === 'auth' || (state.result === 'running' && state.auth)) issues.push('auth');
  if (now - (state.lastSuccess || account.created) > (intervalMinutes(account) * 2 + 30) * 60_000) issues.push('stale');
  return [...new Set(issues)];
}

function writeQuLog(message, warning = true, execute = execFile) {
  const entry = '[iCloud Photos Backup] ' + message.replace(/[\r\n]+/g, ' | ');
  return new Promise((resolve, reject) => {
    execute('/sbin/log_tool', [warning ? '-t1' : '-t0', '-uSystem', '-p127.0.0.1', '-mlocalhost', '-a', entry],
      { timeout: 5000 }, error => error ? reject(Error('qulogFailed')) : resolve());
  });
}

const descriptions = {
  space: 'Zu wenig Speicherplatz / Low disk space',
  unavailable: 'Sicherungsordner nicht verfügbar / Backup folder unavailable',
  engine: 'Sicherungsfehler / Backup failed',
  archivePermissions: 'Archivberechtigungen / Archive permissions',
  portBridge: 'Lokaler Anmeldeport nicht verfügbar / Local sign-in port unavailable',
  interrupted: 'Sicherung unterbrochen / Backup interrupted',
  stale: 'Letzte erfolgreiche Sicherung zu alt / Last successful backup overdue',
  partial: 'Unvollständige Dateien / Incomplete files',
  syncScanIncomplete: 'iCloud-Abgleich nicht vollständig bestätigt / iCloud reconciliation not confirmed',
  syncScopeChanged: 'Löschabgleich passt nicht zur Profilkonfiguration / Deletion tracking does not match the profile configuration',
  syncManifestAccess: 'Datei für den Löschabgleich nicht zugänglich / Deletion tracking file unavailable',
  syncListingChanged: 'iCloud lieferte beim Löschabgleich keine konsistente Mediathekliste / Inconsistent iCloud listing during deletion reconciliation',
  syncRecentlyDeleted: 'iCloud lieferte auch beim zweiten Versuch keine konsistente Liste für „Zuletzt gelöscht“ / Inconsistent Recently Deleted listing after retry',
  syncListingEmpty: 'iCloud lieferte beim Löschabgleich keine Einträge / Empty iCloud listing during deletion reconciliation',
  appleIndexing: 'iCloud erstellt den Mediathekindex / iCloud is indexing the library',
  conflict: 'Archivkonflikt / Archive conflict',
  auth: 'Apple-Anmeldung erforderlich / Apple sign-in required',
  service: 'Sicherungsdienst nicht erreichbar / Backup service unavailable'
};

async function check(accounts, service) {
  const findings = service ? [] : ['service'];
  for (const account of accounts.filter(item => item.enabled)) {
    const state = await store.read(stateFile(account), {});
    const issues = await inspect(account, state);
    findings.push(...issues.map(issue => {
      const description = account.name + ' · ' + (descriptions[issue] || descriptions.engine);
      if (issue !== 'partial' || !Number.isSafeInteger(state.totals?.partial) || state.totals.partial < 1) return description;
      const { partial, partialFiles = [] } = state.totals;
      const filenames = Array.isArray(partialFiles) ? partialFiles.slice(0, 3) : [];
      const more = partial - filenames.length;
      return description + ' (' + partial + ')' + (filenames.length
        ? ' · ' + filenames.join(', ') + (more > 0 ? ' · +' + more : '') : '');
    }));
  }
  return findings;
}

async function watchdog() {
  const lock = path.join(store.data, '.watchdog-lock');
  try { await fs.mkdir(lock, { mode: 0o700 }); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (Date.now() - (await fs.stat(lock)).mtimeMs < 8 * 60_000) return;
    await fs.rmdir(lock);
    await fs.mkdir(lock, { mode: 0o700 });
  }
  try {
    const config = await store.read('config.json', { accounts: [] });
    let service = false;
    try {
      const http = require('node:http');
      service = await new Promise(resolve => {
        const req = http.get({ host: '127.0.0.1', port: 19886, path: '/health' }, res => {
          res.resume();
          resolve(res.statusCode === 200 && res.headers['x-ipb-service'] === require('../package.json').version);
        });
        req.setTimeout(3000, () => req.destroy());
        req.on('error', () => resolve(false));
      });
    } catch { /* An unreachable service is a watchdog finding. */ }
    const findings = await check(config.accounts, service);
    const previous = await store.read('watchdog.json', {});
    const fingerprint = findings.join('\n');
    const changed = fingerprint !== (previous.fingerprint || '');
    const now = Date.now();
    const update = { fingerprint: previous.fingerprint, sent: previous.sent, checked: now, findings, notificationError: false };
    if (changed || (findings.length && now - (previous.sent || 0) >= 86400_000)) {
      try {
        await writeQuLog(findings.length ? 'Watchdog: ' + fingerprint : 'Watchdog: Normalbetrieb wiederhergestellt', Boolean(findings.length));
        update.fingerprint = fingerprint;
        update.sent = now;
      } catch { update.notificationError = true; }
    }
    if (changed) console.log(findings.length ? 'Watchdog: Sicherung prüfen.' : 'Watchdog: Normalbetrieb wiederhergestellt.');
    await store.write('watchdog.json', update);
  } finally { await fs.rmdir(lock); }
}

if (require.main === module) watchdog().catch(() => { console.error('Watchdog-Prüfung fehlgeschlagen.'); process.exitCode = 1; });
module.exports = { check, writeQuLog };
