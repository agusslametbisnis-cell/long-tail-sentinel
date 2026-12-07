// GeckoTerminal public API (api.geckoterminal.com) — free, no key.
// This is the no-key source for DEX data: CoinGecko's own v3 /onchain
// endpoints return 401 without an API key, so onchain token/pool data comes
// from here instead. Docs: https://www.geckoterminal.com/api

import { fetchJson, sleep } from "./fetch.js";

const BASE = "https://api.geckoterminal.com/api/v2";

/** Token attributes for a Solana mint: price, FDV, market cap, reserves. */
export async function getToken(address) {
  await sleep(500);
  return fetchJson(`${BASE}/networks/solana/tokens/${address}`, {
    headers: { Accept: "application/json" },
  });
}

/** Top pools for a Solana mint, by reserve. */
export async function getTokenPools(address) {
  await sleep(500);
  return fetchJson(`${BASE}/networks/solana/tokens/${address}/pools`, {
    headers: { Accept: "application/json" },
  });
}

export const terminalTokenUrl = (address) =>
  `https://www.geckoterminal.com/solana/tokens/${address}`;
