'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const pkg = process.argv[2];
const file = fs.readFileSync(pkg);
assert.ok(file.subarray(-10).toString().startsWith('QNAPQPKG'));
assert.equal(file.subarray(-60,-50).toString(), String(BigInt(file.length) * 3589n + 1000000000n).slice(0,10));
const header = file.subarray(0,20000).toString('utf8');
const number = expression => Number(header.match(expression)?.[1]);
const script = number(/^script_len=(\d+)$/m);
const control = number(/^offset=\$\(\S*expr \$script_len \+ (\d+)\)/m);
const size = number(/^offset=\$\(\S*expr \$offset \+ (\d+)\)/m);
assert.ok(script && control && size,'Invalid QDK payload offsets');
const installer = file.subarray(0,script).toString('utf8');
assert.equal(Number(installer.match(/f\.seek\((\d+)\); f\.truncate\(\)/)?.[1]), size,
  'Installer truncation length differs from the payload length');
assert.equal(Number(installer.match(/bs=1024 count=(\d+) of=\$_EXTRACT_DIR\/data\.tar\.gz/)?.[1]), Math.ceil(size / 1024),
  'Installer block count differs from the payload length');
const tar = zlib.gunzipSync(file.subarray(script + control,script + control + size));
const entries = new Map();
for (let offset = 0; offset + 512 <= tar.length;) {
  const part = tar.subarray(offset,offset + 512);
  if (!part[0]) break;
  const field = (start,length) => part.subarray(start,start+length).toString().split('\0')[0].trim();
  const prefix = field(345,155);
  const name = (prefix ? prefix + '/' : '') + field(0,100);
  const count = parseInt(field(124,12),8);
  assert.ok(Number.isInteger(count));
  entries.set(name.replace(/^\.\//,''), { mode:parseInt(field(100,8),8), data:tar.subarray(offset+512,offset+512+count) });
  offset += 512 + Math.ceil(count / 512) * 512;
}
for (const name of ['app/package.json','app/LICENSE','app/NODEJS-LICENSE','app/ICLOUDPD-LICENSE',
  'app/src/server.js','app/src/sync.js','app/src/monitor.js','app/public/index.html','app/public/kulmi84.svg','.qpkg_icon.gif','.qpkg_icon_80.gif','.qpkg_icon_gray.gif',
  'iCloudPhotosBackup.sh','bin/node','bin/icloudpd','bin/worker-port.so','bin/archive-permissions']) {
  assert.ok(entries.get(name)?.data.length, 'Missing ' + name);
}
const { version, build } = require('../package.json');
assert.equal(JSON.parse(entries.get('app/package.json').data).build, build);
assert.equal(JSON.parse(entries.get('app/package.json').data).version,version);
assert.equal(path.basename(pkg),'iCloudPhotosBackup_' + version + '_x86_64.qpkg');
for (const name of ['iCloudPhotosBackup.sh','bin/node','bin/icloudpd','bin/archive-permissions']) assert.ok(entries.get(name).mode & 0o111,name);
for (const name of ['bin/node','bin/icloudpd','bin/worker-port.so','bin/archive-permissions']) {
  const elf = entries.get(name).data;
  assert.equal(elf.toString('ascii',1,4),'ELF');
  assert.equal(elf.readUInt16LE(18),62);
}
assert.equal(crypto.createHash('sha256').update(entries.get('bin/icloudpd').data).digest('hex'),
  'e8b1b6fca1fe3c61d0ceacfc92c0af078cffce292c3a1f221f59d3eda964d5c6');
console.log('Verified QDK payload, version, runtime architecture, engine checksum and license files.');
