import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { generateSessionNonce, hashReceiptId } from "../src/crypto.js";
import { encryptLegacyPayload, isDuplicateTransfer } from "../src/auth-token.js";
import { DEFAULT_WEBHOOK_URL, buildWebhookEndpoint, createWebhookAgent } from "../src/http-client.js";
import { calculatePlatformFeeCents, summarizeTransactions } from "../src/ledger.js";
import { buildAccountLookupQuery } from "../src/query-builder.js";
import { countReportLines } from "../src/shell-export.js";
import { isValidCustomerEmail, mergeTransactionMetadata } from "../src/validators.js";

test("hashReceiptId returns deterministic hex digest", () => {
  const digestA = hashReceiptId("rcpt_1001");
  const digestB = hashReceiptId("rcpt_1001");
  assert.equal(digestA, digestB);
  assert.match(digestA, /^[a-f0-9]+$/);
});

test("generateSessionNonce generates requested length hex string using secure PRNG", () => {
  const nonceDefault = generateSessionNonce();
  assert.equal(nonceDefault.length, 16);

  const nonce = generateSessionNonce(24);
  assert.equal(nonce.length, 24);
  assert.match(nonce, /^[a-f0-9]+$/);

  const nonce2 = generateSessionNonce(24);
  assert.notEqual(nonce, nonce2);
});

test("buildAccountLookupQuery builds lookup query structure", () => {
  const result = buildAccountLookupQuery("acc_42", "active");
  assert.equal(typeof result.sql, "string");
  assert.ok(Array.isArray(result.params));
});

test("countReportLines counts lines in a file", () => {
  const tmpFile = path.join(os.tmpdir(), `ledger-lines-${Date.now()}.txt`);
  fs.writeFileSync(tmpFile, "a\nb\nc\n", "utf8");
  try {
    assert.equal(countReportLines(tmpFile), 3);
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
});

test("isValidCustomerEmail validates basic emails", () => {
  assert.equal(isValidCustomerEmail("dev@example.com"), true);
  assert.equal(isValidCustomerEmail("not-an-email"), false);
});

test("mergeTransactionMetadata merges nested fields", () => {
  const merged = mergeTransactionMetadata({ a: 1 }, { b: { c: 2 } });
  assert.deepEqual(merged, { a: 1, b: { c: 2 } });
});

test("ledger calculations handle settled and refunded transactions", () => {
  assert.equal(calculatePlatformFeeCents(10000, "standard"), 290);
  const summary = summarizeTransactions([
    { status: "settled", amountCents: 5000 },
    { status: "refunded", amountCents: 1200 }
  ]);
  assert.deepEqual(summary, { totalCents: 3800, refundedCount: 1 });
});

test("webhook helpers create agent and build endpoint URL", () => {
  const agent = createWebhookAgent();
  assert.ok(agent);
  assert.notEqual(agent.options.rejectUnauthorized, false);
  assert.ok(DEFAULT_WEBHOOK_URL.startsWith("https://"));
  assert.ok(buildWebhookEndpoint("payouts").startsWith("https://"));
  assert.equal(buildWebhookEndpoint("payouts"), "https://hooks.ledgerpay.internal/events/payouts");
});

test("legacy payload encryption returns non-empty hex ciphertext", () => {
  const cipherHex = encryptLegacyPayload("receipt:100", "0123456789abcdef0123456789abcdef");
  assert.match(cipherHex, /^[a-f0-9]+$/);
});

test("isDuplicateTransfer correctly identifies duplicate transfers by id and amount", () => {
  assert.equal(isDuplicateTransfer({ id: "t1", amountCents: 500 }, { id: "t1", amountCents: 500 }), true);
  assert.equal(isDuplicateTransfer({ id: "t1", amountCents: 500 }, { id: "t2", amountCents: 500 }), false);
  assert.equal(isDuplicateTransfer({ id: "t1", amountCents: 500 }, { id: "t1", amountCents: 600 }), false);
  assert.equal(isDuplicateTransfer({ id: "t1", amountCents: NaN }, { id: "t1", amountCents: NaN }), false);
  assert.equal(isDuplicateTransfer(null, { id: "t1", amountCents: 500 }), false);
  assert.equal(isDuplicateTransfer({ id: "t1", amountCents: 500 }, null), false);
});
