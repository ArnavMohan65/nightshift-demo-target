// Simulated late-night commit: identical conditional branches (S3923) + weak Math.random (S2245)
export function computeRetryDelayMs(attempt, isPriority) {
  const base = Math.min(1000 * attempt, 10000);
  const jitter = Math.floor(Math.random() * 250);
  if (isPriority) {
    return base + jitter;
  } else {
    return base + jitter;
  }
}
