import test from "node:test";
import assert from "node:assert/strict";
import { MENU_STYLES, resolveMenuMode } from "../src/lib/menu-style.mjs";

test("auto uses the flipbook for every menu with at least two pages", () => {
  assert.equal(resolveMenuMode("auto", 1), "single");
  assert.equal(resolveMenuMode("auto", 2), "flipbook");
  assert.equal(resolveMenuMode("auto", 36), "flipbook");
});

test("missing or unknown values fall back to auto", () => {
  assert.equal(resolveMenuMode(undefined, 2), "flipbook");
  assert.equal(resolveMenuMode("old-pager", 5), "flipbook");
});

test("explicit styles are honoured", () => {
  assert.equal(resolveMenuMode("flipbook", 2), "flipbook");
  assert.equal(resolveMenuMode("grid", 5), "grid");
  assert.equal(resolveMenuMode("pager", 5), "pager");
});

test("one page is always a single image", () => {
  for (const style of MENU_STYLES) {
    assert.equal(resolveMenuMode(style, 1), "single");
  }
});

test("no panels means nothing to render", () => {
  assert.equal(resolveMenuMode("auto", 0), "empty");
  assert.equal(resolveMenuMode("grid", -1), "empty");
  assert.equal(resolveMenuMode("pager", null), "empty");
});
