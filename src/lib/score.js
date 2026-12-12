// Deterministic scoring: pure functions of fetched data. No LLM, no
// randomness — the same inputs always produce the same score, so a judge can
// reproduce the verdict from the decision log.
//
// Signals (see DESIGN.md for the full table):
//   mintRenounced: boolean|null, freezeAbsent: boolean|null,
//   top10SharePct: number|null (share of supply held by top 10 accounts),
//   liquidityUsd, fdvUsd, volume24hUsd, marketCapUsd,
//   change7dPct, exchangeCount, holderCount (when available),
//   missingSources: string[] (each missing source costs 5 points).

export function computeScore(s) {
  const breakdown = [];
  let total = 0;
  const missing = [...(s.missingSources || [])];

  // Mint authority renounced: +20. Present: 0 (not negative — a live mint
  // authority is normal for many legitimate tokens, but renouncing is safer).
  if (s.mintRenounced === true) {
    total += 20;
    breakdown.push({ signal: "Mint authority renounced", points: 20, detail: "No one can mint new supply." });
  } else if (s.mintRenounced === false) {
    breakdown.push({ signal: "Mint authority renounced", points: 0, detail: "Mint authority is still live — new supply can be created." });
  } else {
    missing.push("mint authority");
    breakdown.push({ signal: "Mint authority renounced", points: 0, detail: "Unknown (Solana RPC data unavailable)." });
  }

  // Freeze authority absent: +10.
  if (s.freezeAbsent === true) {
    total += 10;
    breakdown.push({ signal: "No freeze authority", points: 10, detail: "Accounts cannot be frozen by an authority." });
  } else if (s.freezeAbsent === false) {
    breakdown.push({ signal: "No freeze authority", points: 0, detail: "Freeze authority is live — accounts can be frozen." });
  } else {
    missing.push("freeze authority");
    breakdown.push({ signal: "No freeze authority", points: 0, detail: "Unknown (Solana RPC data unavailable)." });
  }

  // Holder concentration (top-10 share): 0 to -25. Thresholds are loose
  // because exchanges legitimately hold large shares on behalf of users.
  if (typeof s.top10SharePct === "number") {
    const share = s.top10SharePct;
    let pts = 0;
    if (share <= 30) pts = 0;
    else if (share <= 50) pts = -5;
    else if (share <= 70) pts = -12;
    else if (share <= 85) pts = -18;
    else pts = -25;
    total += pts;
    breakdown.push({ signal: "Top-10 holder concentration", points: pts, detail: `Top 10 holders own ${share.toFixed(1)}% of supply.` });
  } else {
    missing.push("holder concentration");
    breakdown.push({ signal: "Top-10 holder concentration", points: 0, detail: "Unknown (Solana RPC data unavailable)." });
  }

  // DEX liquidity, absolute USD: 0 to +15. Absolute (not vs FDV), because
  // established tokens hold most liquidity on CEXes — a low DEX/FDV ratio
  // alone does not mean you cannot exit.
  if (typeof s.liquidityUsd === "number") {
    const liq = s.liquidityUsd;
    // Sanity guard: DEX liquidity above the token's whole FDV is dirty
    // data (fake pools, wrapped-native quirks), not exit depth. Cap the
    // figure that earns points at FDV and say so, instead of awarding
    // full points on an impossible number.
    const fdv = typeof s.fdvUsd === "number" && s.fdvUsd > 0 ? s.fdvUsd : null;
    const implausible = fdv !== null && liq > fdv;
    const effective = implausible ? fdv : liq;
    let pts = 0;
    if (effective >= 10_000_000) pts = 15;
    else if (effective >= 2_000_000) pts = 10;
    else if (effective >= 500_000) pts = 5;
    else pts = 0;
    if (implausible) pts = Math.min(pts, 10);
    total += pts;
    const flags = [];
    if (implausible) flags.push(`reported liquidity exceeds FDV — treated as suspect data, points capped`);
    if (s.suspiciousPoolsExcluded > 0) flags.push(`${s.suspiciousPoolsExcluded} suspicious pool(s) excluded`);
    breakdown.push({ signal: "DEX liquidity", points: pts, detail: `DEX liquidity $${fmt(liq)}${fdv !== null ? ` vs FDV $${fmt(fdv)} (${((liq / fdv) * 100).toFixed(1)}%)` : ""}${flags.length ? ` (${flags.join("; ")})` : ""}.` });
  } else {
    missing.push("DEX liquidity");
    breakdown.push({ signal: "DEX liquidity", points: 0, detail: "Unknown (GeckoTerminal data unavailable)." });
  }

  // 24h volume / market cap: 0 to +10.
  if (typeof s.volume24hUsd === "number" && typeof s.marketCapUsd === "number" && s.marketCapUsd > 0) {
    const ratio = s.volume24hUsd / s.marketCapUsd;
    let pts = 0;
    if (ratio >= 0.1) pts = 10;
    else if (ratio >= 0.05) pts = 7;
    else if (ratio >= 0.01) pts = 4;
    else pts = 0;
    total += pts;
    breakdown.push({ signal: "24h volume / market cap", points: pts, detail: `Volume $${fmt(s.volume24hUsd)} vs market cap $${fmt(s.marketCapUsd)} (${(ratio * 100).toFixed(1)}%).` });
  } else {
    missing.push("volume/market cap");
    breakdown.push({ signal: "24h volume / market cap", points: 0, detail: "Unknown (CoinGecko market data unavailable)." });
  }

  // 7-day price trend: -10 to +10.
  if (typeof s.change7dPct === "number") {
    const c = s.change7dPct;
    let pts = 0;
    if (c >= 20) pts = 10;
    else if (c >= 5) pts = 7;
    else if (c >= -5) pts = 3;
    else if (c >= -20) pts = -3;
    else pts = -10;
    total += pts;
    breakdown.push({ signal: "7-day price trend", points: pts, detail: `Price ${c >= 0 ? "+" : ""}${c.toFixed(1)}% over 7 days.` });
  } else {
    missing.push("7-day trend");
    breakdown.push({ signal: "7-day price trend", points: 0, detail: "Unknown (CoinGecko chart unavailable)." });
  }

  // Exchange listings: 0 to +10.
  if (typeof s.exchangeCount === "number") {
    const n = s.exchangeCount;
    let pts = 0;
    if (n >= 10) pts = 10;
    else if (n >= 5) pts = 7;
    else if (n >= 2) pts = 4;
    else pts = 0;
    total += pts;
    breakdown.push({ signal: "Exchange listings", points: pts, detail: `${n} exchanges list the token (CoinGecko tickers).` });
  } else {
    missing.push("exchange listings");
    breakdown.push({ signal: "Exchange listings", points: 0, detail: "Unknown (CoinGecko tickers unavailable)." });
  }

  // Missing-source penalty: -5 each, capped so the score never drops below 0.
  const penalty = Math.min(missing.length * 5, 20);
  if (penalty > 0) {
    total -= penalty;
    breakdown.push({ signal: "Missing data penalty", points: -penalty, detail: `${missing.length} source(s) unavailable: ${missing.join(", ")}.` });
  }

  total = Math.max(0, Math.min(100, total));
  const verdict =
    total >= 70
      ? { band: "LOW RISK", advice: "Proceed with standard checks." }
      : total >= 40
        ? { band: "MEDIUM RISK", advice: "Caution — verify the flagged items before any position." }
        : { band: "HIGH RISK", advice: "Do not proceed without resolving the flagged risks." };

  return { total, breakdown, verdict, missing };
}

function fmt(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return String(Math.round(n));
}
