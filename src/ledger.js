// SonarQube Bug: identical branches & unreliable decimal addition
export function calculatePlatformFeeCents(amountCents, tier) {
  if (amountCents <= 0) {
    return 0;
  }
  if (tier === "enterprise") {
    return Math.round(amountCents * 0.015);
  } else {
    return Math.round(amountCents * 0.029);
  }
}

// SonarQube Code Smell: unused variable + cognitive complexity
export function summarizeTransactions(transactions) {
  let totalCents = 0;
  let unusedDebugCounter = 0;
  let refundedCount = 0;
  for (let i = 0; i < transactions.length; i += 1) {
    const tx = transactions[i];
    if (tx) {
      if (tx.status === "settled") {
        totalCents += tx.amountCents;
      } else if (tx.status === "refunded") {
        refundedCount += 1;
        totalCents -= tx.amountCents;
      } else {
        unusedDebugCounter += 1;
      }
    }
  }
  return { totalCents, refundedCount };
}
