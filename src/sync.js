'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const { createReadStream } = require('node:fs');
const store = require('./storage');

const retentionModes = ['days', 'runs', 'manual'];
const day = 86400000;
const trashFolder = 'Papierkorb';
const missing = error => {
  if (error.code !== 'ENOENT') throw error;
  return null;
};
const stat = file => fs.lstat(file).catch(missing);
const stamp = file => [file.dev, file.ino, file.size, file.mtimeMs];
const matches = (file, expected) => file?.isFile() && stamp(file).every((value, i) => value === expected[i]);
const mediaName = name => !!name && name === path.basename(name) && !name.startsWith('.') && !name.endsWith('.part');
async function hash(file) {
  const digest = createHash('sha256');
  for await (const chunk of createReadStream(file)) digest.update(chunk);
  return digest.digest('hex');
}
async function readManifest(working) {
  const file = path.join(working, '.icloudpd-autodelete.json');
  const info = await stat(file);
  if (!info) return {};
  if (!info.isFile()) throw Error('symlink');
  return JSON.parse(await fs.readFile(file, 'utf8'));
}

async function prepare(account, working, archive) {
  const file = 'sync-' + account.id + '.json';
  const state = await store.read(file, { runs: 0, pending: {}, trash: [] });
  const location = stamp(await fs.lstat(working)).slice(0, 2).join(':');
  const pending = new Map(state.location === location ? Object.entries(state.pending) : []);
  const manifest = await readManifest(working);
  const tracked = new Set(Object.values(manifest.files || {}).flatMap(files => Object.keys(files)));
  for (const name of await fs.readdir(working)) {
    if (!mediaName(name) || !tracked.has(name)) continue;
    const stagedPath = path.join(working, name);
    const activePath = path.join(archive, name);
    const staged = await stat(stagedPath);
    const active = await stat(activePath);
    if (!staged?.isFile() || !active?.isFile()) continue;
    if (matches(active, stamp(staged)) || (/\.xmp$/i.test(name) && staged.size === active.size &&
        await hash(stagedPath) === await hash(activePath))) pending.set(name, stamp(active));
  }
  state.location = location;
  state.pending = Object.fromEntries(pending);
  await store.write(file, state);
  return { file, state, generation: manifest.generation || 0 };
}

async function finish(account, working, archive, journal, cancelled, now = Date.now()) {
  const { file, state } = journal;
  const directory = path.join(archive, trashFolder);
  if (stamp(await fs.lstat(working)).slice(0, 2).join(':') !== state.location) throw Error('folder');
  const manifest = await readManifest(working);
  if (!Number.isSafeInteger(manifest.generation) || manifest.generation <= journal.generation) throw Error('syncScanIncomplete');
  const stillTracked = new Set(Object.values(manifest.files || {}).flatMap(files => Object.keys(files)));
  const run = state.runs + 1;
  const assertActive = () => { if (cancelled()) throw Error('interrupted'); };
  for (const [name, expected] of Object.entries(state.pending)) {
    assertActive();
    if (!mediaName(name) || stillTracked.has(name) || await stat(path.join(working, name))) continue;
    const active = path.join(archive, name);
    if (!matches(await stat(active), expected)) continue;
    await store.createFolder(account.folder, trashFolder, archive).catch(error => {
      if (error.message !== 'folderExists') throw error;
    });
    if (!(await stat(directory))?.isDirectory()) throw Error('symlink');
    let entry = state.trash.find(item => item.source === name && item.identity.every((value, i) => value === expected[i]));
    if (!entry || !matches(await stat(path.join(directory, entry.name)), expected)) {
      if (!entry) {
        const ext = path.extname(name);
        const alternative = randomUUID() + ext;
        const destination = await stat(path.join(directory, name)) ? alternative : name;
        entry = { source: name, name: destination, identity: expected, at: now, run };
        state.trash.push(entry);
        await store.write(file, state);
      }
      await fs.link(active, path.join(directory, entry.name));
    }
    if (matches(await stat(active), expected) && matches(await stat(path.join(directory, entry.name)), expected)) {
      await fs.unlink(active);
    }
  }

  const remaining = [];
  for (const entry of state.trash) {
    assertActive();
    if (!mediaName(entry.name)) continue;
    if (!(await stat(directory))?.isDirectory()) {
      if (await stat(directory)) throw Error('symlink');
      continue;
    }
    const target = path.join(directory, entry.name);
    if (!matches(await stat(target), entry.identity)) continue;
    const expired = account.retentionMode === 'days' && now - entry.at >= account.retentionLimit * day ||
      account.retentionMode === 'runs' && run - entry.run >= account.retentionLimit;
    if (expired) await fs.unlink(target);
    else remaining.push(entry);
  }
  await store.write(file, { runs: run, location: state.location, pending: {}, trash: remaining });
}

module.exports = { retentionModes, prepare, finish };
