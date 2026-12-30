'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execute = promisify(execFile);

const data = path.resolve(process.env.IPB_DATA || 'data');
const qnap = process.env.IPB_QNAP === '1';
const root = qnap ? '/share' : path.resolve(process.env.IPB_SHARE || 'backup');
const inside = (a, b) => a === b || a.startsWith(b + path.sep);

async function read(name, fallback) {
  try { return JSON.parse(await fs.readFile(path.join(data, name), 'utf8')); }
  catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}
async function write(name, value) {
  const temp = path.join(data, randomUUID() + '.tmp');
  try {
    await fs.writeFile(temp, JSON.stringify(value, null, 2), { mode: 0o600, flag: 'wx' });
    await fs.rename(temp, path.join(data, name));
  } finally { await fs.rm(temp, { force: true }); }
}

async function shares() {
  if (!qnap) return [{ name: path.basename(root), path: root, real: await fs.realpath(root) }];
  const smb = await fs.readFile('/etc/config/smb.conf', 'utf8');
  const results = [];
  for (const match of smb.matchAll(/^\s*\[([^\]\r\n]+)\][ \t]*\r?\n([^\[]*)/gm)) {
    const [, name, body] = match;
    const configured = body.match(/^[ \t]*path\s*=\s*(.+)$/mi)?.[1].trim();
    if (!configured || /[\/\\]/.test(name) || name.startsWith('.') || name.toLowerCase() === 'global' ||
        /^\s*brows(?:e)?able\s*=\s*no\s*$/mi.test(body)) continue;
    const alias = path.join(root, name);
    try {
      const real = await fs.realpath(alias);
      if (inside(real, root) && real === await fs.realpath(configured) && (await fs.stat(real)).isDirectory()) {
        results.push({ name, path: alias, real });
      }
    } catch (error) {
      if (!['ENOENT', 'EACCES', 'ENOTDIR'].includes(error.code)) throw error;
    }
  }
  return results;
}

async function destination(input, allowShareRoot = false) {
  if (typeof input !== 'string' || !path.isAbsolute(input) || input.includes('\0')) throw Error('folder');
  const location = path.resolve(input);
  const share = (await shares()).find(item => inside(location, item.path));
  if (!share || (qnap && !allowShareRoot && location === share.path)) throw Error('folder');
  let current = share.real;
  const relative = path.relative(share.path, location);
  for (const part of relative ? relative.split(path.sep) : []) {
    if (part.startsWith('.')) throw Error('folder');
    current = path.join(current, part);
    if (!(await fs.lstat(current)).isDirectory()) throw Error('folder');
  }
  return current;
}

async function listFolders(input = root) {
  if (path.resolve(input) === root && qnap) {
    return { current: root, parent: null, selectable: false, canCreate: false,
      folders: (await shares()).map(({ name, path }) => ({ name, path })) };
  }
  const current = path.resolve(input);
  const share = (await shares()).find(item => item.path === current);
  const real = share?.real || await destination(current);
  const entries = await fs.readdir(real, { withFileTypes: true });
  return { current, parent: current === root ? null : path.dirname(current), selectable: !qnap || !share, canCreate: true,
    folders: entries.filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
      .map(entry => ({ name: entry.name, path: path.join(current, entry.name) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'de')) };
}

async function checkFolder(location, minFree) {
  const real = await destination(location);
  const probe = path.join(real, '.icloud-backup-' + randomUUID());
  await fs.writeFile(probe, '', { flag: 'wx', mode: 0o600 });
  await fs.unlink(probe);
  const { bavail, bsize } = await fs.statfs(real);
  if (bavail * bsize < minFree) throw Error('space');
  return real;
}

async function* walk(directory, relative = '') {
  for await (const entry of await fs.opendir(directory)) {
    const name = path.join(relative, entry.name);
    if (entry.isSymbolicLink()) throw Error('symlink');
    if (entry.isDirectory()) yield* walk(path.join(directory, entry.name), name);
    else if (entry.isFile()) yield name;
  }
}


async function inheritPermissions(parent, entry) {
  if (!qnap) return;
  try {
    await execute(process.env.IPB_ARCHIVE_PERMISSIONS, [parent, entry], { timeout: 10000 });
  } catch {
    throw Error('archivePermissions');
  }
}

async function createFolder(input, name, expectedParent) {
  if (typeof name !== 'string' || name !== name.trim() || !name || name.startsWith('.') ||
      name.endsWith('.') || Buffer.byteLength(name) > 255 || /[\\/:*?"<>|\x00-\x1f]/.test(name) ||
      /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(name)) throw Error('folderName');
  const parent = await destination(input, true);
  if (expectedParent !== undefined && parent !== expectedParent) throw Error('targetChanged');
  const target = path.join(parent, name);
  try { await fs.mkdir(target, { mode: qnap ? 0o700 : 0o777 }); }
  catch (error) {
    if (error.code === 'EEXIST') throw Error('folderExists');
    throw error;
  }
  try { await inheritPermissions(parent, target); }
  catch (error) {
    await fs.rmdir(target).catch(() => {});
    throw error;
  }
  return listFolders(path.join(input, name));
}

function sameInode(left, right) {
  return left.ino === right.ino && left.dev === right.dev;
}

function legacyMode(stat, mode) {
  return stat.uid === process.geteuid() && (stat.mode & 0o7777) === mode;
}

async function repairLegacyPermissions(working, archive, cancelled) {
  if (!qnap) return;
  const repaired = new Set();
  for await (const name of walk(working)) {
    if (cancelled()) throw Error('interrupted');
    if (name.endsWith('.part')) continue;
    const source = path.join(working, name);
    const target = path.join(archive, name);
    const parentNames = path.dirname(name).split(path.sep).filter(part => part !== '.');
    const ancestors = [];
    let folder = archive;
    for (const part of parentNames) {
      folder = path.join(folder, part);
      const dir = await fs.lstat(folder).catch(error => {
        if (error.code === 'ENOENT') return null;
        throw error;
      });
      if (!dir) break;
      if (!dir.isDirectory()) throw Error('symlink');
      ancestors.push({ folder, dir });
    }
    if (ancestors.length !== parentNames.length) continue;
    const targetStat = await fs.lstat(target).catch(error => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (!targetStat?.isFile()) continue;
    if (!sameInode(await fs.stat(source), targetStat)) continue;
    for (const { folder, dir } of ancestors) {
      if (!repaired.has(folder) && legacyMode(dir, 0o700)) {
        await inheritPermissions(path.dirname(folder), folder);
        repaired.add(folder);
      }
    }
    if (legacyMode(targetStat, 0o600)) await inheritPermissions(path.dirname(target), target);
  }
}

async function publish(working, archive, cancelled = () => false) {
  const totals = { photos: 0, videos: 0, files: 0, bytes: 0, newFiles: 0, partial: 0, partialFiles: [], conflicts: 0 };
  for await (const name of walk(working)) {
    if (cancelled()) throw Error('interrupted');
    if (name.startsWith('.icloudpd-autodelete')) continue;
    const source = path.join(working, name);
    const stat = await fs.stat(source);
    if (name.endsWith('.part') || !stat.size) {
      totals.partial++;
      if (totals.partialFiles.length < 3) {
        totals.partialFiles.push(path.basename(name).replace(/[\p{Cc}\p{Cf}]/gu, ' ').slice(0, 64));
      }
      continue;
    }
    let folder = archive;
    const parents = path.dirname(name).split(path.sep).filter(part => part !== '.');
    for (const part of parents) {
      folder = path.join(folder, part);
      const created = await fs.mkdir(folder, { mode: 0o700 }).then(() => true, error => {
        if (error.code === 'EEXIST') return false;
        throw error;
      });
      if (created) {
        try { await inheritPermissions(path.dirname(folder), folder); }
        catch (error) {
          await fs.rmdir(folder).catch(() => {});
          throw error;
        }
      }
      if (!(await fs.lstat(folder)).isDirectory()) throw Error('symlink');
    }
    const target = path.join(folder, path.basename(name));
    // Publishing creates a new name atomically. Media is never changed in place by the engine.
    // XMP can be rewritten upstream, so publish an independent copy of sidecars.
    const sidecar = /\.xmp$/i.test(name);
    let targetStat;
    try {
      if (sidecar && qnap) {
        const temporary = path.join(folder, '.icloud-backup-' + randomUUID());
        try {
          await fs.copyFile(source, temporary, require('node:fs').constants.COPYFILE_EXCL);
          await inheritPermissions(folder, temporary);
          await fs.link(temporary, target);
        } finally { await fs.rm(temporary, { force: true }); }
      } else if (sidecar) {
        await fs.copyFile(source, target, require('node:fs').constants.COPYFILE_EXCL);
      } else {
        const existing = await fs.lstat(target).catch(error => {
          if (error.code === 'ENOENT') return null;
          throw error;
        });
        if (existing) throw Object.assign(Error('Archive file exists'), { code: 'EEXIST' });
        await inheritPermissions(folder, source);
        await fs.link(source, target);
      }
      targetStat = stat;
      totals.newFiles++;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      targetStat = await fs.lstat(target);
      if (!targetStat.isFile()) throw Error('symlink');
      if (!sidecar && !sameInode(stat, targetStat)) totals.conflicts++;
    }
    totals.files++;
    totals.bytes += targetStat.size;
    if (/\.(mov|mp4|m4v|avi|3gp|mpeg|mpg|mts|m2ts|webm|mkv)$/i.test(name)) totals.videos++;
    else if (!sidecar) totals.photos++;
  }
  return totals;
}

module.exports = { data, qnap, root, read, write, shares, destination, listFolders, createFolder, checkFolder, publish, repairLegacyPermissions, inside };
