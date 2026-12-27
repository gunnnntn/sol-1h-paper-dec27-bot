# Strategy used — gerbang G1-G6 versi code/trading

- G1 Kriteria kit literal: harness bars-replay/v1, skor net_pnl forward
  72 jam, long-only, cap bobot 25%, guardrail min 8 trades + drawdown
  <= 25%. Bot mengejar net PnL dengan fee/slippage dihitung di setiap
  keputusan (target/stop jauh di atas biaya round-trip ~30 bps).
- G2 Kesan pertama: satu kalimat — "beli bounce hanya sesudah jatuh
  keras 24 jam, selain itu cash".
- G3 Detail spesifik: drop24 >= 5%, bounce1h >= 0,15%, stop -1,2%,
  target +1,5%, hold maks 14 jam, cooldown 4 bar, maks 2 posisi x 24%.
- G4 Satu logika bersih: selective dip latch + pace insurance kecil 6%
  untuk guardrail 8 trades/72 jam. Tidak ada indikator bertumpuk.
- G5 Orisinal: kode ditulis fresh sesi ini; fondasi lama hanya acuan
  angka (gap-analysis.md), SDK kit di-vendor sesuai RULES.
- G6 Arena layak: gratis, top-10 dibayar, harus mengalahkan buy-and-hold
  di jendela final; cash-heavy memberi peluang saat pasar turun/sideways.

Sensitivitas kasar (simulasi dev + jendela 72 jam di dalam dev):
drop 4% -> 18 trades (terlalu ramai); drop 5% -> 12 trades; stop
0,8%/1,0%/1,2% dan target 1,2%/1,5% tidak mengubah hasil dev secara
material. Parameter dipilih di tengah neighbourhood stabil, bukan
titik optimum tunggal. Practice/dev bukan prediksi final (L-014).
