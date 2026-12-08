'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const nodemailer = require('nodemailer');
const store = require('./storage');
const { stateFile } = require('./engine');

async function inspect(account, state, now = Date.now()) {
  const issues = [];
  try { await store.checkFolder(account.folder, account.minFree); }
  catch (error) { issues.push(error.message === 'space' || error.code === 'ENOSPC' ? 'space' : 'unavailable'); }
  if (state.result === 'error') issues.push(state.error || 'engine');
  if (state.result === 'auth' || (state.result === 'running' && state.auth)) issues.push('auth');
  if (now - (state.lastSuccess || account.created) > (account.minutes * 2 + 30) * 60_000) issues.push('stale');
  return [...new Set(issues)];
}

function mail(settings, subject, text) {
  if (!settings?.host) throw Error('smtpMissing');
  const transport = nodemailer.createTransport({
    host: settings.host, port: settings.port, secure: settings.secure, requireTLS: !settings.secure,
    auth: settings.user ? { user: settings.user, pass: settings.password || '' } : undefined,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000, disableFileAccess: true, disableUrlAccess: true
  });
  return transport.sendMail({ from: settings.from, to: settings.to, subject, text })
    .catch(() => { throw Error('smtpFailed'); });
}

const descriptions = {
  space: 'Zu wenig Speicherplatz / Low disk space',
  unavailable: 'Sicherungsordner nicht verfügbar / Backup folder unavailable',
  engine: 'Sicherungsfehler / Backup failed',
  interrupted: 'Sicherung unterbrochen / Backup interrupted',
  stale: 'Letzte erfolgreiche Sicherung zu alt / Last successful backup overdue',
  partial: 'Unvollständige Dateien / Incomplete files',
  conflict: 'Archivkonflikt / Archive conflict',
  auth: 'Apple-Anmeldung erforderlich / Apple sign-in required',
  service: 'Sicherungsdienst nicht erreichbar / Backup service unavailable'
};

async function check(accounts, service) {
  const findings = service ? [] : ['service'];
  for (const account of accounts.filter(item => item.enabled)) {
    const state = await store.read(stateFile(account), {});
    const issues = await inspect(account, state);
    findings.push(...issues.map(issue => account.name + ' · ' + (descriptions[issue] || descriptions.engine)));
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
        const req = http.get({ host: '127.0.0.1', port: 19885, path: '/health' }, res => {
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
    const update = { ...previous, checked: now, findings, mailError: false };
    if (changed || (findings.length && now - (previous.sent || 0) >= 86400_000)) {
      if (config.smtp?.host) {
        try {
          await mail(config.smtp, 'iCloud Photos Backup · Watchdog',
            fingerprint || 'Normalbetrieb wiederhergestellt / Normal operation restored');
          update.fingerprint = fingerprint;
          update.sent = now;
        } catch { update.mailError = true; }
      } else {
        update.fingerprint = fingerprint;
        update.sent = now;
      }
    }
    if (config.smtp?.success) {
      const completed = [];
      const reported = { ...previous.reported };
      for (const account of config.accounts.filter(item => item.enabled)) {
        const { lastSuccess } = await store.read(stateFile(account), {});
        if (lastSuccess && lastSuccess > (reported[account.id] || 0)) {
          completed.push(account.name);
          reported[account.id] = lastSuccess;
        }
      }
      if (completed.length) {
        try {
          await mail(config.smtp, 'iCloud Photos Backup · Sicherung / Backup',
            'Sicherung erfolgreich / Backup successful\n' + completed.join('\n'));
          update.reported = reported;
        } catch { update.mailError = true; }
      }
    }
    if (changed) console.log(findings.length ? 'Watchdog: Sicherung prüfen.' : 'Watchdog: Normalbetrieb wiederhergestellt.');
    await store.write('watchdog.json', update);
  } finally { await fs.rmdir(lock); }
}

if (require.main === module) watchdog().catch(() => { console.error('Watchdog-Prüfung fehlgeschlagen.'); process.exitCode = 1; });
module.exports = { check, mail };
