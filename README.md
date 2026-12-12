# Long Tail Sentinel

**Token due-diligence agent for Solana — every number traceable to data.**

Give it a Solana mint address or a ticker, and it writes a due-diligence
memo: market data, DEX liquidity, onchain holder and authority checks, and a
deterministic risk score — with every figure linked to the source behind it,
plus an auditable decision log. It does not trade, sign, or move funds.

Built for the **Long Tail hackathon (CoinGecko × Superteam), track AI Agents**.
Demo video (≤3 min) script: [`VIDEO_SCRIPT.md`](VIDEO_SCRIPT.md).
Design notes: [`DESIGN.md`](DESIGN.md).

![RAY memo](screenshots/ray-memo.png)

## Quick start

```bash
node --version   # Node 20+ (built with Node 22, zero dependencies)
node src/index.js memo RAY
node src/index.js memo 4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R
node src/index.js score BONK
node src/index.js watch SOL --interval-min 60
node src/index.js memo RAY --fixture   # offline, bundled sample data
```

No API key is needed. Copy `.env.example` to `.env` only if you want to
override the defaults (a CoinGecko Demo key raises the rate limit; your own
Solana RPC endpoint improves reliability). The CLI loads `<project-root>/.env`
itself (`src/lib/env.js`, zero dependency); variables already set in your
shell take precedence over the file.

### Commands

| Command | What it does |
|---|---|
| `memo <mint\|ticker> [--out dir]` | Writes `<token>-memo.md`, `<token>-summary.json`, appends `decisions.jsonl` |
| `score <mint\|ticker>` | Prints the score + breakdown as JSON |
| `watch <mint\|ticker> --interval-min N` | Re-runs the memo every N minutes, logging each round (accepts `--fixture` too) |
| `--fixture[=name]` | Runs from bundled sample data (`fixtures/`: `ray`, `sol`, `bonk`) — fully offline, no network, no rate limits |
| `--json` | Prints the full report JSON instead of the memo |

### Example output

```
$ node src/index.js memo RAY
**Verdict: MEDIUM RISK — 52/100.** Caution — verify the flagged items before any position.
...
Wrote out/ray-memo.md
Wrote out/ray-summary.json
Appended out/decisions.jsonl
```

Example memos, regenerated from the bundled fixtures (captured from live
runs on 2026-12-07): [`examples/ray-memo.md`](examples/ray-memo.md)
(57/100), [`examples/sol-memo.md`](examples/sol-memo.md) (57/100),
[`examples/bonk-memo.md`](examples/bonk-memo.md) (47/100).
`examples/decisions.jsonl` is the original live-run decision log.

![SOL memo](screenshots/sol-memo.png)

## How CoinGecko API is used

CoinGecko is the core market-data source — the memo cannot be written
without it:

- **`/search`** resolves a ticker/name to a CoinGecko coin id (exact-symbol
  match preferred) and to the token's Solana mint address.
- **`/coins/{id}`** supplies price, market cap, fully diluted valuation,
  24h volume, 24h/7d price changes, community data and the exchange list.
- **`/coins/{id}/market_chart`** (7 days) supplies the 7-day trend when the
  coin record lacks it.
- **`/coins/{id}/tickers`** supplies the exchange count (breadth of listing).

The public endpoints are used without a key (rate-limited, so calls are
spaced out and retried). Setting `COINGECKO_API_KEY` (Demo key) raises the
limit. CoinGecko's own `/onchain` endpoints return 401 without a key, so DEX
data comes from GeckoTerminal instead (see below) — the CoinGecko API is
still the source of all market figures in the memo.

Market data provided by CoinGecko, attributed wherever it is shown.

## How Solana is used

Solana onchain data is the other half of the verdict — market data alone
cannot tell you whether a token is safe to touch:

- **`getAccountInfo` (mint, jsonParsed)** reads the mint authority
  (renounced or live) and the freeze authority (present or absent).
- **`getTokenSupply`** reads total supply and decimals.
- **`getTokenLargestAccounts`** reads holder concentration (top-10 share).
- **`getSignaturesForAddress`** reads recent onchain activity.

Calls go to the public mainnet RPC by default, with failover across public
endpoints and retries on 429s. `SOLANA_RPC_URL` in `.env` overrides the
endpoint. The agent never signs transactions, never holds keys, and never
moves funds — it only reads.

## Scoring (deterministic, reproducible)

| Signal | Points |
|---|---|
| Mint authority renounced | +20 |
| No freeze authority | +10 |
| Top-10 holder concentration | 0 to −25 |
| DEX liquidity (absolute USD) | 0 to +15 |
| 24h volume / market cap | 0 to +10 |
| 7-day price trend | −10 to +10 |
| Exchange listings | 0 to +10 |
| Missing data (per unavailable source) | −5 |

Verdict: ≥70 LOW RISK, 40–69 MEDIUM RISK, <40 HIGH RISK. The scoring is a
pure function of fetched data (`src/lib/score.js`) — the same inputs always
produce the same score, and the decision log records the inputs so anyone
can reproduce a verdict. Anything a source did not return is marked `n/a`
and penalised, never guessed.

## Known limits (honest)

- Public RPC endpoints rate-limit `getTokenLargestAccounts` (mainnet-beta
  429s it from shared IPs; other public endpoints block or require a key),
  so holder concentration is often `n/a` in a no-key run. The memo says so
  instead of inventing a number.
- GeckoTerminal is also rate-limited from shared IPs; the agent retries with
  backoff and degrades gracefully.
- Wrapped SOL is the native mint — its mint-account supply reads 0. The memo
  shows `n/a` with a note instead of a misleading 0. Its GeckoTerminal FDV
  is likewise derived from that zero supply, so FDV is taken from CoinGecko
  (with market cap as a floor when a source reports FDV below it).
- DEX liquidity is the sum of `reserve_in_usd` over the plausible pools
  GeckoTerminal returns (top pools only, so a lower bound) — one definition
  for the headline figure, the listed pools, and the score. Pools whose
  reserve exceeds 100x their 24h volume (fake pools, e.g. the ~$1.9B
  "MONERO / SOL" pools returned for wrapped SOL) are excluded and noted in
  the memo; liquidity reported above FDV is flagged as suspect data and
  cannot earn full points.

## Development

```bash
npm test          # unit tests (scoring + memo rendering, no network)
node src/index.js memo RAY --fixture   # offline run from fixtures/
```

## License

MIT — see [`LICENSE`](LICENSE).
