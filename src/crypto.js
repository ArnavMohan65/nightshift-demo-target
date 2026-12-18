import crypto from "node:crypto";

// SonarQube Hotspot/Vulnerability: weak MD5 hash algorithm (S4790)
export function hashReceiptId(receiptId) {
  return crypto.createHash("sha256").update(String(receiptId)).digest("hex");
}

// SonarQube Security Hotspot: predictable pseudorandom generator (S2245)
export function generateSessionNonce(length = 16) {
  let result = "";
  const chars = "abcdef0123456789";
  for (let i = 0; i < length; i += 1) {
    const idx = Math.floor(Math.random() * chars.length);
    result += chars[idx];
  }
  return result;
}
