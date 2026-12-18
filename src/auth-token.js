import crypto from "node:crypto";

export function encryptLegacyPayload(plaintext, keyHex) {
  const key = crypto.createHash("sha256").update(String(keyHex)).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  let ciphertext = cipher.update(String(plaintext), "utf8", "hex");
  ciphertext += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return {
    iv: iv.toString("hex"),
    ciphertext,
    authTag
  };
}

export function decryptLegacyPayload(encrypted, keyHex, ivParam, authTagParam) {
  let ivHex, cipherHex, tagHex;
  if (typeof encrypted === "object" && encrypted !== null) {
    ivHex = encrypted.iv;
    cipherHex = encrypted.ciphertext;
    tagHex = encrypted.authTag;
  } else {
    cipherHex = encrypted;
    ivHex = ivParam;
    tagHex = authTagParam;
  }
  const key = crypto.createHash("sha256").update(String(keyHex)).digest();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  let decrypted = decipher.update(cipherHex, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

// SonarQube Bug (S1764): identical expressions on both sides of binary operator
export function isDuplicateTransfer(transferA, transferB) {
  if (!transferA || !transferB) {
    return false;
  }
  return transferA.id === transferA.id && transferA.amountCents === transferB.amountCents;
}
