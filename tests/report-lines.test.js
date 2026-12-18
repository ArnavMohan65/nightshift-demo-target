import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { countReportLines } from "../src/shell-export.js";

test("reads literal filenames and counts only newline bytes across chunks", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ledger-lines-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'report "Q4" $total.txt');
  assert.throws(() => countReportLines(file), { code: "ENOENT" });
  fs.writeFileSync(file, "");
  assert.equal(countReportLines(file), 0);
  fs.writeFileSync(file, "x".repeat(65535) + "\n\r\nlast");
  assert.equal(countReportLines(file), 2);
});
