# LedgerPay Core

This repository is a demo target for SonarShift. Use synthetic data only.

## Reconcile a settlement batch

With Node.js 22, run the included example from the repository root.

```sh
npm run --silent reconcile < examples/settlements.json
```

The example exits with code 1 by design. The ledger and processor statement both total 6,200 cents. One sale is 100 cents short and another is 100 cents over. The report identifies both events and shows the refund as matched.

Each batch covers one three-letter uppercase currency. Every entry repeats that currency and carries a unique event ID within its source. Give each refund its own ID. Ledger entries use positive integer `amountCents` with `settled` or `refunded` status. Statement entries use signed `netCents`, negative for refunds. Exclude pending payments, fees and currency conversions before reconciling.

| Exit | Meaning |
| --- | --- |
| 0 | Every event matches, including an empty batch |
| 1 | At least one missing event or amount mismatch |
| 2 | Invalid input, duplicate IDs, mixed currencies or unsafe integer arithmetic |

The CLI reads one JSON document from standard input. It writes results to standard output and validation errors to standard error. A missing amount appears as `null`. The difference is the statement total minus the ledger total. The command does not update balances or send payments.

Run `npm test` for the full suite.
