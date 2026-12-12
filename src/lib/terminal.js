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

/** A pool whose reserve is wildly out of line with its trading volume is
 *  almost certainly dirty data (e.g. the fake "MONERO / SOL" pools Gecko-
 *  Terminal returns for wrapped SOL: ~$1.9B reserve on ~$3M daily volume).
 *  Real pools in our fixtures sit at reserve/volume ratios under ~17x. */
export function isSuspiciousPool(pool) {
  const reserve = Number(pool?.reserve_in_usd);
  if (!Number.isFinite(reserve) || reserve < 1_000_000) return false;
  const volume = Number(pool?.volume_usd?.h24);
  if (!Number.isFinite(volume) || volume <= 0) return reserve >= 10_000_000;
  return reserve > 100 * volume;
}

/** One consistent liquidity definition for memo + score: the sum of
 *  `reserve_in_usd` over the plausible pools GeckoTerminal returned
 *  (a lower bound — the API returns the top pools only). This replaces
 *  mixing the token-level `total_reserve_in_usd` (token-side reserve,
 *  which the listed top pools could sum to more than) with per-pool
 *  reserves, and it keeps suspicious pools out of the figure entirely.
 *  Falls back to the token-level total when no pool list is available. */
export function summarizeLiquidity(gtToken, gtPools) {
  const pools = Array.isArray(gtPools) ? gtPools : [];
  const suspicious = pools.filter(isSuspiciousPool);
  const plausible = pools.filter((p) => !isSuspiciousPool(p));
  const sum = (list) =>
    list.reduce((a, p) => a + (Number.isFinite(Number(p.reserve_in_usd)) ? Number(p.reserve_in_usd) : 0), 0);
  const rawTotalReserveUsd =
    gtToken?.total_reserve_in_usd != null ? Number(gtToken.total_reserve_in_usd) : null;
  return {
    liquidityUsd: pools.length > 0 ? sum(plausible) : rawTotalReserveUsd,
    rawTotalReserveUsd,
    poolCount: pools.length,
    plausiblePoolCount: plausible.length,
    suspiciousPoolCount: suspicious.length,
    suspiciousLiquidityUsd: sum(suspicious),
    plausiblePools: plausible,
  };
}
