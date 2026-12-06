import test from "node:test";
import assert from "node:assert/strict";
import { validateAdapter } from "../src/adapters/contract.mjs";

test("adapter contract accepts named adapter with capabilities", () => {
  assert.equal(validateAdapter({ name: "example", getCapabilities() { return []; } }).valid, true);
});

test("adapter contract rejects incomplete adapter", () => {
  assert.equal(validateAdapter({ name: "example" }).valid, false);
});
