// Resolve a user input (ticker, CoinGecko id, or Solana mint address)
// to { mint, coingeckoId, name, symbol }.

import { looksLikeMint } from "./fetch.js";
import * as cg from "./coingecko.js";

const WRAPPED_SOL = "So11111111111111111111111111111111111111112";

/** Resolve input to a token identity. Returns { ok, mint, coingeckoId,
 *  name, symbol, notes[] } — ok is false only when nothing resolves. */
export async function resolve(input) {
  const q = String(input || "").trim();
  const notes = [];
  if (!q) return { ok: false, error: "empty input" };

  // Direct mint address.
  if (looksLikeMint(q)) {
    return { ok: true, mint: q, coingeckoId: null, name: null, symbol: null, notes };
  }

  const lower = q.toLowerCase();
  if (lower === "sol" || lower === "solana" || lower === "wrapped sol") {
    return { ok: true, mint: WRAPPED_SOL, coingeckoId: "solana", name: "Solana", symbol: "SOL", notes };
  }

  // Ticker / name -> CoinGecko search, prefer an exact symbol match.
  const s = await cg.searchCoins(q);
  if (!s.ok || !Array.isArray(s.data?.coins) || s.data.coins.length === 0) {
    return { ok: false, error: `no CoinGecko match for "${q}" and not a mint address` };
  }
  const coins = s.data.coins;
  const exact = coins.find((c) => String(c.symbol || "").toLowerCase() === lower)
    || coins.find((c) => String(c.id || "").toLowerCase() === lower)
    || coins[0];
  if (coins[0] !== exact) {
    notes.push(`"${q}" matched ${coins.length} coins; picked ${exact.name} (${exact.symbol}) by exact symbol.`);
  }

  // Fetch the coin record to read its Solana mint address.
  const coin = await cg.getCoin(exact.id);
  let mint = null;
  if (coin.ok) {
    mint = coin.data?.platforms?.solana || null;
  } else {
    notes.push(`CoinGecko coin record for ${exact.id} unavailable (${coin.error || coin.status}); Solana onchain data will be skipped.`);
  }
  if (!mint) {
    notes.push(`${exact.name} (${exact.symbol}) has no Solana contract address on CoinGecko; memo covers market data only.`);
  }
  return {
    ok: true,
    mint,
    coingeckoId: exact.id,
    name: exact.name,
    symbol: exact.symbol,
    notes,
    coinRecord: coin.ok ? coin.data : null,
  };
}
