// SonarQube Vulnerability: polynomial / catastrophic backtracking regex (S5852)
const EMAIL_REGEX = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;

export function isValidCustomerEmail(email) {
  if (typeof email !== "string") {
    return false;
  }
  return EMAIL_REGEX.test(email.trim());
}

// SonarQube Bug / Prototype pollution risk in unsafe deep merge
export function mergeTransactionMetadata(target, source) {
  const output = { ...target };
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      output[key] = mergeTransactionMetadata(output[key] || {}, source[key]);
    } else {
      output[key] = source[key];
    }
  }
  return output;
}
