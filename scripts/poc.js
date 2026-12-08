'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const net = require('node:net');
const { spawn, spawnSync } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const { engineArgs, workerHost } = require('../src/engine');

async function inspect(host, port, child) {
  for (let retry = 0; retry < 60; retry++) {
    if (child.exitCode !== null) throw Error('iCloudPD exited with ' + child.exitCode);
    try {
      const status = await new Promise((resolve, reject) => {
        const req = http.get({ host, port, path: '/api/status' }, res => {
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
  const bridge = process.argv[3] && path.resolve(process.argv[3]);
  const blocked = net.createServer();
  if (bridge) await new Promise((resolve,reject) => {
    blocked.once('error',reject);
    blocked.listen(8080,'0.0.0.0',resolve);
  });
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ipb-poc-'));
  const children = [];
  try {
    await Promise.all([70, 71].map(async slot => {
      const cookies = path.join(dir,'session-' + slot);
      const folder = path.join(dir,'photos-' + slot);
      await fs.mkdir(cookies);
      await fs.mkdir(folder);
      const args = engineArgs({ slot, appleId:'qnap-smoke-' + slot + '@example.invalid', layout:'month', library:'PrimarySync' }, cookies, folder);
      const port = bridge ? 48000 + slot : 8080;
      const env = bridge ? { ...process.env, TMPDIR:dir, LD_PRELOAD:bridge, IPB_WORKER_HOST:workerHost(slot), IPB_WORKER_PORT:String(port) } : process.env;
      const stdio = ['ignore','ignore','pipe'];
      if (bridge) stdio.push('pipe');
      const child = spawn(binary,args,{ stdio, env, windowsHide:true, detached:process.platform !== 'win32' });
      let proof = '';
      if (bridge) child.stdio[3].on('data', chunk => { proof += chunk.toString(); });
      children.push(child);
      let stderr = '';
      child.stderr.on('data', chunk => { stderr = (stderr + chunk.toString()).slice(-4000); });
      const failure = new Promise((_, reject) => child.once('error', reject));
      try {
        await Promise.race([inspect(workerHost(slot),port,child),failure]);
        if (bridge) {
          for (let attempt=0; attempt<10 && !proof; attempt++) await delay(50);
          assert.equal(proof,'ipb-bind-ready\n');
        }
      }
      catch (error) { throw Error(error.message + '\n' + stderr); }
    }));
    console.log(bridge ? 'Two real iCloudPD instances reached sign-in on private ports while 8080 was occupied.' :
      'Two real iCloudPD instances reached sign-in on separate loopback addresses.');
  } finally {
    await Promise.all(children.map(child => {
      if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
      return new Promise(resolve => {
        child.once('close', resolve);
        if (process.platform === 'win32') {
          const result = spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide:true });
          if (result.status !== 0) child.kill('SIGKILL');
        } else process.kill(-child.pid,'SIGTERM');
      });
    }));
    if (bridge) await new Promise(resolve => blocked.close(resolve));
    await fs.rm(dir,{ recursive:true, force:true });
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
