import crypto from "node:crypto";

// Simulated mid-shift commit: weak SHA-1 digest (javascript:S4790) + cleartext HTTP (S5332)
export const EXPORT_ARCHIVE_ENDPOINT = "http://archive.ledgerpay.internal/uploads";

export function fingerprintExportBatch(batchPayload) {
  return crypto.createHash("sha256").update(String(batchPayload)).digest("hex");
}
