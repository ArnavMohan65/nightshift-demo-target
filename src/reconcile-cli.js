import { readFileSync, writeFileSync } from "node:fs";
import { reconcileSettlements } from "./reconciliation.js";

function readBatch() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    throw new Error("Expected one JSON settlement batch on standard input");
  }
}

try {
  const batch = readBatch();
  if (!batch || typeof batch !== "object") throw new TypeError("Expected a settlement batch");
  const result = reconcileSettlements(batch);
  writeFileSync(1, JSON.stringify(result, null, 2) + "\n");
  if (!result.balanced) process.exitCode = 1;
} catch (error) {
  writeFileSync(2, error.message + "\n");
  process.exitCode = 2;
}
