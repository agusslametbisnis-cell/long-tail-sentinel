# Due-Diligence Memo — Solana

**Verdict: MEDIUM RISK — 57/100.** Caution — verify the flagged items before any position.

- Token: Solana (SOL)
- Mint: `So11111111111111111111111111111111111111112` — [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) · [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/So11111111111111111111111111111111111111112)
- CoinGecko: [solana](https://www.coingecko.com/en/coins/solana)
- Generated: 2026-12-12T01:08:52.371Z (UTC) by Long Tail Sentinel

## Key figures

| Figure | Value | Source |
|---|---|---|
| Price (USD) | $61.98 | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| Market cap | $36.80B | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| FDV | $39.59B | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| DEX liquidity (suspicious pools excluded) | $80.22M | [GeckoTerminal](https://www.geckoterminal.com/solana/tokens/So11111111111111111111111111111111111111112) |
| 24h volume | $4.23B | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| 24h change | +5.27% | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| 7d change | -13.90% | [CoinGecko](https://www.coingecko.com/en/coins/solana) |
| Total supply | n/a | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Top-10 holder share | n/a | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Mint authority | renounced | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Freeze authority | none | [Solscan](https://solscan.io/token/So11111111111111111111111111111111111111112) |
| Exchanges listing it | 65 | [CoinGecko](https://www.coingecko.com/en/coins/solana) |

## Top DEX pools

- **SOL / USDC** — liquidity $14.63M, 24h volume $67.99M, 24h change +5.54% — [pool](https://www.geckoterminal.com/solana/pools/Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE)
- **FIGHT / SOL** — liquidity $7.09M, 24h volume $15.01M, 24h change +1.58% — [pool](https://www.geckoterminal.com/solana/pools/AUehrmuCrTBtNg7iqjjtb4FWSFeQdJeM3GjK7BVnp6WK)
- **SOL / USDC** — liquidity $4.86M, 24h volume $19.24M, 24h change +5.54% — [pool](https://www.geckoterminal.com/solana/pools/3ucNos4NbumPLZNWztqGHNFFgkHeRMBQAVemeeomsUxv)

## Score breakdown

| Signal | Points | Detail |
|---|---|---|
| Mint authority renounced | +20 | No one can mint new supply. |
| No freeze authority | +10 | Accounts cannot be frozen by an authority. |
| Top-10 holder concentration | +0 | Unknown (Solana RPC data unavailable). |
| DEX liquidity | +15 | DEX liquidity $80.22M vs FDV $39.59B (0.2%) (9 suspicious pool(s) excluded). |
| 24h volume / market cap | +10 | Volume $4.23B vs market cap $36.80B (11.5%). |
| 7-day price trend | -3 | Price -13.9% over 7 days. |
| Exchange listings | +10 | 65 exchanges list the token (CoinGecko tickers). |
| Missing data penalty | -5 | 1 source(s) unavailable: holder concentration. |
| **Total** | **57/100** | **MEDIUM RISK** |

## Notes & missing data

- Fixture mode: data from fixtures/sol.json (no live calls).
- Excluded 9 suspicious GeckoTerminal pool(s) (reserve >100x 24h volume, ~$11,410,871,405 claimed) from the liquidity figure.
- Wrapped SOL is the native mint — its mint-account supply reads 0; use the chain's total SOL supply, not this field.

## Method

Deterministic, rules-based scoring (see `src/lib/score.js` and `DESIGN.md`). No model invents figures: every number above comes from one of the sources below, and anything a source did not return is marked n/a and penalised in the score instead of guessed.

## Sources

- [CoinGecko — solana](https://www.coingecko.com/en/coins/solana)
- [GeckoTerminal — token](https://www.geckoterminal.com/solana/tokens/So11111111111111111111111111111111111111112)
- [Solscan — token](https://solscan.io/token/So11111111111111111111111111111111111111112)
- Solana JSON-RPC (public mainnet endpoint) — supply, holders, mint account.

_Market data provided by CoinGecko._
