#!/usr/bin/env node
// Long Tail Sentinel — token due-diligence agent for Solana.
//   node src/index.js memo <mint|ticker> [--out dir] [--fixture] [--json]
//   node src/index.js score <mint|ticker> [--fixture]
//   node src/index.js watch <mint|ticker> --interval-min N [--out dir] [--fixture[=name]]
// No API keys required. No trading, no signing, no funds moved.

import "./lib/env.js"; // load .env before anything reads process.env
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolve } from "./lib/resolve.js";
import * as cg from "./lib/coingecko.js";
import * as gt from "./lib/terminal.js";
import * as sol from "./lib/solana.js";
import { computeScore } from "./lib/score.js";
import { renderMemo } from "./lib/memo.js";
import { appendDecisionLog } from "./lib/log.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_DIR = path.join(__dirname, "..", "fixtures");

function parseArgs(argv) {
  const args = { cmd: argv[2], input: argv[3], out: "./out", fixture: null, json: false, intervalMin: 60 };
  for (let i = 4; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") args.json = true;
    else if (a === "--fixture") args.fixture = true;
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--interval-min") args.intervalMin = parseInt(argv[++i], 10) || 60;
    else if (a.startsWith("--fixture=")) args.fixture = a.slice("--fixture=".length);
    else if (a.startsWith("--out=")) args.out = a.slice("--out=".length);
  }
  return args;
}

function usage() {
  console.error(`Long Tail Sentinel — token due-diligence agent
Usage:
  node src/index.js memo <mint|ticker> [--out dir] [--fixture[=name]] [--json]
  node src/index.js score <mint|ticker> [--fixture[=name]]
  node src/index.js watch <mint|ticker> --interval-min N [--out dir] [--fixture[=name]]
No API key needed. See README.md.`);
  process.exit(2);
}

function fixtureName(input) {
  return String(input).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "token";
}

// Bundled fixtures carry their identity, so --fixture runs fully offline
// (no live CoinGecko search just to resolve the ticker).
const FIXTURE_IDENTITIES = {
  ray: { mint: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R", coingeckoId: "raydium", name: "Raydium", symbol: "RAY" },
  sol: { mint: "So11111111111111111111111111111111111111112", coingeckoId: "solana", name: "Solana", symbol: "SOL" },
  bonk: { mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", coingeckoId: "bonk", name: "Bonk", symbol: "BONK" },
};

async function loadFixture(name) {
  try {
    const raw = await readFile(path.join(FIXTURE_DIR, `${name}.json`), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Gather all data for a token. Returns the report object used by
 *  scoring, memo rendering and the decision log. */
async function gather(input, { fixture } = {}) {
  const fetchedAt = new Date().toISOString();
  const notes = [];

  let fx = null;
  let r = null;
  if (fixture) {
    const name = typeof fixture === "string" ? fixture : fixtureName(input);
    fx = await loadFixture(name);
    if (!fx) return { ok: false, error: `fixture "${name}.json" not found in fixtures/ (bundled: ${Object.keys(FIXTURE_IDENTITIES).join(", ")})` };
    notes.push(`Fixture mode: data from fixtures/${name}.json (no live calls).`);
    if (FIXTURE_IDENTITIES[name]) r = { ok: true, notes: [], ...FIXTURE_IDENTITIES[name] };
  }
  if (!r) {
    r = await resolve(input);
    if (!r.ok) return { ok: false, error: r.error, fetchedAt };
    notes.push(...(r.notes || []));
  }

  // --- CoinGecko ---
  let coin = r.coinRecord || null;
  let chart = null;
  let tickers = null;
  if (r.coingeckoId) {
    if (!fx) {
      if (!coin) {
        const c = await cg.getCoin(r.coingeckoId);
        if (c.ok) coin = c.data;
        else notes.push(`CoinGecko coin record unavailable (${c.error || c.status}).`);
      }
      const ch = await cg.getMarketChart(r.coingeckoId, 7);
      if (ch.ok) chart = ch.data;
      else notes.push(`CoinGecko 7d chart unavailable (${ch.error || ch.status}).`);
      const tk = await cg.getTickers(r.coingeckoId);
      if (tk.ok) tickers = tk.data;
      else notes.push(`CoinGecko tickers unavailable (${tk.error || tk.status}).`);
    } else {
      coin = fx.coin ?? null;
      chart = fx.chart ?? null;
      tickers = fx.tickers ?? null;
    }
  } else {
    notes.push("No CoinGecko id — market data skipped.");
  }

  // --- GeckoTerminal (DEX) ---
  let gtToken = null;
  let gtPools = null;
  if (r.mint) {
    if (!fx) {
      const t = await gt.getToken(r.mint);
      if (t.ok) gtToken = t.data?.data?.attributes ?? null;
      else notes.push(`GeckoTerminal token data unavailable (${t.error || t.status}).`);
      const p = await gt.getTokenPools(r.mint);
      if (p.ok && Array.isArray(p.data?.data)) {
        gtPools = p.data.data.map((d) => d.attributes).filter(Boolean);
      } else {
        notes.push(`GeckoTerminal pools unavailable (${p.error || p.status}).`);
      }
    } else {
      gtToken = fx.gtToken ?? null;
      gtPools = fx.gtPools ?? null;
    }
  }

  // --- Solana RPC ---
  let mintAccount = null;
  let supply = null;
  let largest = null;
  let signatures = null;
  if (r.mint) {
    if (!fx) {
      const m = await sol.getMintAccount(r.mint);
      if (m.ok) mintAccount = m.data;
      else notes.push(`Solana mint account unavailable (${m.error}).`);
      const s = await sol.getTokenSupply(r.mint);
      if (s.ok) supply = s.data;
      else notes.push(`Solana token supply unavailable (${s.error}).`);
      const l = await sol.getTokenLargestAccounts(r.mint);
      if (l.ok) largest = l.data?.value ?? null;
      else notes.push(`Solana largest accounts unavailable (${l.error}).`);
      const sg = await sol.getRecentSignatures(r.mint, 5);
      if (sg.ok) signatures = sg.data ?? null;
      else notes.push(`Solana recent signatures unavailable (${sg.error}).`);
    } else {
      mintAccount = fx.mintAccount ?? null;
      supply = fx.supply ?? null;
      largest = fx.largest ?? null;
      signatures = fx.signatures ?? null;
    }
  }

  // --- Normalise figures ---
  const md = coin?.market_data || {};
  const priceUsd = md.current_price?.usd ?? (gtToken?.price_usd ? Number(gtToken.price_usd) : null);
  const marketCapUsd = md.market_cap?.usd ?? null;
  const volume24hUsd = md.total_volume?.usd ?? (gtToken?.volume_usd?.h24 ? Number(gtToken.volume_usd.h24) : null);
  const change24hPct = md.price_change_percentage_24h ?? (gtToken?.price_change_percentage?.h24 ? Number(gtToken.price_change_percentage.h24) : null);
  const change7dPct = md.price_change_percentage_7d ?? calcChartChange(chart);
  // FDV: prefer CoinGecko. GeckoTerminal's FDV for wrapped SOL is derived
  // from the native mint's zero supply and reads ~$0.85B against a ~$37B
  // market cap — impossible, since FDV >= market cap by definition.
  let fdvUsd = md.fully_diluted_valuation?.usd ?? (gtToken?.fdv_usd ? Number(gtToken.fdv_usd) : null);
  if (fdvUsd != null && marketCapUsd != null && fdvUsd < marketCapUsd) {
    notes.push(`Reported FDV ($${Math.round(fdvUsd).toLocaleString("en-US")}) is below market cap — inconsistent source data; market cap used as the FDV floor.`);
    fdvUsd = marketCapUsd;
  }
  const liq = gt.summarizeLiquidity(gtToken, gtPools);
  const liquidityUsd = liq.liquidityUsd;
  if (liq.suspiciousPoolCount > 0) {
    notes.push(`Excluded ${liq.suspiciousPoolCount} suspicious GeckoTerminal pool(s) (reserve >100x 24h volume, ~$${Math.round(liq.suspiciousLiquidityUsd).toLocaleString("en-US")} claimed) from the liquidity figure.`);
  }
  const exchangeCount = Array.isArray(tickers?.tickers)
    ? new Set(tickers.tickers.map((t) => t.market?.name).filter(Boolean)).size
    : null;

  let top10SharePct = null;
  let topHolders = [];
  if (Array.isArray(largest) && largest.length > 0 && supply?.value?.uiAmount) {
    const total = Number(supply.value.uiAmount);
    topHolders = largest.slice(0, 10).map((h) => ({
      address: h.address,
      uiAmount: Number(h.uiAmount),
      sharePct: total > 0 ? (Number(h.uiAmount) / total) * 100 : 0,
    }));
    top10SharePct = topHolders.reduce((a, h) => a + h.sharePct, 0);
  }

  const signals = {
    mintRenounced: mintAccount ? mintAccount.mintAuthority === null : null,
    freezeAbsent: mintAccount ? mintAccount.freezeAuthority === null : null,
    top10SharePct,
    liquidityUsd,
    suspiciousPoolsExcluded: liq.suspiciousPoolCount,
    fdvUsd,
    volume24hUsd,
    marketCapUsd,
    change7dPct,
    exchangeCount,
    missingSources: [],
  };
  // Track which source families failed, for the penalty + notes.
  if (!coin && r.coingeckoId) signals.missingSources.push("CoinGecko coin");
  if (!chart && r.coingeckoId) signals.missingSources.push("CoinGecko chart");
  if (!tickers && r.coingeckoId) signals.missingSources.push("CoinGecko tickers");
  if (!gtToken && r.mint) signals.missingSources.push("GeckoTerminal token");
  if (!gtPools && r.mint) signals.missingSources.push("GeckoTerminal pools");
  if (!mintAccount && r.mint) signals.missingSources.push("Solana mint account");
  // Note: a failed largest-accounts call is NOT listed here — score.js adds
  // the single "holder concentration" item for it, so the same gap is never
  // penalised twice.

  const score = computeScore(signals);

  // Wrapped SOL is the native mint: its mint-account supply reads 0 even
  // though hundreds of millions of SOL exist. Show n/a with a note instead
  // of a misleading 0.
  let displaySupply = supply?.value?.uiAmount != null ? Number(supply.value.uiAmount) : null;
  if (r.mint === "So11111111111111111111111111111111111111112") {
    displaySupply = null;
    notes.push("Wrapped SOL is the native mint — its mint-account supply reads 0; use the chain's total SOL supply, not this field.");
  }

  const report = {
    ok: true,
    input,
    mint: r.mint,
    coingeckoId: r.coingeckoId,
    name: r.name || coin?.name || null,
    symbol: r.symbol || coin?.symbol?.toUpperCase() || null,
    fetchedAt,
    cg: {
      priceUsd,
      marketCapUsd,
      fdvUsd: md.fully_diluted_valuation?.usd ?? null,
      volume24hUsd,
      change24hPct,
      change7dPct,
      exchangeCount,
    },
    gt: {
      fdvUsd,
      liquidityUsd,
      volume24hUsd: gtToken?.volume_usd?.h24 ? Number(gtToken.volume_usd.h24) : null,
      change24hPct: gtToken?.price_change_percentage?.h24 ? Number(gtToken.price_change_percentage.h24) : null,
      suspiciousPoolsExcluded: liq.suspiciousPoolCount,
      topPools: liq.plausiblePools.slice(0, 5).map((p) => ({
        name: p.name,
        liquidityUsd: p.reserve_in_usd ? Number(p.reserve_in_usd) : null,
        volume24hUsd: p.volume_usd?.h24 ? Number(p.volume_usd.h24) : null,
        change24hPct: p.price_change_percentage?.h24 ? Number(p.price_change_percentage.h24) : null,
        url: p.address ? `https://www.geckoterminal.com/solana/pools/${p.address}` : null,
      })),
    },
    sol: {
      supply: displaySupply,
      decimals: supply?.value?.decimals ?? mintAccount?.decimals ?? null,
      mintAuthority: mintAccount ? mintAccount.mintAuthority ?? null : undefined,
      freezeAuthority: mintAccount ? mintAccount.freezeAuthority ?? null : undefined,
      top10SharePct,
      topHolders,
      recentTxCount: Array.isArray(signatures) ? signatures.length : null,
    },
    score,
    notes,
  };

  // Optional: save the raw bundle as a fixture for offline runs/tests.
  if (process.env.SENTINEL_SAVE_FIXTURE && !fx) {
    const name = fixtureName(report.symbol || report.mint || input);
    await mkdir(FIXTURE_DIR, { recursive: true });
    await writeFile(
      path.join(FIXTURE_DIR, `${name}.json`),
      JSON.stringify({ coin, chart, tickers, gtToken, gtPools, mintAccount, supply, largest, signatures }, null, 2),
      "utf8",
    );
    notes.push(`Raw responses saved to fixtures/${name}.json.`);
  }

  return report;
}

function calcChartChange(chart) {
  if (!chart || !Array.isArray(chart.prices) || chart.prices.length < 2) return null;
  const first = chart.prices[0][1];
  const last = chart.prices[chart.prices.length - 1][1];
  if (!first) return null;
  return ((last - first) / first) * 100;
}


async function cmdMemo(args) {
  const report = await gather(args.input, { fixture: args.fixture });
  if (!report.ok) {
    console.error(`Error: ${report.error}`);
    process.exit(1);
  }
  const memo = renderMemo(report);
  const outDir = path.resolve(args.out);
  await mkdir(outDir, { recursive: true });
  const slug = fixtureName(report.symbol || report.mint || args.input);
  const memoFile = path.join(outDir, `${slug}-memo.md`);
  const summaryFile = path.join(outDir, `${slug}-summary.json`);
  await writeFile(memoFile, memo, "utf8");
  await writeFile(summaryFile, JSON.stringify(report, null, 2), "utf8");
  const logFile = await appendDecisionLog(outDir, {
    at: report.fetchedAt,
    input: report.input,
    mint: report.mint,
    coingeckoId: report.coingeckoId,
    score: report.score.total,
    verdict: report.score.verdict.band,
    breakdown: report.score.breakdown,
    figures: { ...report.cg, ...report.gt, supply: report.sol.supply, top10SharePct: report.sol.top10SharePct },
    notes: report.notes,
  });
  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(memo);
    console.log(`\n—\nWrote ${memoFile}\nWrote ${summaryFile}\nAppended ${logFile}`);
  }
}

async function cmdScore(args) {
  const report = await gather(args.input, { fixture: args.fixture });
  if (!report.ok) {
    console.error(`Error: ${report.error}`);
    process.exit(1);
  }
  console.log(JSON.stringify({ score: report.score.total, verdict: report.score.verdict, breakdown: report.score.breakdown }, null, 2));
}

async function cmdWatch(args) {
  const intervalMs = Math.max(1, args.intervalMin) * 60 * 1000;
  const outDir = path.resolve(args.out);
  let prev = null;
  console.log(`Watching ${args.input} every ${args.intervalMin} min. Ctrl+C to stop.`);
  for (;;) {
    const report = await gather(args.input, { fixture: args.fixture });
    if (!report.ok) {
      console.error(`[${new Date().toISOString()}] Error: ${report.error}`);
    } else {
      await mkdir(outDir, { recursive: true });
      const logFile = await appendDecisionLog(outDir, {
        at: report.fetchedAt,
        input: report.input,
        mint: report.mint,
        coingeckoId: report.coingeckoId,
        score: report.score.total,
        verdict: report.score.verdict.band,
        breakdown: report.score.breakdown,
        notes: report.notes,
      });
      const delta = prev === null ? "" : ` (was ${prev})`;
      console.log(`[${report.fetchedAt}] ${report.symbol || report.mint}: ${report.score.total}/100 ${report.score.verdict.band}${delta} — logged to ${logFile}`);
      prev = report.score.total;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.cmd || !args.input) usage();
  if (args.cmd === "memo") await cmdMemo(args);
  else if (args.cmd === "score") await cmdScore(args);
  else if (args.cmd === "watch") await cmdWatch(args);
  else usage();
}

main().catch((err) => {
  console.error(`Fatal: ${err?.stack || err}`);
  process.exit(1);
});
