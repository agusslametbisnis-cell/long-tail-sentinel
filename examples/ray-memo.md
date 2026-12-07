# Due-Diligence Memo — Raydium

**Verdict: MEDIUM RISK — 52/100.** Caution — verify the flagged items before any position.

- Token: Raydium (RAY)
- Mint: `4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R` — [Solscan](https://solscan.io/token/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R) · [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R)
- CoinGecko: [raydium](https://www.coingecko.com/en/coins/raydium)
- Generated: 2026-12-07T07:35:54.244Z (UTC) by Long Tail Sentinel

## Key figures

| Figure | Value | Source |
|---|---|---|
| Price (USD) | $1.24 | [CoinGecko](https://www.coingecko.com/en/coins/raydium) |
| Market cap | $335.65M | [CoinGecko](https://www.coingecko.com/en/coins/raydium) |
| FDV | $690.51M | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R) |
| DEX liquidity | $6.93M | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R) |
| 24h volume | $44.56M | [CoinGecko](https://www.coingecko.com/en/coins/raydium) |
| 24h change | +12.74% | [CoinGecko](https://www.coingecko.com/en/coins/raydium) |
| 7d change | -5.87% | [CoinGecko](https://www.coingecko.com/en/coins/raydium) |
| Total supply | 555.00M | [Solscan](https://solscan.io/token/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R) |
| Top-10 holder share | n/a | [Solscan](https://solscan.io/token/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R) |
| Mint authority | renounced | [Solscan](https://solscan.io/token/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R) |
| Freeze authority | none | [Solscan](https://solscan.io/token/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R) |
| Exchanges listing it | 61 | [CoinGecko](https://www.coingecko.com/en/coins/raydium) |

## Top DEX pools

- **RAY / USDC** — liquidity $5.43M, 24h volume $1.38M, 24h change +12.46% — [pool](https://www.geckoterminal.com/solana/pools/6UmmUiYoBjSrhakAobJw8BvkmJtDVxaeBtbt7rxWo1mg)
- **RAY / SOL 0.05%** — liquidity $1.20M, 24h volume $4.93M, 24h change +12.76% — [pool](https://www.geckoterminal.com/solana/pools/2AXXcN6oN9bBT5owwmTH53C7QHUXvhLeu718Kqt8rvY2)
- **RAY / SOL** — liquidity $3.18M, 24h volume $617.55K, 24h change +13.04% — [pool](https://www.geckoterminal.com/solana/pools/AVs9TA4nWDzfPJE9gGVNJMVhcQy3V9PGazuz33BfG2RA)

## Score breakdown

| Signal | Points | Detail |
|---|---|---|
| Mint authority renounced | +20 | No one can mint new supply. |
| No freeze authority | +10 | Accounts cannot be frozen by an authority. |
| Top-10 holder concentration | +0 | Unknown (Solana RPC data unavailable). |
| DEX liquidity | +10 | Total DEX liquidity $6.93M vs FDV $690.51M (1.0%). |
| 24h volume / market cap | +10 | Volume $44.56M vs market cap $335.65M (13.3%). |
| 7-day price trend | -3 | Price -5.9% over 7 days. |
| Exchange listings | +10 | 61 exchanges list the token (CoinGecko tickers). |
| Missing data penalty | -5 | 1 source(s) unavailable: holder concentration. |
| **Total** | **52/100** | **MEDIUM RISK** |

## Notes & missing data

- Solana largest accounts unavailable (Request blocked).

## Method

Deterministic, rules-based scoring (see `src/lib/score.js` and `DESIGN.md`). No model invents figures: every number above comes from one of the sources below, and anything a source did not return is marked n/a and penalised in the score instead of guessed.

## Sources

- [CoinGecko — raydium](https://www.coingecko.com/en/coins/raydium)
- [GeckoTerminal — token](https://www.geckoterminal.com/solana/tokens/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R)
- [Solscan — token](https://solscan.io/token/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R)
- Solana JSON-RPC (public mainnet endpoint) — supply, holders, mint account.

_Market data provided by CoinGecko._
