# Gap analysis — fondasi lama vs brief Dec 27

Fondasi (acuan desain saja, kode tidak disalin):
- Regime Latch Dip Book: dev -1,42%, 46 trades, drawdown 2,26%.
- Latched RS: dev -1,19%, 11 trades, fees 27,76.

Kekurangan utama:
1. Terlalu banyak trade (46) untuk fee 10 bps + slippage 5 bps per sisi:
   fee bleed menggerus edge dip yang tipis di bar 1 jam.
2. Entry kurang selektif: dip kecil ikut dibeli di tren turun panjang
   (dev window semua simbol -3% s.d. -14%), jadi bounce sering gagal.
3. Tidak ada latch/cooldown tegas sesudah exit, sehingga re-entry cepat
   membayar fee lagi untuk setup yang sama.
4. Risiko guardrail final: minimum 8 trades dalam 72 jam — bot yang
   terlalu selektif bisa gagal minimum, bot yang longgar kena fee.

Perbaikan versi ini:
- Entry primer hanya bila drop 24 jam >= 5% DAN bounce 1 jam >= 0,15%.
- Maksimal 2 posisi, 24% equity per posisi (di bawah cap 25%).
- Stop -1,2%, target +1,5%, time stop 14 jam, cooldown 4 bar sesudah exit.
- Posisi "pace" kecil 6% hanya bila jumlah trade tertinggal dari pace
  10 fills/72 jam, supaya guardrail 8 trades tetap terpenuhi tanpa
  mengorbankan selektivitas posisi utama.
- Cash adalah posisi default bila tidak ada setup kuat.
