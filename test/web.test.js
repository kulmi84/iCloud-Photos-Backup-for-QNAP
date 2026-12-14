'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');

test('web settings are guarded, isolated and persisted', async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'ipb-web-'));
  t.after(() => fs.rm(temp,{ recursive:true, force:true }));
  const probe = net.createServer();
  const port = await new Promise((resolve,reject) => {
    probe.once('error',reject);
    probe.listen(0,'127.0.0.1',() => {
      const port = probe.address().port;
      probe.close(() => resolve(port));
    });
  });
  const dir = path.join(temp,'state');
  const share = path.join(temp,'share');
  const target = path.join(share,'photos');
  await fs.mkdir(target,{ recursive:true });
  await fs.mkdir(dir,{ mode:0o700 });
  await fs.writeFile(path.join(dir,'config.json'), JSON.stringify({ accounts:[], smtp:{ password:'legacy-example' } }), { mode:0o600 });
  const child = spawn(process.execPath,['src/server.js'],{ env:{ ...process.env, IPB_QNAP:'0',
    IPB_PORT:String(port), IPB_SHARE:share, IPB_DATA:dir, IPB_ENGINE:path.join(temp,'missing-engine') }, stdio:'ignore' });
  try {
    const url = 'http://127.0.0.1:' + port;
    let page;
    for (let i = 0; i < 50; i++) {
      if (child.exitCode !== null) throw Error('Application exited: ' + child.exitCode);
      try { page = await fetch(url); break; }
      catch { await delay(50); }
    }
    assert.equal(page?.status,200);
    const html = await page.text();
    assert.match(html, /<button id="closeNotice" type="button" aria-label="Schließen">×<\/button>/);
    const logo = html.match(/<img class="app-logo" src="data:image\/svg\+xml;base64,([^"]+)"[^>]+alt="kulmi84">/)[1];
    assert.deepEqual(Buffer.from(logo,'base64'), await fs.readFile('public/kulmi84.svg'));
    const token = html.match(/const token="([0-9a-f]{64})"/)[1];
    assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'self'/);
    assert.equal((await fetch(url + '/api/overview')).status,403);
    assert.deepEqual(await (await fetch(url + '/iCloudPhotosBackup/api/qts-tasks?view=qts')).json(), { datas:{ tasks:[] } });
    assert.equal((await fetch(url + '/qts-tasks', { headers:{ 'sec-fetch-site':'cross-site' } })).status,403);
    const request = (route, payload, headers = {}) => fetch(url + '/api/' + route,{
      headers:{ 'x-ipb-token':token, 'content-type':'application/json', ...headers },
      method: payload ? 'POST' : 'GET', body:payload ? JSON.stringify(payload) : undefined
    });
    const data = { name:'Example', appleId:'person@example.invalid', folder:target,
      minutes:360, freeMiB:1024, enabled:false, layout:'month', library:'' };
    assert.equal((await request('account',data,{ 'sec-fetch-site':'cross-site' })).status,403);
    assert.equal((await request('account',data)).status,200);
    assert.equal((await (await request('account',data)).json()).error,'overlap');
    assert.equal((await request('folders')).status,200);
    const created = await request('folders',{ parent:share, name:'New library' });
    assert.equal(created.status,201);
    const directory = path.join(share,'New library');
    assert.equal((await created.json()).current,directory);
    assert.equal((await fs.stat(directory)).isDirectory(),true);
    assert.equal((await (await request('folders',{ parent:share, name:'New library' })).json()).error,'folderExists');
    assert.equal((await (await request('folders',{ parent:share, name:'../escape' })).json()).error,'folderName');
    assert.equal((await (await request('folders',{ parent:temp, name:'outside' })).json()).error,'folder');
    const response = await (await request('overview')).json();
    assert.equal(response.accounts[0].status,'disabled');
    assert.deepEqual(await (await request('runall',{})).json(),{ started:0 });
    assert.equal((await (await request('run',{ id:response.accounts[0].id })).json()).error,'busy');
    const saved = JSON.parse(await fs.readFile(path.join(dir,'config.json'),'utf8'));
    assert.equal(saved.accounts.length,1);
    assert.equal(Object.hasOwn(saved,'smtp'),false);
    assert.equal(Object.hasOwn(response,'smtp'),false);
    assert.equal((await (await request('testwarning',{})).json()).error,'qulogFailed');
    const sync = { ...data, folder:directory, mode:'sync', retentionMode:'runs', retentionLimit:10 };
    const existing = path.join(directory,'existing.jpg');
    await fs.writeFile(existing,'untouched');
    assert.equal((await (await request('account',sync)).json()).error,'syncFolder');
    await fs.unlink(existing);
    assert.equal((await (await request('account',{ ...sync, retentionLimit:0 })).json()).error,'invalid');
    const active = { ...data, id:response.accounts[0].id, enabled:true, scheduleMode:'daily', dailyTime:'03:00' };
    assert.equal((await request('account',active)).status,200);
    assert.equal((await request('account',{ ...active, ...sync, id:'', enabled:true })).status,200);
    const syncProfile = (await (await request('overview')).json()).accounts.find(item => item.mode === 'sync');
    assert.equal(syncProfile.layout,'flat');
    assert.equal(syncProfile.retentionLimit,10);
    const runAll = await request('runall',{});
    assert.equal(runAll.status,202);
    assert.deepEqual(await runAll.json(),{ started:2 });
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      await new Promise(resolve => { child.once('close',resolve); child.kill(); });
    }
  }
});
