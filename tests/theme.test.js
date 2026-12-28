import test from "node:test";
import assert from "node:assert/strict";

import { resolveTheme, sanitizeTheme } from "../src/js/theme.js";

test("sanitizeTheme falls back to system on anything unknown", () => {
  assert.equal(sanitizeTheme("system"), "system");
  assert.equal(sanitizeTheme("light"), "light");
  assert.equal(sanitizeTheme("dark"), "dark");
  assert.equal(sanitizeTheme("sepia"), "system");
  assert.equal(sanitizeTheme(undefined), "system");
  assert.equal(sanitizeTheme({ theme: "dark" }), "system");
});

test("resolveTheme follows the OS only for system", () => {
  assert.equal(resolveTheme("system", true), "light");
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
});
