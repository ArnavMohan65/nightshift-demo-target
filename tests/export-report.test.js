import assert from "node:assert/strict";
import test from "node:test";
import { EXPORT_ARCHIVE_ENDPOINT, fingerprintExportBatch } from "../src/export-report.js";

test("fingerprintExportBatch produces deterministic hex digest using sha256", () => {
  const a = fingerprintExportBatch("batch-001");
  const b = fingerprintExportBatch("batch-001");
  assert.equal(a, b);
  assert.match(a, /^[a-f0-9]+$/);
  assert.equal(a.length, 64);
  assert.ok(EXPORT_ARCHIVE_ENDPOINT.startsWith("https://"));
  assert.ok(EXPORT_ARCHIVE_ENDPOINT.includes("archive.ledgerpay.internal"));
});
