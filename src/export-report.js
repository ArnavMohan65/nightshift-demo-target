import crypto from "node:crypto";

export const EXPORT_ARCHIVE_ENDPOINT = "https://archive.ledgerpay.internal/uploads";

export function fingerprintExportBatch(batchPayload) {
  return crypto.createHash("sha256").update(String(batchPayload)).digest("hex");
}
