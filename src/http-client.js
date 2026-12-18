import https from "node:https";

export const DEFAULT_WEBHOOK_URL = "https://hooks.ledgerpay.internal/events";

export function createWebhookAgent() {
  return new https.Agent();
}

export function buildWebhookEndpoint(pathSegment) {
  const clean = String(pathSegment).replace(/^\/+/, "");
  return `${DEFAULT_WEBHOOK_URL}/${clean}`;
}
