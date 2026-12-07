# Due-Diligence Memo — Bonk

**Verdict: MEDIUM RISK — 47/100.** Caution — verify the flagged items before any position.

- Token: Bonk (BONK)
- Mint: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263` — [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) · [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263)
- CoinGecko: [bonk](https://www.coingecko.com/en/coins/bonk)
- Generated: 2026-12-07T07:36:28.688Z (UTC) by Long Tail Sentinel

## Key figures

| Figure | Value | Source |
|---|---|---|
| Price (USD) | $0.00000196 | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| Market cap | $172.33M | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| FDV | $172.12M | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| DEX liquidity | $1.31M | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| 24h volume | $24.64M | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| 24h change | +10.95% | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| 7d change | -6.32% | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| Total supply | 87.99T | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Top-10 holder share | n/a | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Mint authority | renounced | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Freeze authority | none | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Exchanges listing it | 71 | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |

## Top DEX pools

- **Bonk / SOL** — liquidity $191.29K, 24h volume $241.87K, 24h change +10.97% — [pool](https://www.geckoterminal.com/solana/pools/5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9)
- **Bonk / USDC** — liquidity $188.99K, 24h volume $201.87K, 24h change +11.34% — [pool](https://www.geckoterminal.com/solana/pools/31p1hptjhFo6ZD8oBqkfutNXQKGGPyi7YcEAfsyKW777)
- **Bonk / USDC** — liquidity $62.16K, 24h volume $197.59K, 24h change +11.03% — [pool](https://www.geckoterminal.com/solana/pools/5Dp922oSaj9rdLHTxZzq1B7QV7KmwY7U7K1JNCRhc45J)

## Score breakdown

| Signal | Points | Detail |
|---|---|---|
| Mint authority renounced | +20 | No one can mint new supply. |
| No freeze authority | +10 | Accounts cannot be frozen by an authority. |
| Top-10 holder concentration | +0 | Unknown (Solana RPC data unavailable). |
| DEX liquidity | +5 | Total DEX liquidity $1.31M vs FDV $172.12M (0.8%). |
| 24h volume / market cap | +10 | Volume $24.64M vs market cap $172.33M (14.3%). |
| 7-day price trend | -3 | Price -6.3% over 7 days. |
| Exchange listings | +10 | 71 exchanges list the token (CoinGecko tickers). |
| Missing data penalty | -5 | 1 source(s) unavailable: holder concentration. |
| **Total** | **47/100** | **MEDIUM RISK** |

## Notes & missing data

- Solana largest accounts unavailable (Request blocked).

## Method

Deterministic, rules-based scoring (see `src/lib/score.js` and `DESIGN.md`). No model invents figures: every number above comes from one of the sources below, and anything a source did not return is marked n/a and penalised in the score instead of guessed.

## Sources

- [CoinGecko — bonk](https://www.coingecko.com/en/coins/bonk)
- [GeckoTerminal — token](https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263)
- [Solscan — token](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263)
- Solana JSON-RPC (public mainnet endpoint) — supply, holders, mint account.

_Market data provided by CoinGecko._
