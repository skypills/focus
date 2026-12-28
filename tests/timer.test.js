import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_SETTINGS,
  createTimer,
  formatTime,
  nextMode,
  sanitizeSettings,
} from "../src/js/timer.js";

test("formatTime renders mm:ss and never goes negative", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(59), "00:59");
  assert.equal(formatTime(60), "01:00");
  assert.equal(formatTime(1500), "25:00");
  assert.equal(formatTime(-5), "00:00");
  assert.equal(formatTime("90"), "01:30");
});

test("nextMode alternates work and breaks", () => {
  assert.equal(nextMode("work", 1), "short");
  assert.equal(nextMode("work", 3), "short");
  assert.equal(nextMode("work", 4), "long");
  assert.equal(nextMode("work", 8), "long");
  assert.equal(nextMode("short", 4), "work");
  assert.equal(nextMode("long", 5), "work");
});

test("sanitizeSettings clamps values and falls back on garbage", () => {
  assert.deepEqual(sanitizeSettings({}), DEFAULT_SETTINGS);

  assert.deepEqual(sanitizeSettings({ work: 0, short: 999, long: "abc" }), {
    work: 1,
    short: 60,
    long: DEFAULT_SETTINGS.long,
    sound: DEFAULT_SETTINGS.sound,
  });

  assert.deepEqual(sanitizeSettings({ work: "30", short: "10", long: "20" }), {
    work: 30,
    short: 10,
    long: 20,
    sound: DEFAULT_SETTINGS.sound,
  });

  assert.equal(sanitizeSettings({ sound: "yes" }).sound, true);
  assert.equal(sanitizeSettings({ sound: false }).sound, false);
});

test("timer counts down and switches to a break when work ends", (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });

  const ticks = [];
  const completions = [];

  const timer = createTimer({
    settings: { work: 1, short: 1, long: 1 },
    onTick: (state) => ticks.push(state),
    onComplete: (event) => completions.push(event),
  });

  timer.start();
  t.mock.timers.tick(59_000);
  assert.equal(completions.length, 0);
  assert.equal(ticks.at(-1).remaining, 1);

  t.mock.timers.tick(1_000);
  assert.equal(completions.length, 1);
  assert.equal(completions[0].finished, "work");
  assert.equal(completions[0].next, "short");
  assert.equal(completions[0].completedWork, 1);
  assert.equal(completions[0].minutes, 1);
  assert.equal(timer.snapshot().running, false);
});

test("settings change mid-session does not change recorded minutes", (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });

  const completions = [];
  const timer = createTimer({
    settings: { work: 1, short: 1, long: 1 },
    onComplete: (event) => completions.push(event),
  });

  timer.start();
  t.mock.timers.tick(10_000);
  timer.updateSettings({ work: 5, short: 5, long: 5 });
  timer.pause();
  timer.start();
  t.mock.timers.tick(50_000);

  assert.equal(completions.length, 1);
  assert.equal(completions[0].minutes, 1);
});

test("reset returns to a fresh work session", (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });

  const timer = createTimer({ settings: { work: 1, short: 1, long: 1 } });

  timer.start();
  t.mock.timers.tick(10_000);
  timer.reset();

  const state = timer.snapshot();
  assert.equal(state.mode, "work");
  assert.equal(state.remaining, 60);
  assert.equal(state.running, false);
});
