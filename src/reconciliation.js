function checkedCents(value) {
  if (!Number.isSafeInteger(value)) throw new RangeError("Expected safe integer cents");
  return value;
}

function ledgerAmount(entry) {
  const amount = checkedCents(entry.amountCents);
  if (amount <= 0) throw new RangeError("Ledger amounts must be positive");
  if (entry.status === "settled") return amount;
  if (entry.status === "refunded") return -amount;
  throw new TypeError("Expected a settled or refunded ledger entry");
}

function indexEntries(entries, source, currency, amountOf) {
  if (!Array.isArray(entries)) throw new TypeError(`Expected an array for ${source}`);
  const amounts = new Map();
  let total = 0;
  let debits = 0;
  for (const [index, entry] of entries.entries()) {
    const id = entry?.id;
    if (typeof id !== "string" || !id || id !== id.trim()) {
      throw new TypeError(`Invalid event ID in ${source} row ${index + 1}`);
    }
    if (amounts.has(id)) throw new TypeError(`Duplicate event in ${source} row ${index + 1}`);
    if (entry.currency !== currency) throw new TypeError(`Currency mismatch in ${source} row ${index + 1}`);
    const amount = amountOf(entry);
    if (amount < 0) debits++;
    total = checkedCents(total + amount);
    amounts.set(id, amount);
  }
  return { amounts, total, debits };
}

// Each settlement and refund has its own event ID on both sides of the batch.
export function reconcileSettlements({ currency, ledger, statement }) {
  if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
    throw new TypeError("Expected a three-letter uppercase currency code");
  }
  const expected = indexEntries(ledger, "ledger", currency, ledgerAmount);
  const actual = indexEntries(statement, "statement", currency, row => checkedCents(row.netCents));
  const ids = new Set([...expected.amounts.keys(), ...actual.amounts.keys()]);
  const discrepancies = [];
  for (const id of ids) {
    const ledgerCents = expected.amounts.get(id) ?? null;
    const statementCents = actual.amounts.get(id) ?? null;
    if (ledgerCents === statementCents) continue;
    let reason = "amount_mismatch";
    if (ledgerCents === null) reason = "missing_from_ledger";
    if (statementCents === null) reason = "missing_from_statement";
    discrepancies.push({ id, reason, ledgerCents, statementCents });
  }
  return {
    currency,
    balanced: discrepancies.length === 0,
    matchedCount: ids.size - discrepancies.length,
    refundedCount: expected.debits,
    ledgerCents: expected.total,
    statementCents: actual.total,
    differenceCents: checkedCents(actual.total - expected.total),
    discrepancies
  };
}
