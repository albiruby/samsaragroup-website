import assert from "node:assert/strict";
import test from "node:test";
import { brandColor, contrastWithWhite } from "../src/lib/brand-colors.js";

test("each established brand has its own readable colour", () => {
  const colors = ["samsara", "svarga", "acasa", "outpace", "grove"].map((slug) => brandColor(slug));
  assert.equal(new Set(colors).size, 5);
  for (const color of colors) assert.ok(contrastWithWhite(color) >= 4.5, color);
});

test("a Studio colour wins, and one too light for white text is darkened", () => {
  assert.equal(brandColor("samsara", " #123456 "), "#123456");
  for (const light of ["#ffffff", "#ffe600", "#7fffd4"]) {
    assert.ok(contrastWithWhite(brandColor("new-brand", light)) >= 4.5, light);
  }
});

test("an invalid colour or unknown brand falls back safely", () => {
  assert.equal(brandColor("samsara", "red;}"), brandColor("samsara"));
  assert.match(brandColor("constructor"), /^#[0-9a-f]{6}$/);
  assert.match(brandColor("new-brand", null), /^#[0-9a-f]{6}$/);
});
