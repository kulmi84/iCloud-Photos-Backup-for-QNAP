'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { dailyAfter, dueAt } = require('../src/schedule');

test('daily schedules use local Berlin time through both clock changes', () => {
  const next = (reference, time) => new Date(dailyAfter(Date.parse(reference),time)).toISOString();
  assert.equal(next('2026-03-28T12:00:00Z','02:30'),'2026-03-29T01:00:00.000Z');
  assert.equal(next('2026-10-24T12:00:00Z','02:30'),'2026-10-25T00:30:00.000Z');
  assert.equal(next('2026-10-25T00:30:00Z','02:30'),'2026-10-26T01:30:00.000Z');
});

test('daily scheduling ignores retry intervals and preserves old interval behavior', () => {
  const start = Date.parse('2026-12-08T02:00:00Z');
  const account = { scheduleMode:'daily', dailyTime:'03:00', scheduleSince:start - 3600_000 };
  assert.equal(dueAt(account,{}),start);
  assert.equal(dueAt(account,{ started:start, result:'error', next:start+60_000 }),start+86400_000);
  assert.equal(dueAt(account,{ result:'auth' }),null);
  assert.equal(dueAt({ minutes:360 },{ result:'success', lastSuccess:start }),start+21600_000);
});
