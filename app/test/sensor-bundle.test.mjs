import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("bundled Dating Dong sensor exposes its own browser global and public API", async () => {
  const source = await readFile(new URL("../src/sensor/dating-dong-sensor.js", import.meta.url), "utf8");
  const context = { setTimeout, clearTimeout, setInterval, clearInterval, Date, Math, console };
  vm.runInNewContext(source, context);
  assert.equal(typeof context.DatingDongSensor, "function");
  const sensor = new context.DatingDongSensor();
  for (const method of ["observe", "destroy", "getHumanProof", "getSensoricReading", "setConsent", "exportReading"]) {
    assert.equal(typeof sensor[method], "function", method + " should exist");
  }
  assert.equal(context.EDNA, undefined);
});
