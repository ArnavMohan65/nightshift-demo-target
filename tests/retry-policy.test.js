import assert from "node:assert/strict";
import test from "node:test";
import { computeRetryDelayMs } from "../src/retry-policy.js";

test("computeRetryDelayMs returns bounded positive delay for both priority and standard retries", () => {
  const priorityDelay = computeRetryDelayMs(2, true);
  assert.ok(priorityDelay >= 2000 && priorityDelay <= 2249);

  const standardDelay = computeRetryDelayMs(2, false);
  assert.ok(standardDelay >= 2000 && standardDelay <= 2249);
});

test("computeRetryDelayMs respects maximum delay cap", () => {
  const delay = computeRetryDelayMs(15, false);
  assert.ok(delay >= 10000 && delay <= 10249);
});
