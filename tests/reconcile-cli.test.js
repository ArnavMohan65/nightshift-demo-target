import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";
import example from "../examples/settlements.json" with { type: "json" };

function run(file, input) {
  fs.writeFileSync(file, input);
  return new Promise((resolve, reject) => {
    const cli = fileURLToPath(new URL("../src/reconcile-cli.js", import.meta.url));
    const fd = fs.openSync(file, "r");
    const child = spawn(process.execPath, [cli], { stdio: [fd, "pipe", "pipe"] });
    fs.closeSync(fd);
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", chunk => { stdout += chunk; });
    child.stderr.on("data", chunk => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", code => resolve({ code, stdout, stderr }));
  });
}

test("CLI differentiates matched, disputed and unreadable batches", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ledger-cli-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "batch.json");
  const matched = await run(file, JSON.stringify({ currency: "USD", ledger: [], statement: [] }));
  assert.equal(matched.code, 0);
  assert.equal(JSON.parse(matched.stdout).balanced, true);
  const disputed = await run(file, JSON.stringify(example));
  assert.equal(disputed.code, 1);
  assert.equal(JSON.parse(disputed.stdout).discrepancies.length, 2);
  const invalid = await run(file, "private receipt data");
  assert.equal(invalid.code, 2);
  assert.equal(invalid.stdout, "");
  assert.match(invalid.stderr, /JSON/);
  assert.doesNotMatch(invalid.stderr, /private receipt/);
});
