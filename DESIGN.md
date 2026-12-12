# DESIGN.md — Long Tail Sentinel (track AI Agents)

## Ringkasan
**Long Tail Sentinel** adalah agen due-diligence token Solana yang bekerja
sendiri dari data live: diberi alamat mint (atau ticker), ia menarik data pasar
dari CoinGecko, data DEX dari GeckoTerminal, dan data onchain dari Solana RPC,
lalu menulis **memo penilaian** yang setiap angkanya tertaut ke sumbernya,
plus **decision log** JSONL yang bisa diaudit. Agen ini tidak trading, tidak
menandatangani apa pun, tidak memegang dana — riset saja.

Nama repo: `agusslametbisnis-cell/long-tail-sentinel`
(dibuat setelah 1 Des 2026, khusus untuk hackathon ini).

## Mengapa ide ini
- Ide #1 di halaman track ("Token due-diligence agent") — persis yang juri
  minta, dan lensa juri track ini adalah "apakah agen bertindak andal sendiri
  dan apakah jawabannya berdasar data".
- Cocok dengan pengalaman tim: bot BTC Ledger sudah membuktikan agen
  deterministis berbasis data pasar bisa dibangun dan lolos grader resmi.
- Tidak butuh UI, tidak butuh HP, tidak butuh posting sosial. Demo = repo +
  video 3 menit (terminal + memo).
- Lawan di track: 218 submission (teramai), jadi keunggulan harus di
  **grounding** (semua angka tertaut ke sumber) dan **auditability**
  (decision log), bukan di janji fitur.

## Arsitektur (Node 20+, dibangun dengan Node 22, zero dependency, ESM)
```
src/
  index.js        CLI: memo | watch | score
  lib/fetch.js    fetch dengan retry + backoff (429/5xx), timeout, cache di memori
  lib/coingecko.js  CoinGecko v3 public (tanpa key): search, coins/{id},
                    market_chart 7d, tickers
  lib/terminal.js   GeckoTerminal public (tanpa key): token + pools Solana
  lib/solana.js     Solana JSON-RPC publik: getTokenSupply,
                    getTokenLargestAccounts, getAccountInfo (mint),
                    getSignaturesForAddress
  lib/score.js    fungsi murni: data -> skor 0-100 + breakdown + verdict
  lib/memo.js     render memo Markdown (semua angka ber-link ke sumber)
  lib/log.js      append decision log JSONL (input, sumber, skor, verdict)
  lib/resolve.js  ticker/mint -> { mint, coingeckoId }
  lib/env.js      loader .env root proyek (tanpa dependency; env shell menang)
```
- Tanpa LLM: penilaian deterministis berbasis aturan. Ini disengaja —
  hasilnya bisa direproduksi dan diaudit, dan tidak ada angka yang "dihayal".
- `.env.example`: `COINGECKO_API_KEY` (opsional — menaikkan limit; bila kosong
  pakai endpoint publik), `SOLANA_RPC_URL` (default
  https://api.mainnet-beta.solana.com; boleh diisi endpoint sendiri).

## Model skor (0–100, deterministis)
| Sinyal | Bobot | Sumber |
|---|---|---|
| Mint authority dicabut (renounced) | +20 / 0 | Solana RPC getAccountInfo |
| Freeze authority tidak ada | +10 / 0 | Solana RPC getAccountInfo |
| Konsentrasi holder (top-10 share) | 0 s.d. −25 | getTokenLargestAccounts |
| Likuiditas DEX (absolut USD, jumlah reserve pool masuk akal) | 0 s.d. +15 | GeckoTerminal pools |
| Volume 24j / market cap | 0 s.d. +10 | CoinGecko market_data |
| Tren harga 7 hari | −10 s.d. +10 | CoinGecko market_chart |
| Listing exchange | 0 s.d. +10 | CoinGecko tickers |
| Data hilang (sumber tidak merespons) | −5 per sumber, dicatat | — |

Verdict: ≥70 "LOW RISK — lanjutkan cek standar", 40–69 "MEDIUM — hati-hati",
<40 "HIGH RISK". Setiap komponen skor dicetak di memo dan di decision log.

## Perilaku bila API membatasi (sudah diuji 7 Des 2026)
- GeckoTerminal dan RPC publik kadang 429 dari IP bersama: retry 3× dengan
  backoff (1s, 3s, 9s) + jeda antar panggilan; bila tetap gagal, sumber itu
  ditandai "unavailable" di memo, skor dikurangi sesuai tabel, dan memo tetap
  selesai — tidak pernah crash karena satu sumber mati. RPC publik juga
  membatasi sebagian method (`getTokenLargestAccounts` sering 429 di
  mainnet-beta, "Request blocked" di publicnode, 403 di Ankr tanpa key) —
  karena itu konsentrasi holder sering n/a dan dicatat, bukan ditebak.
  Wrapped SOL adalah native mint: supply di mint account-nya 0 — memo
  menampilkannya sebagai n/a dengan catatan, bukan 0.
- CoinGecko v3 onchain endpoint butuh API key (401 tanpa key) — karena itu
  data DEX diambil dari GeckoTerminal (gratis, tanpa key), bukan dari
  endpoint onchain CoinGecko.
- Mode `--fixture`: memakai respons contoh yang dibundel (`ray`, `sol`,
  `bonk` — identitasnya ikut dibundel, jadi benar-benar tanpa jaringan),
  supaya juri bisa menjalankan tanpa rate limit. Berlaku untuk `memo`,
  `score`, dan `watch`.
- Data kotor GeckoTerminal: pool dengan reserve >100x volume 24j (mis. pool
  palsu "MONERO / SOL" ~$1,9 M untuk wrapped SOL) dikeluarkan dari angka
  likuiditas dan dicatat di memo; likuiditas di atas FDV ditandai suspect
  dan poinnya dibatasi. FDV diambil dari CoinGecko (FDV GeckoTerminal untuk
  wrapped SOL berasal dari supply mint 0), dengan market cap sebagai lantai.

## Perintah
```
node src/index.js memo <mint|ticker> [--out dir] [--fixture] [--json]
node src/index.js score <mint|ticker> [--fixture]   # JSON saja
node src/index.js watch <mint> --interval-min 60 [--out dir] [--fixture]
```
Output memo: Markdown + JSON ringkasan; decision log: `decisions.jsonl`.

## Yang dibangun sejak 1 Des 2026
Seluruh proyek ini baru (repo, kode, README, contoh) — bukan adaptasi proyek
lama. Bot BTC Ledger hanya dipakai sebagai referensi pengalaman, kodenya
tidak dipakai ulang di sini.

## Rencana demo (video ≤3 menit, setelah proyek jalan)
1. Jalankan `memo` untuk RAY (token mapan) — tunjukkan skor + tautan sumber.
2. Jalankan `memo` untuk token meme (BONK) — tunjukkan perbedaan skor.
3. Tunjukkan decision log + mode `--fixture`.
4. Penutup: cara menjalankan sendiri dari README.
Naskah lengkap: VIDEO_SCRIPT.md (dibuat setelah proyek jalan).

## Risiko & mitigasi
- Rate limit API publik saat demo juri → mode `--fixture` + contoh memo
  nyata di `examples/` dari run live.
- RPC publik lambat/429 → retry + degradasi anggun (lihat atas).
- Token tanpa CoinGecko id (belum listing) → memo tetap dibuat dari data
  onchain + DEX, dengan bagian CoinGecko ditandai "belum listing".
