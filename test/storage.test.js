'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { publish } = require('../src/storage');
const { engineArgs, reportableError, reportableAppleCode, recordEngineCompletion, engineFailure, backupHistory, recentBackupHistory, recordInventory } = require('../src/engine');

test('staged archive preserves completed originals and skips interrupted files', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),'ipb-test-'));
  t.after(() => fs.rm(dir,{ recursive:true, force:true }));
  const working = path.join(dir,'work');
  const archive = path.join(dir,'archive');
  await fs.mkdir(path.join(working,'2026'),{ recursive:true });
  await fs.mkdir(archive);
  const photo = path.join(working,'2026','PHOTO-id.HEIC');
  await fs.writeFile(photo,'first');
  await fs.writeFile(path.join(working,'2026','cut.part'),'partial');
  await fs.writeFile(path.join(working,'2026','LIVE.mov'),'video');
  const first = await publish(working,archive);
  assert.deepEqual(first,{photos:1,videos:1,files:2,bytes:10,newFiles:2,partial: 1, partialFiles: ['cut.part'],conflicts:0});
  assert.equal((await publish(working,archive)).newFiles,0);
  await fs.writeFile(photo + '.new','other');
  await fs.rename(photo + '.new',photo);
  assert.equal((await publish(working,archive)).conflicts,1);
  assert.equal(await fs.readFile(path.join(archive,'2026','PHOTO-id.HEIC'),'utf8'),'first');
  assert.deepEqual(await fs.readdir(path.join(archive,'2026')),['LIVE.mov','PHOTO-id.HEIC']);
});

test('engine args are download-only, original quality and independent per account', () => {
  const account = { slot:10, layout:'month', appleId:'person@example.invalid', library:'PrimarySync' };
  const args = engineArgs(account,'cookies','working');
  const second = engineArgs({ ...account, slot:11 },'cookies2','working2');
  assert.notEqual(args[1],second[1]);
  assert.equal(args[1],'127.0.1.10');
  assert.ok(args.includes('--webui-api'));
  assert.ok(args.includes('original'));
  assert.equal(args[args.indexOf('--password-provider')+1],'webui');
  for (const arg of ['--password','keyring','--auto-delete','--delete-after-download','--prune-orphans','--set-exif-datetime']) {
    assert.ok(!args.includes(arg));
  }
});


test('engine diagnosis stores a known category without upstream private details', () => {
  assert.equal(reportableError('Web access to iCloud data is disabled: person@example.invalid'), 'appleWebAccess');
  assert.equal(reportableError('SSLCertVerificationError: unable to get local issuer certificate'), 'appleTLS');
  assert.equal(reportableError('Unknown library: private example'), 'appleLibrary');
  assert.equal(reportableError('Skipping overlapping auto-delete run: cannot lock auto-delete destination /private/path'), 'syncManifestAccess');
  assert.equal(reportableError('ValueError: cannot safely read auto-delete manifest /private/path: manifest belongs to another account, library or configuration'), 'syncScopeChanged');
  assert.equal(engineFailure(1, { failure: 'engine' }, 'syncScopeChanged'), 'syncScopeChanged');
  assert.equal(reportableError('Apple iCloud setup is not complete. Please log into https://icloud.com/ (ZONE_NOT_FOUND)'), 'appleSetup');
  assert.equal(reportableAppleCode('private details (ZONE_NOT_FOUND)'), 'ZONE_NOT_FOUND');
  assert.equal(reportableAppleCode('private details (arbitrary token)'), null);
  assert.equal(reportableError('arbitrary line with an Apple ID or session token'), null);
});


test('only a completed exit-zero run clears transient indexing errors', () => {
  const completion = {};
  recordEngineCompletion(completion, '2026-12-08 12:45:00 ERROR Apple iCloud Photo Library has not finished indexing yet');
  assert.equal(engineFailure(0, completion, 'appleIndexing'), 'appleIndexing');
  recordEngineCompletion(completion, '2026-12-08 12:48:00 INFO All photos and videos have been downloaded');
  assert.equal(engineFailure(0, completion, 'appleIndexing'), null);
  assert.equal(engineFailure(1, completion, 'appleIndexing'), 'appleIndexing');
  recordEngineCompletion(completion, '2026-12-08 12:47:00 ERROR Could not download IMG_7245.HEIC');
  assert.equal(engineFailure(0, completion, 'appleIndexing'), 'appleDownload');
});


test('backup history seeds the last recorded run when updating', () => {
  assert.deepEqual(backupHistory({ finished: 20, lastSuccess: 10, result: 'error', error: 'engine' }), [
    { finished: 20, result: 'error', error: 'engine', newFiles: undefined },
    { finished: 10, result: 'success' }
  ]);
  assert.deepEqual(backupHistory({ finished: 10, lastSuccess: 10, result: 'success', totals: { newFiles: 0 } }), [
    { finished: 10, result: 'success', error: undefined, newFiles: 0 }
  ]);
  assert.deepEqual(backupHistory({ history: [{ finished: 8, result: 'success' }] }), [{ finished: 8, result: 'success' }]);
});


test('backup history keeps all runs within seven days', () => {
  const now = Date.UTC(2026, 11, 8, 12);
  const cutoff = now - 7 * 24 * 60 * 60 * 1000;
  const recent = Array.from({ length: 28 }, (_, index) => ({ finished: now - index * 3600000 }));
  const boundary = { finished: cutoff };
  assert.deepEqual(recentBackupHistory([...recent, boundary, { finished: cutoff - 1 }], now), [...recent, boundary]);
});

test('shared-library discovery asks iCloudPD for an inventory without a download path', () => {
  const account = { slot:10, layout:'month', appleId:'person@example.invalid', library:'PrimarySync' };
  const args = engineArgs(account,'cookies',null,true);
  assert.ok(args.includes('--list-libraries'));
  assert.ok(args.includes('--webui-api'));
  assert.ok(!args.includes('--directory'));
  assert.ok(!args.includes('--library'));
});


test('cloud counts reflect media entries instead of downloaded files', () => {
  const inventory = {};
  recordInventory(inventory, 'INFO Downloading 2131 original,alternative photos and videos to /archive ...');
  assert.deepEqual(inventory, { total: 2131, checked: 0 });
  recordInventory(inventory, 'ERROR iCloud listed only 2100 of 2131 items in the library; the listing ended early');
  assert.deepEqual(inventory, { total: 2131, checked: 2100 });
  recordInventory(inventory, 'INFO Downloading the first original,alternative photo or video to /archive ...');
  assert.deepEqual(inventory, { total: 1, checked: 0 });
});
