'use strict';

const timeZone = 'Europe/Berlin';
const berlin = new Intl.DateTimeFormat('sv-SE', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const minute = 60_000;
const day = 86_400_000;

function localMinute(timestamp) {
  return berlin.format(timestamp);
}

function scheduledMinute(date, time) {
  const target = date + ' ' + time;
  const utc = Date.parse(date + 'T' + time + ':00Z');
  // Berlin's two UTC offsets are +01:00 and +02:00. Choose the first
  // occurrence in autumn and the first valid minute after a spring gap.
  const summer = utc - 2 * 60 * minute;
  const winter = utc - 60 * minute;
  if (localMinute(summer) === target) return summer;
  if (localMinute(winter) === target) return winter;
  for (let candidate = summer; candidate <= winter; candidate += minute) {
    if (localMinute(candidate) >= target) return candidate;
  }
  return winter;
}

function dailyAfter(reference, time) {
  const date = localMinute(reference).slice(0, 10);
  const today = scheduledMinute(date, time);
  if (today > reference) return today;
  const tomorrow = new Date(Date.parse(date + 'T00:00:00Z') + day).toISOString().slice(0, 10);
  return scheduledMinute(tomorrow, time);
}

function intervalMinutes(account) {
  return account.scheduleMode === 'daily' ? 1440 : account.minutes;
}

function dueAt(account, state, now = Date.now()) {
  if (state.result === 'auth') return null;
  if (account.scheduleMode === 'daily') {
    const reference = Math.max(account.scheduleSince || account.created || now, state.started || 0, state.finished || 0);
    return dailyAfter(reference, account.dailyTime);
  }
  return state.result === 'success' ? state.lastSuccess + account.minutes * minute : state.next || now;
}

module.exports = { dailyAfter, dueAt, intervalMinutes };
