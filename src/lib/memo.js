// Renders the due-diligence memo as Markdown. Every figure links to the
// data behind it — that traceability is the point of the agent.

import { compact, pct } from "./fetch.js";
import { coinPageUrl } from "./coingecko.js";
import { terminalTokenUrl } from "./terminal.js";
import { solscanTokenUrl, solscanAccountUrl } from "./solana.js";

function usd(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "n/a";
  return `$${compact(n)}`;
}

function link(text, url) {
  return url ? `[${text}](${url})` : text;
}

/** Render the memo. `r` is the gathered report object from index.js. */
export function renderMemo(r) {
  const lines = [];
  const name = r.name || r.symbol || r.mint || r.input;
  const { score } = r;

  lines.push(`# Due-Diligence Memo — ${name}`);
  lines.push("");
  lines.push(`**Verdict: ${score.verdict.band} — ${score.total}/100.** ${score.verdict.advice}`);
  lines.push("");
  lines.push(`- Token: ${r.symbol ? `${r.name} (${r.symbol})` : "unknown name"}`);
  lines.push(`- Mint: \`${r.mint || "n/a"}\` — ${link("Solscan", r.mint ? solscanTokenUrl(r.mint) : null)}${r.mint ? ` · ${link("GeckoTerminal", terminalTokenUrl(r.mint))}` : ""}`);
  if (r.coingeckoId) lines.push(`- CoinGecko: ${link(r.coingeckoId, coinPageUrl(r.coingeckoId))}`);
  lines.push(`- Generated: ${r.fetchedAt} (UTC) by Long Tail Sentinel`);
  lines.push("");

  lines.push("## Key figures");
  lines.push("");
  lines.push("| Figure | Value | Source |");
  lines.push("|---|---|---|");
  const cg = r.cg || {};
  const gt = r.gt || {};
  const sol = r.sol || {};
  lines.push(`| Price (USD) | ${cg.priceUsd != null ? `$${cg.priceUsd}` : "n/a"} | ${link("CoinGecko", r.coingeckoId ? coinPageUrl(r.coingeckoId) : null)} |`);
  lines.push(`| Market cap | ${usd(cg.marketCapUsd)} | ${link("CoinGecko", r.coingeckoId ? coinPageUrl(r.coingeckoId) : null)} |`);
  lines.push(`| FDV | ${usd(gt.fdvUsd ?? cg.fdvUsd)} | ${cg.fdvUsd != null ? link("CoinGecko", r.coingeckoId ? coinPageUrl(r.coingeckoId) : null) : link("GeckoTerminal", r.mint ? terminalTokenUrl(r.mint) : null)} |`);
  lines.push(`| DEX liquidity${gt.suspiciousPoolsExcluded > 0 ? " (suspicious pools excluded)" : ""} | ${usd(gt.liquidityUsd)} | ${link("GeckoTerminal", r.mint ? terminalTokenUrl(r.mint) : null)} |`);
  lines.push(`| 24h volume | ${usd(cg.volume24hUsd ?? gt.volume24hUsd)} | ${link("CoinGecko", r.coingeckoId ? coinPageUrl(r.coingeckoId) : null)} |`);
  lines.push(`| 24h change | ${pct(cg.change24hPct ?? gt.change24hPct)} | ${link("CoinGecko", r.coingeckoId ? coinPageUrl(r.coingeckoId) : null)} |`);
  lines.push(`| 7d change | ${pct(cg.change7dPct)} | ${link("CoinGecko", r.coingeckoId ? coinPageUrl(r.coingeckoId) : null)} |`);
  lines.push(`| Total supply | ${sol.supply != null ? compact(sol.supply) : "n/a"} | ${link("Solscan", r.mint ? solscanTokenUrl(r.mint) : null)} |`);
  lines.push(`| Top-10 holder share | ${sol.top10SharePct != null ? `${sol.top10SharePct.toFixed(1)}%` : "n/a"} | ${link("Solscan", r.mint ? solscanTokenUrl(r.mint) : null)} |`);
  lines.push(`| Mint authority | ${sol.mintAuthority === null ? "renounced" : sol.mintAuthority ? "live" : "n/a"} | ${link("Solscan", r.mint ? solscanTokenUrl(r.mint) : null)} |`);
  lines.push(`| Freeze authority | ${sol.freezeAuthority === null ? "none" : sol.freezeAuthority ? "live" : "n/a"} | ${link("Solscan", r.mint ? solscanTokenUrl(r.mint) : null)} |`);
  lines.push(`| Exchanges listing it | ${cg.exchangeCount != null ? cg.exchangeCount : "n/a"} | ${link("CoinGecko", r.coingeckoId ? coinPageUrl(r.coingeckoId) : null)} |`);
  lines.push("");

  if (gt.topPools && gt.topPools.length > 0) {
    lines.push("## Top DEX pools");
    lines.push("");
    for (const p of gt.topPools.slice(0, 3)) {
      lines.push(`- **${p.name}** — liquidity ${usd(p.liquidityUsd)}, 24h volume ${usd(p.volume24hUsd)}, 24h change ${pct(p.change24hPct)} ${p.url ? `— ${link("pool", p.url)}` : ""}`);
    }
    lines.push("");
  }

  lines.push("## Score breakdown");
  lines.push("");
  lines.push("| Signal | Points | Detail |");
  lines.push("|---|---|---|");
  for (const b of score.breakdown) {
    lines.push(`| ${b.signal} | ${b.points >= 0 ? "+" : ""}${b.points} | ${b.detail} |`);
  }
  lines.push(`| **Total** | **${score.total}/100** | **${score.verdict.band}** |`);
  lines.push("");

  if (sol.topHolders && sol.topHolders.length > 0) {
    lines.push("## Largest holders");
    lines.push("");
    for (const h of sol.topHolders.slice(0, 5)) {
      lines.push(`- \`${h.address.slice(0, 8)}…${h.address.slice(-4)}\` — ${h.sharePct.toFixed(2)}% ${link("account", solscanAccountUrl(h.address))}`);
    }
    lines.push("");
  }

  if (r.notes && r.notes.length > 0) {
    lines.push("## Notes & missing data");
    lines.push("");
    for (const n of r.notes) lines.push(`- ${n}`);
    lines.push("");
  }

  lines.push("## Method");
  lines.push("");
  lines.push("Deterministic, rules-based scoring (see `src/lib/score.js` and `DESIGN.md`). No model invents figures: every number above comes from one of the sources below, and anything a source did not return is marked n/a and penalised in the score instead of guessed.");
  lines.push("");
  lines.push("## Sources");
  lines.push("");
  if (r.coingeckoId) lines.push(`- ${link(`CoinGecko — ${r.coingeckoId}`, coinPageUrl(r.coingeckoId))}`);
  if (r.mint) {
    lines.push(`- ${link("GeckoTerminal — token", terminalTokenUrl(r.mint))}`);
    lines.push(`- ${link("Solscan — token", solscanTokenUrl(r.mint))}`);
  }
  lines.push("- Solana JSON-RPC (public mainnet endpoint) — supply, holders, mint account.");
  lines.push("");
  lines.push("_Market data provided by CoinGecko._");
  lines.push("");
  return lines.join("\n");
}
