// Tests for the deterministic parts: scoring and memo rendering.
// Run: npm test   (node --test test/)
// Live API calls are NOT tested here — see examples/ for real runs.

import test from "node:test";
import assert from "node:assert/strict";
import { computeScore } from "../src/lib/score.js";
import { renderMemo } from "../src/lib/memo.js";

test("score: perfect token scores 100 minus nothing", () => {
  const s = computeScore({
    mintRenounced: true,
    freezeAbsent: true,
    top10SharePct: 10,
    liquidityUsd: 12_000_000,
    fdvUsd: 20_000_000,
    volume24hUsd: 5_000_000,
    marketCapUsd: 20_000_000,
    change7dPct: 25,
    exchangeCount: 12,
    missingSources: [],
  });
  assert.equal(s.total, 20 + 10 + 0 + 15 + 10 + 10 + 10);
  assert.equal(s.verdict.band, "LOW RISK");
});

test("score: concentrated holders + thin liquidity drags the score down", () => {
  const s = computeScore({
    mintRenounced: false,
    freezeAbsent: false,
    top10SharePct: 85,
    liquidityUsd: 10_000,
    fdvUsd: 10_000_000,
    volume24hUsd: 1_000,
    marketCapUsd: 10_000_000,
    change7dPct: -30,
    exchangeCount: 0,
    missingSources: [],
  });
  // 0 + 0 -25 + 0 + 0 -10 + 0 = -25 -> clamped to 0
  assert.equal(s.total, 0);
  assert.equal(s.verdict.band, "HIGH RISK");
});

test("score: missing sources are penalised and reported, never guessed", () => {
  const s = computeScore({
    mintRenounced: null,
    freezeAbsent: null,
    top10SharePct: null,
    liquidityUsd: null,
    fdvUsd: null,
    volume24hUsd: null,
    marketCapUsd: null,
    change7dPct: null,
    exchangeCount: null,
    missingSources: ["CoinGecko coin", "GeckoTerminal token", "Solana mint account"],
  });
  assert.ok(s.total < 100);
  assert.ok(s.missing.includes("CoinGecko coin"));
  assert.ok(s.breakdown.some((b) => b.signal === "Missing data penalty"));
});

test("score is deterministic", () => {
  const sig = {
    mintRenounced: true, freezeAbsent: true, top10SharePct: 33,
    liquidityUsd: 800_000, fdvUsd: 40_000_000, volume24hUsd: 2_000_000,
    marketCapUsd: 30_000_000, change7dPct: -8, exchangeCount: 6, missingSources: [],
  };
  assert.deepEqual(computeScore(sig), computeScore(sig));
});

test("memo links every figure to a source", () => {
  const memo = renderMemo({
    input: "RAY",
    mint: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R",
    coingeckoId: "raydium",
    name: "Raydium",
    symbol: "RAY",
    fetchedAt: "2026-12-07T07:30:00.000Z",
    cg: { priceUsd: 1.23, marketCapUsd: 400_000_000, volume24hUsd: 50_000_000, change24hPct: 2.5, change7dPct: 8.1, exchangeCount: 15 },
    gt: { fdvUsd: 500_000_000, liquidityUsd: 20_000_000, topPools: [] },
    sol: { supply: 555_000_000, mintAuthority: null, freezeAuthority: null, top10SharePct: 35, topHolders: [] },
    score: computeScore({
      mintRenounced: true, freezeAbsent: true, top10SharePct: 35,
      liquidityUsd: 20_000_000, fdvUsd: 500_000_000, volume24hUsd: 50_000_000,
      marketCapUsd: 400_000_000, change7dPct: 8.1, exchangeCount: 15, missingSources: [],
    }),
    notes: [],
  });
  assert.match(memo, /coingecko\.com\/en\/coins\/raydium/);
  assert.match(memo, /geckoterminal\.com\/solana\/tokens\/4k3D/);
  assert.match(memo, /solscan\.io\/token\/4k3D/);
  assert.match(memo, /Market data provided by CoinGecko/);
  assert.match(memo, /Verdict:/);
});

import { summarizeLiquidity, isSuspiciousPool } from "../src/lib/terminal.js";

test("liquidity guard: liquidity above FDV is capped and flagged, not full points", () => {
  const s = computeScore({
    mintRenounced: true, freezeAbsent: true, top10SharePct: 10,
    liquidityUsd: 16_000_000_000, fdvUsd: 846_000_000,
    volume24hUsd: 5_000_000, marketCapUsd: 20_000_000,
    change7dPct: 25, exchangeCount: 12, missingSources: [],
  });
  const liq = s.breakdown.find((b) => b.signal === "DEX liquidity");
  assert.ok(liq.points <= 10);
  assert.match(liq.detail, /suspect data/);
});

test("summarizeLiquidity: fake pools excluded, one consistent pool-sum figure", () => {
  const pools = [
    { name: "MONERO / SOL", reserve_in_usd: "1911081194", volume_usd: { h24: "3681929" } },
    { name: "SOL / USDC", reserve_in_usd: "14630458", volume_usd: { h24: "67990960" } },
    { name: "RAY / USDC", reserve_in_usd: "5432808", volume_usd: { h24: "1388699" } },
  ];
  assert.equal(isSuspiciousPool(pools[0]), true);
  assert.equal(isSuspiciousPool(pools[1]), false);
  const out = summarizeLiquidity({ total_reserve_in_usd: "16056191913" }, pools);
  assert.equal(out.suspiciousPoolCount, 1);
  assert.equal(out.liquidityUsd, 14630458 + 5432808);
  // No pool list -> fall back to the token-level total.
  assert.equal(summarizeLiquidity({ total_reserve_in_usd: "123" }, null).liquidityUsd, 123);
});
