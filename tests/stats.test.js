import test from "node:test";
import assert from "node:assert/strict";

import {
  formatToday,
  recordSession,
  sanitizeSessions,
  summarizeToday,
} from "../src/js/stats.js";
import { loadStats } from "../src/js/storage.js";

test("summarizeToday counts only sessions finished on the current local day", () => {
  const sessions = [
    { endedAt: new Date(2026, 0, 1, 23, 59).getTime(), minutes: 25 },
    { endedAt: new Date(2026, 0, 2, 0, 0).getTime(), minutes: 50 },
  ];

  assert.deepEqual(summarizeToday(sessions, new Date(2026, 0, 2, 0, 1)), {
    count: 1,
    minutes: 50,
  });

  // Через секунду после полуночи вчерашняя сессия уже не «сегодня».
  assert.deepEqual(summarizeToday(sessions.slice(0, 1), new Date(2026, 0, 2, 0, 0, 1)), {
    count: 0,
    minutes: 0,
  });
});

test("sanitizeSessions drops anything that is not a session", () => {
  assert.deepEqual(sanitizeSessions(null), []);
  assert.deepEqual(sanitizeSessions("garbage"), []);
  assert.deepEqual(
    sanitizeSessions([
      { endedAt: 1, minutes: 25 },
      { endedAt: "1", minutes: 25 },
      { endedAt: 2, minutes: 0 },
      { endedAt: 3, minutes: -5 },
      null,
    ]),
    [{ endedAt: 1, minutes: 25 }],
  );
});

test("recordSession appends and drops history outside the 7-day window", () => {
  const now = new Date(2026, 0, 10, 12, 0);
  const fresh = { endedAt: new Date(2026, 0, 9, 12, 0).getTime(), minutes: 25 };
  const stale = { endedAt: new Date(2026, 0, 1, 12, 0).getTime(), minutes: 25 };

  assert.deepEqual(recordSession([stale], fresh, now), [fresh]);
});

test("formatToday pluralizes sessions and minutes in Russian", () => {
  assert.equal(formatToday({ count: 0, minutes: 0 }), "Сегодня: 0 сессий, 0 минут");
  assert.equal(formatToday({ count: 1, minutes: 25 }), "Сегодня: 1 сессия, 25 минут");
  assert.equal(formatToday({ count: 3, minutes: 75 }), "Сегодня: 3 сессии, 75 минут");
  assert.equal(formatToday({ count: 5, minutes: 21 }), "Сегодня: 5 сессий, 21 минута");
});

test("loadStats survives broken localStorage", () => {
  globalThis.localStorage = { getItem: () => "{broken", setItem: () => {} };
  assert.deepEqual(loadStats(), []);

  globalThis.localStorage = {
    getItem: () => JSON.stringify({ not: "an array" }),
    setItem: () => {},
  };
  assert.deepEqual(sanitizeSessions(loadStats()), []);
});
