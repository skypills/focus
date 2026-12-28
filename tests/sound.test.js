import test from "node:test";
import assert from "node:assert/strict";

import { playChime, unlockAudio } from "../src/js/sound.js";

test("sound module wakes the context and only plays once running", () => {
  const started = [];

  globalThis.AudioContext = class {
    state = "suspended";
    currentTime = 0;
    destination = {};

    resume() {
      this.state = "running";
    }

    createOscillator() {
      return {
        frequency: {},
        connect: (node) => node,
        start: () => started.push(1),
        stop: () => {},
      };
    }

    createGain() {
      return {
        gain: {
          setValueAtTime: () => {},
          linearRampToValueAtTime: () => {},
          exponentialRampToValueAtTime: () => {},
        },
        connect: (node) => node,
      };
    }
  };

  playChime();
  assert.equal(started.length, 0);

  unlockAudio();
  playChime();
  assert.equal(started.length, 2);
});
