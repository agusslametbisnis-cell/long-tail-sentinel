// Decision log: one JSON object per line, appended to decisions.jsonl.
// This is the audit trail — inputs, sources used, score breakdown, verdict.

import { mkdir, appendFile } from "node:fs/promises";
import path from "node:path";

export async function appendDecisionLog(outDir, record) {
  await mkdir(outDir, { recursive: true });
  const file = path.join(outDir, "decisions.jsonl");
  await appendFile(file, JSON.stringify(record) + "\n", "utf8");
  return file;
}
