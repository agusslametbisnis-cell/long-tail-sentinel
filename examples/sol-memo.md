# Due-Diligence Memo — Solana

**Verdict: MEDIUM RISK — 57/100.** Caution — verify the flagged items before any position.

- Token: Solana (SOL)
- Mint: `So11111111111111111111111111111111111111112` — [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) · [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/So11111111111111111111111111111111111111112)
- CoinGecko: [solana](https://www.coingecko.com/en/coins/solana)
- Generated: 2026-12-07T07:37:15.748Z (UTC) by Long Tail Sentinel

## Key figures

| Figure | Value | Source |
|---|---|---|
| Price (USD) | $61.98 | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| Market cap | $36.80B | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| FDV | $846.38M | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/So11111111111111111111111111111111111111112) |
| DEX liquidity | $16.06B | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/So11111111111111111111111111111111111111112) |
| 24h volume | $4.23B | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| 24h change | +5.34% | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| 7d change | -13.90% | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| Total supply | n/a | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Top-10 holder share | n/a | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Mint authority | renounced | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Freeze authority | none | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Exchanges listing it | 65 | [CoinGecko](https://www.coingecko.com/en/coins/solana) |

## Top DEX pools

- **MONERO / SOL** — liquidity $1.91B, 24h volume $3.68M, 24h change -0.77% — [pool](https://www.geckoterminal.com/solana/pools/3Hs75kjRUiULNiVnMp1VhSQA9ff48uye6sTMgnRVhLEM)
- **MONERO / SOL** — liquidity $1.97B, 24h volume $2.95M, 24h change +1.88% — [pool](https://www.geckoterminal.com/solana/pools/9yHGU79kpoPjjtWhrbdtNNyyDj2nzBQYsVezh4q4G1Si)
- **Blip / SOL** — liquidity $1.30B, 24h volume $3.26M, 24h change -0.71% — [pool](https://www.geckoterminal.com/solana/pools/E9rK6DD3houNhRzZVxLXPURnxGtpVfu9Pmhib9ikKmHK)

## Score breakdown

| Signal | Points | Detail |
|---|---|---|
| Mint authority renounced | +20 | No one can mint new supply. |
| No freeze authority | +10 | Accounts cannot be frozen by an authority. |
| Top-10 holder concentration | +0 | Unknown (Solana RPC data unavailable). |
| DEX liquidity | +15 | Total DEX liquidity $16.06B vs FDV $846.38M (1897.1%). |
| 24h volume / market cap | +10 | Volume $4.23B vs market cap $36.80B (11.5%). |
| 7-day price trend | -3 | Price -13.9% over 7 days. |
| Exchange listings | +10 | 65 exchanges list the token (CoinGecko tickers). |
| Missing data penalty | -5 | 1 source(s) unavailable: holder concentration. |
| **Total** | **57/100** | **MEDIUM RISK** |

## Notes & missing data

- Solana largest accounts unavailable ("message: API key is not allowed to access blockchain, json-rpc code: -32052, rest code: 403").
- Wrapped SOL is the native mint — its mint-account supply reads 0; use the chain's total SOL supply, not this field.

## Method

Deterministic, rules-based scoring (see `src/lib/score.js` and `DESIGN.md`). No model invents figures: every number above comes from one of the sources below, and anything a source did not return is marked n/a and penalised in the score instead of guessed.

## Sources

- [CoinGecko — solana](https://www.coingecko.com/en/coins/solana)
- [GeckoTerminal — token](https://www.geckoterminal.com/solana/tokens/So11111111111111111111111111111111111111112)
- [Solscan — token](https://solscan.io/token/So11111111111111111111111111111111111111112)
- Solana JSON-RPC (public mainnet endpoint) — supply, holders, mint account.

_Market data provided by CoinGecko._
