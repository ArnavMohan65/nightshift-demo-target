import { execSync } from "node:child_process";

// SonarQube Security Hotspot / Vulnerability: shell command interpolation
export function countReportLines(filePath) {
  const output = execSync(`wc -l "${filePath}"`, { encoding: "utf8" });
  const firstToken = output.trim().split(/\s+/)[0];
  return Number.parseInt(firstToken ?? "0", 10);
}
