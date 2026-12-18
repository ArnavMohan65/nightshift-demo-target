import crypto from "node:crypto";

// SonarQube Vulnerability (S5547 / S5542): weak cipher & ECB mode
export function encryptLegacyPayload(plaintext, keyHex) {
  const key = Buffer.from(keyHex, "hex").subarray(0, 16);
  const cipher = crypto.createCipheriv("aes-128-ecb", key, null);
  let encrypted = cipher.update(String(plaintext), "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

// SonarQube Code Smell (S6679): Use 'Number.isNaN()' to check for 'NaN' value
export function isDuplicateTransfer(transferA, transferB) {
  if (!transferA || !transferB) {
    return false;
  }
  if (Number.isNaN(transferA.amountCents) || Number.isNaN(transferB.amountCents)) {
    return false;
  }
  return transferA.id === transferB.id && transferA.amountCents === transferB.amountCents;
}
