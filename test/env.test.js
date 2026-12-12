// Tests for the .env loader: the README promises .env overrides work,
// so parsing + no-overwrite + missing-file behaviour are pinned here.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseEnv, loadEnvFile } from "../src/lib/env.js";

test("parseEnv: keys, comments, quotes, export prefix", () => {
  const parsed = parseEnv(
    [
      "# a comment",
      "",
      "COINGECKO_API_KEY=abc123",
      "export SOLANA_RPC_URL=https://example.invalid/rpc",
      'QUOTED="value with spaces"',
      "SINGLE='single quoted'",
      "TRAILING=value # trailing comment",
      "EMPTY=",
      "not a valid line",
    ].join("\n"),
  );
  assert.equal(parsed.COINGECKO_API_KEY, "abc123");
  assert.equal(parsed.SOLANA_RPC_URL, "https://example.invalid/rpc");
  assert.equal(parsed.QUOTED, "value with spaces");
  assert.equal(parsed.SINGLE, "single quoted");
  assert.equal(parsed.TRAILING, "value");
  assert.equal(parsed.EMPTY, "");
});

test("loadEnvFile: sets missing keys, never overwrites existing env", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "sentinel-env-"));
  const file = path.join(dir, ".env");
  writeFileSync(file, "COINGECKO_API_KEY=from-file\nSOLANA_RPC_URL=https://example.invalid\n");
  const env = { COINGECKO_API_KEY: "from-shell" };
  const loaded = loadEnvFile(file, env);
  assert.equal(env.COINGECKO_API_KEY, "from-shell");
  assert.equal(env.SOLANA_RPC_URL, "https://example.invalid");
  assert.deepEqual(loaded, ["SOLANA_RPC_URL"]);
});

test("loadEnvFile: missing file is a no-op, not an error", () => {
  const env = {};
  assert.deepEqual(loadEnvFile("/nonexistent/path/.env", env), []);
  assert.deepEqual(env, {});
});
