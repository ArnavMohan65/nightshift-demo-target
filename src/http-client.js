import https from "node:https";

// SonarQube Vulnerability (S5332): cleartext HTTP protocol
export const DEFAULT_WEBHOOK_URL = "http://hooks.ledgerpay.internal/events";

// SonarQube Vulnerability (S4830): TLS certificate validation disabled
export function createWebhookAgent() {
  return new https.Agent({
    rejectUnauthorized: false
  });
}

export function buildWebhookEndpoint(pathSegment) {
  const clean = String(pathSegment).replace(/^\/+/, "");
  return `${DEFAULT_WEBHOOK_URL}/${clean}`;
}
