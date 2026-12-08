'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { writeQuLog } = require('../src/monitor');

test('QuLog receives a warning and an informational recovery event', async () => {
  const calls = [];
  const execute = (file, args, options, done) => {
    calls.push({ file, args, options });
    done(null);
  };
  await writeQuLog('Watchdog: TESTWARNUNG', true, execute);
  await writeQuLog('Normalbetrieb\nwiederhergestellt', false, execute);
  assert.deepEqual(calls.map(call => call.file), ['/sbin/log_tool', '/sbin/log_tool']);
  assert.deepEqual(calls.map(call => call.args[0]), ['-t1', '-t0']);
  assert.equal(calls[0].args.at(-1), '[iCloud Photos Backup] Watchdog: TESTWARNUNG');
  assert.equal(calls[1].args.at(-1), '[iCloud Photos Backup] Normalbetrieb | wiederhergestellt');
  await assert.rejects(writeQuLog('Test', true, (...args) => args.at(-1)(Error('failed'))), /qulogFailed/);
});
