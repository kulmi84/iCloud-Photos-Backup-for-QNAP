'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

test('sync moves confirmed deletions and expires only its own trash after successful runs', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'ipb-sync-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  process.env.IPB_DATA = path.join(root, 'state');
  process.env.IPB_SHARE = root;
  const sync = require('../src/sync');
  const archive = path.join(root, 'mirror');
  const working = path.join(archive, '.working');
  const trash = path.join(archive, 'Papierkorb');
  await fs.mkdir(process.env.IPB_DATA);
  await fs.mkdir(working, { recursive: true });
  const account = { id: 'test', folder: archive, retentionMode: 'runs', retentionLimit: 2 };
  const name = 'photo.jpg';
  const staged = path.join(working, name);
  const active = path.join(archive, name);
  const removed = path.join(trash, name);
  const manifest = (generation, files) => fs.writeFile(path.join(working, '.icloudpd-autodelete.json'), JSON.stringify({ generation, files }));
  await fs.writeFile(staged, 'photo');
  await fs.link(staged, active);
  await manifest(1, { asset: { [name]: {} } });
  const pending = await sync.prepare(account, working, archive);
  await fs.unlink(staged);
  await assert.rejects(sync.finish(account, working, archive, pending, () => false), /syncScanIncomplete/);
  assert.equal(await fs.readFile(active, 'utf8'), 'photo');
  await manifest(2, {});
  const alias = path.join(root, 'configured-mirror');
  await fs.mkdir(alias);
  account.folder = alias;
  await assert.rejects(sync.finish(account, working, archive, pending, () => false), /targetChanged/);
  assert.equal(await fs.readFile(active, 'utf8'), 'photo');
  assert.deepEqual(await fs.readdir(alias), []);
  const store = require('../src/storage');
  const createFolder = store.createFolder;
  t.mock.method(store, 'createFolder', (input, name, expected) => {
    assert.equal(input, alias);
    assert.equal(expected, archive);
    return createFolder(archive, name, expected);
  });
  await sync.finish(account, working, archive, pending, () => false);
  assert.equal(await fs.readFile(removed, 'utf8'), 'photo');
  await assert.rejects(fs.stat(active), { code: 'ENOENT' });
  const unrelated = path.join(trash, 'manual.jpg');
  await fs.writeFile(unrelated, 'manual');
  for (const generation of [3, 4]) {
    const journal = await sync.prepare(account, working, archive);
    await manifest(generation, {});
    await sync.finish(account, working, archive, journal, () => false);
    if (generation === 3) assert.equal(await fs.readFile(removed, 'utf8'), 'photo');
  }
  await assert.rejects(fs.stat(removed), { code: 'ENOENT' });
  assert.equal(await fs.readFile(unrelated, 'utf8'), 'manual');
});
