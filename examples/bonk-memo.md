# Due-Diligence Memo — Bonk

**Verdict: MEDIUM RISK — 47/100.** Caution — verify the flagged items before any position.

- Token: Bonk (BONK)
- Mint: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263` — [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) · [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263)
- CoinGecko: [bonk](https://www.coingecko.com/en/coins/bonk)
- Generated: 2026-12-12T01:08:52.565Z (UTC) by Long Tail Sentinel

## Key figures

| Figure | Value | Source |
|---|---|---|
| Price (USD) | $0.00000195 | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| Market cap | $171.70M | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| FDV | $171.70M | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| DEX liquidity | $744.34K | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| 24h volume | $24.54M | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| 24h change | +10.48% | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| 7d change | -6.69% | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |
| Total supply | 87.99T | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Top-10 holder share | n/a | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Mint authority | renounced | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Freeze authority | none | [Solscan](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263) |
| Exchanges listing it | 71 | [CoinGecko](https://www.coingecko.com/en/coins/bonk) |

## Top DEX pools

- **Bonk / SOL** — liquidity $191.29K, 24h volume $240.95K, 24h change +11.03% — [pool](https://www.geckoterminal.com/solana/pools/5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9)
- **Bonk / USDC** — liquidity $188.99K, 24h volume $201.87K, 24h change +11.34% — [pool](https://www.geckoterminal.com/solana/pools/31p1hptjhFo6ZD8oBqkfutNXQKGGPyi7YcEAfsyKW777)
- **Bonk / USDC** — liquidity $62.05K, 24h volume $196.79K, 24h change +9.25% — [pool](https://www.geckoterminal.com/solana/pools/5Dp922oSaj9rdLHTxZzq1B7QV7KmwY7U7K1JNCRhc45J)

## Score breakdown

| Signal | Points | Detail |
|---|---|---|
| Mint authority renounced | +20 | No one can mint new supply. |
| No freeze authority | +10 | Accounts cannot be frozen by an authority. |
| Top-10 holder concentration | +0 | Unknown (Solana RPC data unavailable). |
| DEX liquidity | +5 | DEX liquidity $744.34K vs FDV $171.70M (0.4%). |
| 24h volume / market cap | +10 | Volume $24.54M vs market cap $171.70M (14.3%). |
| 7-day price trend | -3 | Price -6.7% over 7 days. |
| Exchange listings | +10 | 71 exchanges list the token (CoinGecko tickers). |
| Missing data penalty | -5 | 1 source(s) unavailable: holder concentration. |
| **Total** | **47/100** | **MEDIUM RISK** |

## Notes & missing data

- Fixture mode: data from fixtures/bonk.json (no live calls).

## Method

Deterministic, rules-based scoring (see `src/lib/score.js` and `DESIGN.md`). No model invents figures: every number above comes from one of the sources below, and anything a source did not return is marked n/a and penalised in the score instead of guessed.

## Sources

- [CoinGecko — bonk](https://www.coingecko.com/en/coins/bonk)
- [GeckoTerminal — token](https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263)
- [Solscan — token](https://solscan.io/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263)
- Solana JSON-RPC (public mainnet endpoint) — supply, holders, mint account.

_Market data provided by CoinGecko._
