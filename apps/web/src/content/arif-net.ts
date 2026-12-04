/**
 * Static content of the ARIF-Net pages. Figures are the validation results of the model the
 * product runs: ARIF-Net v1.1.0 (full re-run 10–17 Nov 2026), frozen A0, folds F1–F2 × 5 seeds,
 * as recorded in services/model-arifnet/model/arifnet-a0.json. A test checks them against that
 * file. (Report v04 Tabel 4.5 still shows the earlier v1.0 run.)
 */
export interface AccuracyRow {
  model: string;
  /** Mean relative MAE against persistence, validation folds F1–F2, 5 seeds. Lower is better. */
  relMae: number;
  note: string;
}

export const ACCURACY: readonly AccuracyRow[] = [
  { model: 'ARIF-Net (A0)', relMae: 0.85, note: 'Model yang dipakai' },
  { model: 'BiLSTM', relMae: 0.863, note: 'Pembanding terbaik' },
  { model: 'Ridge', relMae: 0.874, note: 'Linear' },
  { model: 'Random forest', relMae: 0.88, note: 'Ensemble pohon' },
  { model: 'LightGBM', relMae: 0.887, note: 'Gradient boosting' },
  { model: 'SVR', relMae: 0.897, note: 'Kernel' },
  { model: 'Temporal fusion transformer', relMae: 0.899, note: 'Berbasis atensi' },
  { model: 'GRU', relMae: 0.909, note: 'Rekuren' },
  { model: 'Persistence', relMae: 1, note: 'Acuan: harga dianggap tetap' },
];

/** ARIF-Net validation relMAE per commodity and horizon (same source; < 1 beats "unchanged"). */
export const ACCURACY_BY_HORIZON: readonly { commodity: string; relMae: readonly number[] }[] = [
  {
    commodity: 'Cabai merah keriting',
    relMae: [1.0085, 1.001, 0.9835, 0.9495, 0.885, 0.7466, 0.7354, 0.7842],
  },
  {
    commodity: 'Bawang merah',
    relMae: [1.0011, 0.9954, 0.9764, 0.9258, 0.8802, 0.7903, 0.6738, 0.8671],
  },
  {
    commodity: 'Beras medium I',
    relMae: [1, 1.0017, 1.0161, 1.0359, 0.9971, 1.0284, 1.0936, 0.978],
  },
];
export const ACCURACY_HORIZONS = [1, 3, 7, 14, 30, 90, 180, 365] as const;

/** The blind prospective test (data after 30 Sep 2026) was opened once, after this date. */
export const PROSPECTIVE_OPENS = '2026-11-30';

/**
 * Blind prospective test, opened once on 3 Dec 2026 (ARIF-Net protocol v1.1.0 § 5–6): origins
 * 1 Oct – 27 Nov 2026, labels up to 30 Nov 2026, horizons 1–30 days, 531 rows. Pooled relMAE over
 * all rows, 5-seed ensembles. Source: services/model-arifnet/model/prospective-v1.1.0.json, which
 * a test checks these figures against.
 */
export const PROSPECTIVE_OPENED = '2026-12-03';
export const PROSPECTIVE_HORIZONS = [1, 3, 7, 14, 30] as const;

export const PROSPECTIVE_ACCURACY: readonly AccuracyRow[] = [
  { model: 'ARIF-Net (A0)', relMae: 0.963, note: 'Model yang dipakai' },
  { model: 'ARIMA', relMae: 0.996, note: 'Pembanding terbaik di uji ini' },
  { model: 'Persistence', relMae: 1, note: 'Acuan: harga dianggap tetap' },
  { model: 'Temporal fusion transformer', relMae: 1.064, note: 'Berbasis atensi' },
  { model: 'LSTM', relMae: 1.133, note: 'Rekuren' },
  { model: 'SVR', relMae: 1.189, note: 'Kernel' },
  { model: 'BiLSTM', relMae: 1.228, note: 'Terbaik di validasi' },
];

/** ARIF-Net prospective relMAE per commodity and horizon; null = price never moved (undefined). */
export const PROSPECTIVE_BY_HORIZON: readonly {
  commodity: string;
  relMae: readonly (number | null)[];
}[] = [
  { commodity: 'Cabai merah keriting', relMae: [1, 1, 0.981, 0.9403, 0.8359] },
  { commodity: 'Bawang merah', relMae: [1, 1, 1, 1, 1.0073] },
  { commodity: 'Beras medium I', relMae: [null, null, null, null, null] },
];

/** Status of the criteria registered before the opening (protocol § 5), reported as they are. */
export const PROSPECTIVE_CRITERIA: readonly { id: string; pass: boolean; text: string }[] = [
  {
    id: 'K-1',
    pass: true,
    text: 'Lebih akurat daripada ke-13 model pembanding (relMAE gabungan 0,963; terbaik berikutnya ARIMA 0,996).',
  },
  {
    id: 'K-2',
    pass: true,
    text: 'Keunggulan signifikan (uji Diebold–Mariano): lebih baik di 7 sel dan lebih buruk di 1 sel dibanding BiLSTM; 8 lawan 0 dibanding SVR.',
  },
  {
    id: 'K-3',
    pass: true,
    text: 'Tidak lebih buruk daripada "harga tetap" untuk 1, 3, dan 7 hari.',
  },
  {
    id: 'K-4',
    pass: true,
    text: 'Kepala kejadian dan komponen tren terbukti berkontribusi: tanpa keduanya model lebih buruk.',
  },
  {
    id: 'K-5',
    pass: false,
    text: 'Untuk 90–365 hari (hanya bisa dinilai di validasi), ARIF-Net lebih baik daripada "harga tetap" tetapi belum mengungguli semua pembanding.',
  },
];

export const PIPELINE: readonly { title: string; note: string }[] = [
  { title: 'Data harga PIHPS', note: 'Kramat Jati · harian' },
  { title: 'Selaraskan waktu', note: '+ cek kebocoran data' },
  { title: 'Dataset berversi', note: 'manifest' },
  { title: 'Latih & uji', note: 'latih · validasi · uji' },
  { title: 'Model tervalidasi', note: 'bundel berversi' },
  { title: 'Kawan Pasar', note: 'harga + prediksi' },
];

export const PARTS: readonly { title: string; body: string }[] = [
  {
    title: 'Pembaca pola harga',
    body: 'Jaringan GRU membaca riwayat harga harian untuk menangkap pola terbaru.',
  },
  {
    title: 'Kepala kejadian',
    body: 'Memperkirakan peluang harga berubah atau tetap; banyak harga pangan memang tidak berubah setiap hari.',
  },
  {
    title: 'Kepala rentang (kuantil)',
    body: 'Memperkirakan rentang perubahan harga (batas bawah, tengah, atas) yang selalu berurutan.',
  },
  {
    title: 'Tren & musiman',
    body: 'Menambahkan arah tren jangka panjang dan pola musiman untuk horizon 90 hingga 365 hari.',
  },
];

export const LIMITS: readonly { title: string; items: readonly string[] }[] = [
  {
    title: 'Data',
    items: [
      'Tahap awal: 1 pasar (Pasar Kramat Jati) dan 3 komoditas.',
      'Harga tiap wilayah berbeda; pasar lain belum tersedia.',
      'Cabai rawit hijau dan cabai rawit merah belum diprediksi.',
      'Data harga bergantung pada jadwal rilis PIHPS.',
    ],
  },
  {
    title: 'Model',
    items: [
      'Uji prospektif buta (Oktober–November 2026) hanya mencakup sekitar 2 bulan dan horizon 1 sampai 30 hari. Prediksi 90, 180, dan 365 hari hanya didukung hasil validasi, dan di sana ARIF-Net belum mengungguli semua model pembanding.',
      'Untuk 1 sampai 7 hari ke depan, ARIF-Net setara dengan anggapan "harga tetap". Keunggulannya baru terlihat mulai 7 sampai 14 hari, terutama untuk cabai.',
      'Untuk beras medium I, ARIF-Net belum lebih akurat daripada anggapan "harga tetap"; prediksinya hampir selalu "stabil".',
      'Lonjakan harga mendadak belum sepenuhnya tertangani.',
      'Keunggulan atas BiLSTM pada validasi masih tipis; pada uji prospektif selisih dengan "harga tetap" sekitar 4%.',
      'Selama uji prospektif harga beras medium I tidak berubah sama sekali, sehingga akurasinya untuk beras belum teruji.',
      'Prediksi 180 dan 365 hari memakai perkiraan tanggal Ramadan, Idulfitri, dan Iduladha 2027, sampai tanggal resmi (SKB) tersedia.',
    ],
  },
  {
    title: 'Cara membaca',
    items: [
      'Prediksi adalah estimasi, bukan jaminan harga.',
      'Konteks (cuaca, berita) bukan bukti sebab-akibat.',
      'Rentang makin lebar untuk horizon yang lebih panjang.',
      'Status uji "Sebagian": pada validasi, ARIF-Net belum lebih akurat daripada anggapan "harga tetap" untuk komoditas dan horizon itu.',
    ],
  },
  {
    title: 'Produk',
    items: [
      'Bukan rekomendasi jual/beli.',
      'Bukan harga real-time; mengikuti pembaruan harian.',
      'Setiap prediksi mencantumkan versi model dan tanggal data yang dipakai. Bila model belum tersedia, angka berasal dari bundel demo berlabel "Data demo".',
    ],
  },
];

export const OPEN_DECISIONS: readonly { decision: string; status: string; impact: string }[] = [
  {
    decision: 'Arsitektur final ARIF-Net',
    status: 'A0 lolos uji prospektif (K-1 sampai K-4) dan tetap dipakai',
    impact: 'Label status model dan teks penjelasan',
  },
  { decision: 'Perluasan multi-pasar', status: 'Tahap TA', impact: 'Pilihan pasar di navigasi' },
  {
    decision: 'Rentang ketidakpastian per horizon',
    status: 'Rencana',
    impact: 'Area rentang di grafik',
  },
  {
    decision: 'Jadwal pembaruan mingguan',
    status: 'Rencana',
    impact: 'Info "data sampai" di setiap halaman',
  },
];
