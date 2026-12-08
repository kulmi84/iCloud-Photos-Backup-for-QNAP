'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawn, spawnSync } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const { engineArgs, workerHost } = require('../src/engine');

async function inspect(host, child) {
  for (let retry = 0; retry < 60; retry++) {
    if (child.exitCode !== null) throw Error('iCloudPD exited with ' + child.exitCode);
    try {
      const status = await new Promise((resolve, reject) => {
        const req = http.get({ host, port: 8080, path: '/api/status' }, res => {
          let body = '';
          res.on('data', chunk => body += chunk);
          res.on('end', () => {
            try { resolve(JSON.parse(body)); } catch (error) { reject(error); }
          });
        });
        req.setTimeout(500, () => req.destroy());
        req.on('error', reject);
      });
      if (status.state === 'need_password') {
        assert.equal(status.downloaded_total, 0);
        return;
      }
    } catch (error) { if (error.code === 'ERR_ASSERTION') throw error; }
    await delay(500);
  }
  throw Error('iCloudPD did not report the password challenge on ' + host);
}

async function main() {
  const binary = path.resolve(process.argv[2]);
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ipb-poc-'));
  const children = [];
  try {
    await Promise.all([70, 71].map(async slot => {
      const cookies = path.join(dir,'session-' + slot);
      const folder = path.join(dir,'photos-' + slot);
      await fs.mkdir(cookies);
      await fs.mkdir(folder);
      const args = engineArgs({ slot, appleId:'qnap-smoke-' + slot + '@example.invalid', layout:'month', library:'PrimarySync' }, cookies, folder);
      const child = spawn(binary,args,{ stdio:['ignore','ignore','pipe'], windowsHide:true });
      children.push(child);
      let stderr = '';
      child.stderr.on('data', chunk => { stderr = (stderr + chunk.toString()).slice(-4000); });
      const failure = new Promise((_, reject) => child.once('error', reject));
      try { await Promise.race([inspect(workerHost(slot), child), failure]); }
      catch (error) { throw Error(error.message + '\n' + stderr); }
    }));
    console.log('iCloudPD listened on two isolated loopback addresses at port 8080 and reported both password challenges.');
  } finally {
    await Promise.all(children.map(child => {
      if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
      return new Promise(resolve => {
        child.once('close', resolve);
        if (process.platform === 'win32') {
          const result = spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide:true });
          if (result.status !== 0) child.kill('SIGKILL');
        } else child.kill('SIGKILL');
      });
    }));
    await fs.rm(dir,{ recursive:true, force:true });
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
