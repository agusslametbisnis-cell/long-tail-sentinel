// Minimal .env loader (zero dependency).
//
// The README tells users to copy .env.example to .env to set
// COINGECKO_API_KEY / SOLANA_RPC_URL, so the CLI must actually read that
// file — process.env alone never sees it. Importing this module loads
// <project-root>/.env (and ./.env when run from elsewhere) before any
// other module reads process.env. Variables already set in the real
// environment always win; a missing .env is fine.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Parse .env text into { KEY: value }. Supports comments, blank lines,
 *  an optional `export ` prefix, and single/double quoted values. */
export function parseEnv(text) {
  const out = {};
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1);
    } else {
      // Unquoted: strip a trailing " # comment".
      value = value.replace(/\s+#.*$/, "").trim();
    }
    out[m[1]] = value;
  }
  return out;
}

/** Load one .env file into `env` without overwriting existing keys.
 *  Returns the list of keys actually set ([] when the file is absent). */
export function loadEnvFile(filePath, env = process.env) {
  let text;
  try {
    text = readFileSync(filePath, "utf8");
  } catch {
    return [];
  }
  const loaded = [];
  for (const [key, value] of Object.entries(parseEnv(text))) {
    if (env[key] === undefined) {
      env[key] = value;
      loaded.push(key);
    }
  }
  return loaded;
}

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// Project-root .env first (the documented location), then cwd .env for
// runs launched from another directory. Existing env vars win either way.
loadEnvFile(path.join(projectRoot, ".env"));
if (path.resolve(process.cwd()) !== path.resolve(projectRoot)) {
  loadEnvFile(path.join(process.cwd(), ".env"));
}
