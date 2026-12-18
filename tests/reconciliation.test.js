import assert from "node:assert/strict";
import test from "node:test";
import { summarizeTransactions } from "../src/ledger.js";
import { reconcileSettlements } from "../src/reconciliation.js";
import example from "../examples/settlements.json" with { type: "json" };

test("offsetting errors still require review even when statement totals balance", () => {
  const result = reconcileSettlements(example);
  assert.equal(result.balanced, false);
  assert.equal(result.matchedCount, 1);
  assert.equal(result.ledgerCents, summarizeTransactions(example.ledger).totalCents);
  assert.equal(result.differenceCents, 0);
  assert.deepEqual(result.discrepancies, [
    { id: "sale-01", reason: "amount_mismatch", ledgerCents: 5000, statementCents: 4900 },
    { id: "sale-02", reason: "amount_mismatch", ledgerCents: 2400, statementCents: 2500 }
  ]);
});

test("reconciles a reordered batch with a signed refund without modifying its inputs", () => {
  const batch = structuredClone(example);
  batch.statement[1].netCents = 5000;
  batch.statement[2].netCents = 2400;
  const before = structuredClone(batch);
  assert.deepEqual(reconcileSettlements(batch), {
    currency: "USD", balanced: true, matchedCount: 3, refundedCount: 1,
    ledgerCents: 6200, statementCents: 6200, differenceCents: 0, discrepancies: []
  });
  assert.deepEqual(batch, before);
});

test("distinguishes missing records from an explicit zero amount", () => {
  const result = reconcileSettlements({ currency: "USD", ledger: [example.ledger[0]],
    statement: [{ currency: "USD", id: "__proto__", netCents: 0 }] });
  assert.equal(result.differenceCents, -5000);
  assert.deepEqual(result.discrepancies, [
    { id: "sale-01", reason: "missing_from_statement", ledgerCents: 5000, statementCents: null },
    { id: "__proto__", reason: "missing_from_ledger", ledgerCents: null, statementCents: 0 }
  ]);
});

test("rejects duplicate IDs and mixed currencies on either side", () => {
  for (const key of ["ledger", "statement"]) {
    const rows = example[key];
    assert.throws(() => reconcileSettlements({ ...example, [key]: [...rows, rows[0]] }), /Duplicate/);
    for (const change of [{ id: " " }, { currency: "EUR" }]) {
      assert.throws(() => reconcileSettlements({ ...example, [key]: [{ ...rows[0], ...change }] }), TypeError);
    }
  }
});

test("invalid accounting inputs and unsafe arithmetic fail closed", () => {
  for (const change of [{ status: "pending" }, { amountCents: 0 }, { amountCents: -1 }, { amountCents: 1.25 }]) {
    assert.throws(() => reconcileSettlements({ ...example, ledger: [{ ...example.ledger[0], ...change }] }));
  }
  const max = Number.MAX_SAFE_INTEGER;
  const big = { ...example.ledger[0], amountCents: max };
  assert.throws(() => reconcileSettlements({ ...example, ledger: [big, example.ledger[1]] }), RangeError);
  assert.throws(() => reconcileSettlements({ ...example, ledger: [big], statement: [example.statement[0]] }), RangeError);
  assert.throws(() => reconcileSettlements({ ...example, currency: "usd" }), TypeError);
  assert.throws(() => reconcileSettlements({ ...example, statement: null }), TypeError);
});
