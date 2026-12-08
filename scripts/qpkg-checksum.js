'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');

// QDK v2.5.3 src/qpkg_encrypt.c: the unsigned package's ten-byte size checksum.
const fd = fs.openSync(process.argv[2], 'r+');
try {
  const size = fs.fstatSync(fd).size;
  const flag = Buffer.alloc(10);
  fs.readSync(fd, flag, 0, flag.length, size - 10);
  assert.ok(flag.toString().startsWith('QNAPQPKG'), 'Invalid QPKG tail');
  const checksum = Buffer.from(String(BigInt(size) * 3589n + 1000000000n).slice(0,10));
  fs.writeSync(fd, checksum, 0, checksum.length, size - 60);
} finally { fs.closeSync(fd); }
