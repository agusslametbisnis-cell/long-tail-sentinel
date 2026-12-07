# VIDEO_SCRIPT.md — Demo video (≤3 menit) untuk Long Tail Sentinel

Target: ≤3 menit. Format: rekaman layar terminal + memo. Narasi Inggris
(karena juri internasional), teks di layar seperlunya. File video final
dibuat SETELAH proyek jalan (proyek sudah jalan — lihat checklist di bawah).

## Naskah (perkiraan durasi)

### 0:00–0:20 — Masalah + apa yang dibangun (terminal kosong → perintah pertama)
> "Every day, new tokens launch on Solana. Most due-diligence is either a
> gut feeling, or a dashboard you have to read yourself. Long Tail Sentinel
> is an agent that does the reading for you — and shows its work."
- Layar: `node src/index.js memo RAY`

### 0:20–1:10 — Memo RAY (tampilkan memo + skor)
> "Give it a mint address or a ticker. It pulls market data from CoinGecko,
> DEX data from GeckoTerminal, and onchain data from Solana RPC — then writes
> a memo where every number links to its source."
- Layar: scroll memo RAY — sorot: Verdict MEDIUM RISK 52/100, Key figures,
  Score breakdown (mint renounced +20, liquidity +10, missing holder data −5).
> "No number is invented. When a source doesn't answer, the memo says so —
> and the score is penalised instead of guessed."

### 1:10–1:50 — Kontras: SOL vs BONK
> "Same agent, three tokens, three different risk profiles — all grounded in
> the same live data."
- Layar: `node src/index.js score SOL` → 57; `node src/index.js score BONK` → 47.
- Tampilkan ringkas perbedaan breakdown-nya (screenshot sol-memo.png /
  bonk-memo.png bila perlu).

### 1:50–2:30 — Decision log + fixture mode (auditability)
> "Every run appends to a decision log — inputs, sources, score breakdown —
> so any verdict can be reproduced. And it runs offline from fixtures, so a
> judge can verify it without hitting rate limits."
- Layar: `cat out/decisions.jsonl` (2–3 baris) + `node src/index.js memo RAY --fixture`

### 2:30–3:00 — Penutup: cara menjalankan
> "Zero dependencies, Node 20 plus. Clone the repo, run one command, get a
> memo. Long Tail Sentinel — due diligence you can audit."
- Layar: README Quick start + link repo
  `github.com/agusslametbisnis-cell/long-tail-sentinel`.

## Checklist sebelum merekam
- [ ] Repo publik sudah di-push (commit final) — link di deskripsi video.
- [ ] Jalankan ketiga memo live sekali lagi sesaat sebelum rekaman supaya
      angka di layar segar (bukan dari fixture).
- [ ] Terminal bersih, font cukup besar (minimal 16pt) agar terbaca di video.
- [ ] Durasi total dicek ≤3:00 setelah edit.

## Catatan
- Jangan tampilkan API key apa pun di layar (proyek ini tidak memakai key).
- Jangan klaim angka yang tidak ada di memo (semua angka di naskah di atas
  diambil dari run live 7 Des 2026; cek ulang saat merekam karena harga
  bergerak).
