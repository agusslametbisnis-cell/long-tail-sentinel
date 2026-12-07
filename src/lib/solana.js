// Solana JSON-RPC (public mainnet endpoints, no key).
// The public endpoint rate-limits some methods (notably
// getTokenLargestAccounts), so calls fail over across several public
// endpoints with retries. Override the list with SOLANA_RPC_URL in .env
// (a single URL) to use your own RPC provider.

import { sleep } from "./fetch.js";

const FALLBACK_ENDPOINTS = [
  "https://api.mainnet-beta.solana.com",
  "https://solana-rpc.publicnode.com",
  "https://rpc.ankr.com/solana",
];

const RPC_URLS = [
  ...new Set(
    [process.env.SOLANA_RPC_URL, ...FALLBACK_ENDPOINTS].filter(Boolean),
  ),
];

async function rpcCall(method, params) {
  let lastError = null;
  for (const url of RPC_URLS) {
    for (let attempt = 0; attempt <= 1; attempt++) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 20000);
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        const body = await res.json();
        if (body.error) {
          lastError = body.error.message || JSON.stringify(body.error);
          // 429: retry once, then fail over to the next endpoint.
          if (res.status === 429 || body.error.code === 429) {
            await sleep([1000, 3000][attempt] ?? 3000);
            continue;
          }
          return { ok: false, error: lastError };
        }
        return { ok: true, data: body.result };
      } catch (err) {
        lastError = err.name === "AbortError" ? "timeout" : String(err.message || err);
        if (attempt < 1) await sleep(1000);
      }
    }
    // Endpoint exhausted — fail over to the next one.
    await sleep(300);
  }
  return { ok: false, error: lastError || "rpc failed on all endpoints" };
}

/** Total supply + decimals for a mint. */
export async function getTokenSupply(mint) {
  return rpcCall("getTokenSupply", [mint]);
}

/** Largest token accounts (holder concentration). */
export async function getTokenLargestAccounts(mint) {
  return rpcCall("getTokenLargestAccounts", [mint, { commitment: "finalized" }]);
}

/** Parsed mint account: supply, decimals, mintAuthority, freezeAuthority. */
export async function getMintAccount(mint) {
  const r = await rpcCall("getAccountInfo", [mint, { encoding: "jsonParsed", commitment: "finalized" }]);
  if (!r.ok) return r;
  const parsed = r.data?.value?.data?.parsed?.info;
  if (!parsed) return { ok: false, error: "mint account not parsed" };
  return { ok: true, data: parsed };
}

/** Recent signatures for the mint address (activity signal). */
export async function getRecentSignatures(mint, limit = 10) {
  return rpcCall("getSignaturesForAddress", [mint, { limit }]);
}

export const solscanTokenUrl = (mint) => `https://solscan.io/token/${mint}`;
export const solscanAccountUrl = (address) => `https://solscan.io/account/${address}`;
