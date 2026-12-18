import assert from "node:assert/strict";
import test from "node:test";
import { computeRetryDelayMs } from "../src/retry-policy.js";

test("computeRetryDelayMs returns bounded positive delay", () => {
  const delay = computeRetryDelayMs(2, true);
  assert.ok(delay >= 2000 && delay <= 2500);
});
