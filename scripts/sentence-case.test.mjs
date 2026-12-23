import assert from "node:assert/strict";
import { test } from "node:test";
import { sentenceCase } from "../src/lib/pick.js";

test("text typed in capitals becomes sentence case", () => {
  assert.equal(sentenceCase("MANY IDENTITIES,\nONE STANDARD."), "Many identities,\none standard.");
  assert.equal(sentenceCase("ONE GROUP. MANY PLACES."), "One group. Many places.");
});

test("text that already mixes cases stays as written", () => {
  assert.equal(sentenceCase("About Samsara Group"), "About Samsara Group");
  assert.equal(sentenceCase(""), "");
  assert.equal(sentenceCase(undefined), undefined);
});
