import test from "node:test";
import assert from "node:assert/strict";
import { getCapabilities, getSystemStatus } from "../src/tools.mjs";

test("status identifies the independent Dating Dong server", () => {
  const status = getSystemStatus();
  assert.equal(status.service, "dating-dong-mcp");
  assert.equal(status.status, "ok");
  assert.deepEqual(status.integrations, {
    edna: "not_connected",
    beyondProtocol: "not_connected",
    lmn: "not_connected"
  });
});

test("capabilities distinguish implemented tools from planned domains", () => {
  const result = getCapabilities();
  assert.deepEqual(result.capabilities, ["system.status", "system.capabilities"]);
  assert.ok(result.plannedDomains.includes("edna-session"));
  assert.equal(result.implementationStatus, "foundation");
});
