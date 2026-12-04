# ADR 0018 — Hasil uji prospektif ARIF-Net dan keputusan model produk

- Status: **Diterima** (4 Des 2026)
- Terkait: ADR 0012 (penerapan A0), ADR 0015 (kunci uji prospektif), ADR 0017 (cakupan dinamis), protokol uji prospektif ARIF-Net v1.1.0

## Konteks

1. Uji prospektif buta ARIF-Net dibuka sekali pada 3 Des 2026 (`OPENED.json`: dibuka 06.19 UTC, selesai 12.06 UTC, host registrasi, bukan uji coba; commit ARIF-Net `d71bb7f`).
2. Jendelanya mencakup origin 1 Okt–27 Nov 2026, label sampai 30 Nov 2026, dan horizon 1, 3, 7, 14, dan 30 hari. Totalnya 531 baris untuk 3 komoditas, dan semua model memakai ensembel 5 seed.
3. Kriteria K-1 sampai K-5 didaftarkan sebelum pembukaan. Ringkasannya ada di `services/model-arifnet/model/prospective-v1.1.0.json`, disusun dari `summary_*.csv` dan `predictions/*.csv` ARIF-Net dengan `03_training/metrics.py` ARIF-Net sendiri.

| Kriteria                              | Hasil                                                                           | Status |
| ------------------------------------- | ------------------------------------------------------------------------------- | ------ |
| K-1 lebih akurat daripada 13 baseline | relMAE gabungan A0 0,963; terbaik berikutnya ARIMA 0,996 dan persistence 1,000  | lolos  |
| K-2 signifikan (DM-HLN per sel)       | vs BiLSTM: lebih baik 7, lebih buruk 1; vs SVR: lebih baik 8, lebih buruk 0     | lolos  |
| K-3 tidak merugikan h 1, 3, 7         | cabai dan bawang ≤ 1,00; beras tidak terdefinisi (harga tidak berubah)          | lolos  |
| K-4 komponen berkontribusi            | validasi C-1 0,889 dan C-2 0,861 > A0 0,850; prospektif C-1 1,090 > A0          | lolos  |
| K-5 horizon panjang (validasi)        | A0 0,783 / 0,738 / 0,829 vs terbaik Ridge 0,736 / LightGBM 0,687 / BiLSTM 0,786 | gagal  |

Catatan pembacaan:

- **Beras medium I.** Harganya tidak berubah sepanjang jendela (r = 0 di semua baris). A0 juga memprediksi "tetap", sehingga galatnya nol, tetapi relMAE tidak terdefinisi. Uji ini belum menilai beras.
- **Bawang merah.** 68–98% perubahannya nol. A0 hampir selalu memprediksi "tetap", sehingga setara dengan persistence. Hanya di h = 30 nilainya sedikit lebih buruk (1,007).
- **Cabai merah keriting.** Sumber keunggulan utama: 0,981 (h 7), 0,940 (h 14), dan 0,836 (h 30).
- **Ablasi.** C-5 (0,961) dan C-2 (0,962) sedikit lebih baik daripada A0 di jendela ini, tetapi keduanya kalah di validasi dan tidak didaftarkan sebagai kandidat produk.

## Keputusan

1. **A0 tetap menjadi model produk.** Kriteria klaim utama (K-1, K-2) dan kriteria keselamatan (K-3, K-4) lolos.
   - Tidak berganti ke C-5 atau C-2. Memilih model berdasarkan jendela uji yang sudah dibuka sama dengan menyetel model pada data uji, dan selisihnya kecil (≤ 0,003).
2. **Kunci prospektif dibuka** dengan meletakkan `OPENED.json` dan `REGISTERED.json` asli ARIF-Net di `services/pipeline/config/prospective/` (di-gitignore, baca-saja di produksi).
   - sha256 konfigurasi beku (`d85a6eca…`) dan `REGISTERED.json` (`d8066e0a…`) cocok dengan ringkasan registrasi.
   - `kp_pipeline.lock.evaluate` mengembalikan `open=True`.
3. **Horizon 90–365 hari tetap ditampilkan**, karena lebih baik daripada persistence di validasi. Keterangannya diperbarui: hanya didukung validasi, dan belum mengungguli semua pembanding (K-5 gagal).
4. **`eval_status` tidak diubah.** Status tetap berasal dari skor validasi per sel (ADR 0012 § 6). Jendela prospektif terlalu pendek dan tidak mencakup h ≥ 90 untuk menggantikannya.
5. **Latih ulang dan cakupan 5 komoditas** berjalan lewat alur yang sudah ada (ADR 0015, 0017): `latih_ulang` dengan data terbaru, audit kandidat, lalu Setujui oleh admin. Cabai rawit tampil setelah bundel 5 komoditas disetujui.
6. **Halaman publik** `/arif-net` dan `/arif-net/keterbatasan` menampilkan hasil uji prospektif dan status K-1 sampai K-5 apa adanya. Angkanya diuji terhadap `prospective-v1.1.0.json`.

## Konsekuensi

- Produksi baru terbuka setelah kedua berkas pembukaan dipasang di server, di jalur yang dipasang ke layanan pipeline. Langkah ini dilakukan pemilik, karena berkasnya memuat info mesin peneliti dan tidak masuk git maupun image.
- Klaim akurasi yang boleh dipakai untuk h ≤ 30 hari: "lebih akurat daripada 13 model pembanding pada uji prospektif buta Okt–Nov 2026, dengan selisih sekitar 4% dari persistence". Untuk h ≥ 90, klaimnya hanya hasil validasi.
- Keterbatasan yang dilaporkan: satu jendela ±2 bulan; beras belum teruji; keunggulan terutama dari cabai; K-5 gagal.
