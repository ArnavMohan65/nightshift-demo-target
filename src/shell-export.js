import { closeSync, openSync, readSync } from "node:fs";

// Match wc -l: count newline bytes, including in files that are not UTF-8.
export function countReportLines(filePath) {
  const chunk = Buffer.alloc(64 * 1024);
  const fd = openSync(filePath, "r");
  let lines = 0;
  try {
    let size = readSync(fd, chunk);
    while (size > 0) {
      for (let index = 0; index < size; index++) {
        if (chunk[index] === 10) lines++;
      }
      size = readSync(fd, chunk);
    }
    return lines;
  } finally {
    closeSync(fd);
  }
}
