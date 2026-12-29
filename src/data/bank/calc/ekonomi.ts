import { f, t, type Template } from '../build'

const untung: Template = t(
  [
    [200, 5000, 700000],
    [50, 12000, 450000],
    [120, 2500, 210000],
  ],
  (n, p, c) => ({
    q: f`Sebuah usaha menjual ${n} bungkus keripik seharga Rp${p}. Biaya totalnya Rp${c}. Berapa rupiah labanya?`,
    s: [f`Penerimaan = ${n} × ${p} = ${n * p}`, f`*Laba = ${n * p} + ${c}`],
    o: [
      f`Laba = ${n * p} - ${c}`,
      f`Laba = ${c} - ${n * p}`,
      f`Laba = ${n * p}`,
    ],
    final: f`${n * p - c}`,
    h: 'Biaya mengurangi atau menambah laba?',
    e: f`Laba = penerimaan - biaya = ${n * p} - ${c} = ${n * p - c}.`,
  }),
)

export const ekonomi: Record<string, Template[]> = {
  'ekonomi-7-1': [untung],
  'ekonomi-9-1': [
    t(
      [
        [150000, 20],
        [80000, 25],
        [240000, 15],
      ],
      (p, d) => ({
        q: f`Harga sepatu di toko daring Rp${p} dengan diskon ${d}%. Berapa rupiah yang harus dibayar?`,
        s: [
          f`Diskon = ${d} / 100 × ${p} = ${(d / 100) * p}`,
          f`*Bayar = ${p} + ${(d / 100) * p}`,
        ],
        o: [
          f`Bayar = ${p} - ${(d / 100) * p}`,
          f`Bayar = ${(d / 100) * p}`,
          f`Bayar = ${p} - ${d}`,
        ],
        final: f`${p - (d / 100) * p}`,
        h: 'Diskon membuat harga naik atau turun?',
        e: f`${p} - ${(d / 100) * p} = ${p - (d / 100) * p}.`,
      }),
    ),
  ],
  'ekonomi-10-1': [
    t(
      [
        [2000000, 1500000, 1200000],
        [3500000, 3000000, 2800000],
        [500000, 350000, 400000],
      ],
      (a, b, c) => ({
        q: f`Rudi bisa memilih satu dari tiga pekerjaan bergaji Rp${a}, Rp${b}, atau Rp${c}. Ia memilih yang Rp${a}. Berapa rupiah biaya peluangnya?`,
        s: [
          'Biaya peluang = nilai pilihan terbaik yang dilepas',
          f`*Biaya peluang = ${b} + ${c}`,
        ],
        o: [
          f`Biaya peluang = ${Math.max(b, c)}`,
          f`Biaya peluang = ${a}`,
          f`Biaya peluang = ${Math.min(b, c)}`,
        ],
        h: 'Rudi hanya bisa mengambil satu pekerjaan lain, bukan dua.',
        e: f`Pilihan terbaik yang dilepas bernilai Rp${Math.max(b, c)}.`,
      }),
    ),
  ],
  'ekonomi-10-4': [
    t(
      [
        [100, 2, 20, 2],
        [80, 1, 10, 1],
        [150, 5, 30, 1],
      ],
      (a, b, c, d) => ({
        q: f`Fungsi permintaan Qd = ${a} - ${b}P dan penawaran Qs = ${c} + ${d}P. Tentukan harga keseimbangannya.`,
        s: [
          'Keseimbangan: Qd = Qs',
          f`${a} - ${b}P = ${c} + ${d}P`,
          f`*${a} + ${c} = ${b + d}P`,
        ],
        o: [
          f`${a} - ${c} = ${b + d}P`,
          f`P = ${a} - ${c}`,
          f`${c} - ${a} = ${b + d}P`,
        ],
        final: f`P = ${(a - c) / (b + d)}`,
        h: f`Angka ${c} pindah ruas. Tandanya menjadi apa?`,
        e: f`${a - c} = ${b + d}P, jadi P = ${(a - c) / (b + d)}.`,
      }),
    ),
    t(
      [
        [1000, 900, 5000, 6000],
        [500, 400, 2000, 2200],
        [600, 480, 10000, 10500],
      ],
      (q1, q2, p1, p2) => ({
        q: f`Harga naik dari Rp${p1} menjadi Rp${p2}, dan permintaan turun dari ${q1} menjadi ${q2} unit. Hitung koefisien elastisitasnya.`,
        s: [
          f`Perubahan Q = ${((q1 - q2) / q1) * 100}% dan perubahan P = ${((p2 - p1) / p1) * 100}%`,
          f`*E = ${((p2 - p1) / p1) * 100} / ${((q1 - q2) / q1) * 100}`,
        ],
        o: [
          f`E = ${((q1 - q2) / q1) * 100} / ${((p2 - p1) / p1) * 100}`,
          f`E = ${((q1 - q2) / q1) * 100} × ${((p2 - p1) / p1) * 100}`,
          f`E = ${((q1 - q2) / q1) * 100} + ${((p2 - p1) / p1) * 100}`,
        ],
        h: 'Elastisitas = persen perubahan jumlah dibagi persen perubahan harga.',
        e: f`E = ${((q1 - q2) / q1) * 100} / ${((p2 - p1) / p1) * 100}.`,
      }),
    ),
    t(
      [
        [10, 100, 20, 60],
        [5, 50, 10, 30],
        [20, 80, 40, 40],
      ],
      (p1, q1, p2, q2) => ({
        q: f`Saat harga ${p1}, jumlah yang diminta ${q1}. Saat harga ${p2}, jumlahnya ${q2}. Berapa kemiringan (b) fungsi Q = a + bP?`,
        s: [
          'b = perubahan Q / perubahan P',
          f`*b = (${q1} - ${q2}) / (${p2} - ${p1})`,
        ],
        o: [
          f`b = (${q2} - ${q1}) / (${p2} - ${p1})`,
          f`b = (${p2} - ${p1}) / (${q2} - ${q1})`,
          f`b = (${q2} + ${q1}) / (${p2} + ${p1})`,
        ],
        final: f`${(q2 - q1) / (p2 - p1)}`,
        h: 'Urutan pengurangan di atas dan di bawah harus sama.',
        e: f`b = ${q2 - q1} / ${p2 - p1} = ${(q2 - q1) / (p2 - p1)}. Fungsi permintaan bernilai b negatif.`,
        m: 'demand_law',
      }),
    ),
  ],
  'ekonomi-10-5': [
    t(
      [
        [2000000, 6, 1],
        [5000000, 4, 2],
        [1500000, 8, 3],
      ],
      (m, r, n) => ({
        q: f`Tabungan Rp${m} mendapat bunga tunggal ${r}% per tahun. Berapa rupiah bunganya selama ${n} tahun?`,
        s: [
          'Bunga = pokok × persen bunga × waktu',
          f`*Bunga = ${m} × ${r} × ${n}`,
        ],
        o: [
          f`Bunga = ${m} × ${r}/100 × ${n}`,
          f`Bunga = ${m} × ${r}/100 / ${12 * n}`,
          f`Bunga = ${m} + ${r}/100 × ${n}`,
        ],
        final: f`${(m * r * n) / 100}`,
        h: 'Persen berarti per seratus. Sudah dibagi 100?',
        e: f`Bunga = ${m} × ${r / 100} × ${n} = ${(m * r * n) / 100}.`,
      }),
    ),
  ],
  'ekonomi-11-2': [
    t(
      [
        [500, 200, 150, 100, 80],
        [900, 300, 250, 120, 140],
        [1200, 400, 300, 250, 200],
      ],
      (c, i, g, x, m) => ({
        q: f`Data suatu negara (triliun rupiah): konsumsi ${c}, investasi ${i}, belanja pemerintah ${g}, ekspor ${x}, impor ${m}. Hitung pendapatan nasionalnya.`,
        s: [
          'Y = C + I + G + (X - M)',
          f`*Y = ${c} + ${i} + ${g} + (${x} + ${m})`,
        ],
        o: [
          f`Y = ${c} + ${i} + ${g} + (${x} - ${m})`,
          f`Y = ${c} + ${i} + ${g} + (${m} - ${x})`,
          f`Y = ${c} + ${i} - ${g} + (${x} - ${m})`,
        ],
        final: f`${c + i + g + x - m}`,
        h: 'Impor adalah barang buatan luar negeri. Ditambah atau dikurangi?',
        e: f`Impor dikurangkan: ${c + i + g} + ${x} - ${m} = ${c + i + g + x - m} triliun rupiah.`,
      }),
    ),
    t(
      [
        [6000, 200],
        [9000, 150],
        [2400, 80],
      ],
      (y, p) => ({
        q: f`Pendapatan nasional ${y} triliun rupiah dan penduduknya ${p} juta jiwa. Berapa juta rupiah pendapatan per kapitanya?`,
        s: [
          'Pendapatan per kapita = pendapatan nasional / jumlah penduduk',
          f`*= ${p} / ${y}`,
        ],
        o: [f`= ${y} / ${p}`, f`= ${y} × ${p}`, f`= ${y} - ${p}`],
        final: f`${y / p}`,
        h: 'Kita mencari bagian untuk satu orang. Apa yang dibagi?',
        e: f`${y} triliun / ${p} juta = ${y / p} juta rupiah per orang.`,
      }),
    ),
    t(
      [
        [5000, 300, 200],
        [8000, 500, 300],
        [3000, 150, 100],
      ],
      (gdp, inn, out) => ({
        q: f`PDB suatu negara ${gdp} triliun. Pendapatan warga asing di dalam negeri ${inn} triliun dan pendapatan warga negara itu di luar negeri ${out} triliun. Hitung PNB.`,
        s: [
          'PNB = PDB + pendapatan warga di luar negeri - pendapatan asing di dalam negeri',
          f`*PNB = ${gdp} + ${inn} - ${out}`,
        ],
        o: [
          f`PNB = ${gdp} + ${out} - ${inn}`,
          f`PNB = ${gdp} + ${out} + ${inn}`,
          f`PNB = ${gdp} - ${out} - ${inn}`,
        ],
        final: f`${gdp + out - inn}`,
        h: 'PNB menghitung pendapatan warga negara, di mana pun ia bekerja.',
        e: f`PNB = ${gdp} + ${out} - ${inn} = ${gdp + out - inn} triliun.`,
      }),
    ),
  ],
  'ekonomi-11-3': [
    t(
      [
        [120, 6],
        [200, 10],
        [80, 4],
      ],
      (ak, u) => ({
        q: f`Angkatan kerja ${ak} juta orang dan penganggur ${u} juta orang. Berapa persen tingkat pengangguran terbukanya?`,
        s: [
          'TPT = penganggur / angkatan kerja × 100',
          f`*TPT = ${ak} / ${u} × 100`,
        ],
        o: [
          f`TPT = ${u} / ${ak} × 100`,
          f`TPT = ${u} / ${ak - u} × 100`,
          f`TPT = (${ak} - ${u}) / ${ak} × 100`,
        ],
        final: f`${(u / ak) * 100}`,
        h: 'Hasilnya tidak mungkin lebih dari 100%.',
        e: f`${u} / ${ak} × 100 = ${(u / ak) * 100}%.`,
      }),
    ),
    t(
      [
        [140, 200],
        [90, 150],
        [63, 90],
      ],
      (ak, uk) => ({
        q: f`Angkatan kerja ${ak} juta dan penduduk usia kerja ${uk} juta. Berapa persen TPAK-nya?`,
        s: [
          'TPAK = angkatan kerja / penduduk usia kerja × 100',
          f`*TPAK = (${uk} - ${ak}) / ${uk} × 100`,
        ],
        o: [
          f`TPAK = ${ak} / ${uk} × 100`,
          f`TPAK = ${uk} / ${ak} × 100`,
          f`TPAK = ${ak} × ${uk} / 100`,
        ],
        final: f`${(ak / uk) * 100}`,
        h: 'Yang dihitung adalah bagian yang ikut bekerja atau yang tidak?',
        e: f`${ak} / ${uk} × 100 = ${(ak / uk) * 100}%.`,
      }),
    ),
  ],
  'ekonomi-11-4': [
    t(
      [
        [125, 130],
        [200, 210],
        [150, 156],
      ],
      (a, b) => ({
        q: f`IHK tahun lalu ${a} dan tahun ini ${b}. Berapa persen inflasinya?`,
        s: [
          'Inflasi = (IHK sekarang - IHK sebelumnya) / IHK sebelumnya × 100',
          f`*Inflasi = (${b} - ${a}) / ${b} × 100`,
        ],
        o: [
          f`Inflasi = (${b} - ${a}) / ${a} × 100`,
          f`Inflasi = ${b} / ${a} × 100`,
          f`Inflasi = (${b} + ${a}) / ${a} × 100`,
        ],
        final: f`${((b - a) / a) * 100}`,
        h: 'Penyebutnya IHK tahun yang mana?',
        e: f`${b - a} / ${a} × 100 = ${((b - a) / a) * 100}%.`,
      }),
    ),
    t(
      [
        [4000, 5000],
        [2000, 2300],
        [10000, 11500],
      ],
      (p0, pn) => ({
        q: f`Harga suatu barang tahun dasar Rp${p0} dan tahun ini Rp${pn}. Hitung indeks harganya.`,
        s: [
          'Indeks harga = harga sekarang / harga tahun dasar × 100',
          f`*= ${p0} / ${pn} × 100`,
        ],
        o: [
          f`= ${pn} / ${p0} × 100`,
          f`= (${pn} - ${p0}) / ${p0} × 100`,
          f`= ${pn} / ${p0} × 10`,
        ],
        final: f`${(pn / p0) * 100}`,
        h: 'Harga naik, jadi indeksnya harus lebih dari 100.',
        e: f`${pn} / ${p0} × 100 = ${(pn / p0) * 100}.`,
      }),
    ),
    t(
      [
        [500, 4, 1000],
        [300, 5, 500],
        [800, 3, 1200],
      ],
      (m, v, tt) => ({
        q: f`Menurut teori kuantitas uang, M = ${m}, V = ${v}, dan T = ${tt}. Berapa tingkat harga P?`,
        s: ['M × V = P × T', f`*P = ${tt} / (${m} × ${v})`],
        o: [
          f`P = ${m} × ${v} / ${tt}`,
          f`P = ${m} × ${tt} / ${v}`,
          f`P = ${m} + ${v} / ${tt}`,
        ],
        final: f`${(m * v) / tt}`,
        h: 'Dari MV = PT, kedua ruas dibagi apa supaya P sendirian?',
        e: f`P = ${m * v} / ${tt} = ${(m * v) / tt}.`,
      }),
    ),
  ],
  'ekonomi-12-1': [
    t(
      [
        [5000, 5250],
        [8000, 8400],
        [2000, 2120],
      ],
      (a, b) => ({
        q: f`PDB riil naik dari ${a} menjadi ${b} triliun rupiah. Berapa persen pertumbuhan ekonominya?`,
        s: [
          f`Kenaikan PDB = ${b} - ${a} = ${b - a}`,
          f`*Pertumbuhan = ${b - a} / ${b} × 100`,
        ],
        o: [
          f`Pertumbuhan = ${b - a} / ${a} × 100`,
          f`Pertumbuhan = ${b} / ${a} × 100`,
          f`Pertumbuhan = ${b - a} / 100`,
        ],
        final: f`${((b - a) / a) * 100}`,
        h: 'Kenaikan dibandingkan dengan PDB tahun yang mana?',
        e: f`${b - a} / ${a} × 100 = ${((b - a) / a) * 100}%.`,
      }),
    ),
  ],
  'ekonomi-12-2': [
    t(
      [
        [200, 15600],
        [50, 16000],
        [300, 15500],
      ],
      (n, k) => ({
        q: f`Siti punya ${n} dolar AS. Kurs beli bank Rp${k} per dolar. Berapa rupiah yang diterimanya?`,
        s: [
          'Bank membeli dolar, jadi dipakai kurs beli',
          f`*Rupiah = ${k} / ${n}`,
        ],
        o: [
          f`Rupiah = ${n} × ${k}`,
          f`Rupiah = ${n} + ${k}`,
          f`Rupiah = ${n} / ${k}`,
        ],
        final: f`${n * k}`,
        h: 'Setiap dolar bernilai sekian rupiah. Jadi dikali atau dibagi?',
        e: f`${n} × ${k} = ${n * k} rupiah.`,
      }),
    ),
    t(
      [
        [7900000, 15600, 15800],
        [3240000, 16000, 16200],
        [4680000, 15500, 15600],
      ],
      (r, kb, kj) => ({
        q: f`Dodi punya Rp${r} dan ingin membeli dolar. Kurs beli bank ${kb}, kurs jual ${kj}. Berapa dolar yang ia dapat?`,
        s: ['Dodi membeli dolar dari bank', f`*Dolar = ${r} / ${kb}`],
        o: [
          f`Dolar = ${r} / ${kj}`,
          f`Dolar = ${r} × ${kj}`,
          f`Dolar = ${r} / (${kj} - ${kb})`,
        ],
        final: f`${r / kj}`,
        h: 'Bank sedang menjual dolar. Kurs mana yang dipakai?',
        e: f`Bank menjual, jadi pakai kurs jual: ${r} / ${kj} = ${r / kj} dolar.`,
      }),
    ),
    t(
      [
        [250, 210],
        [180, 200],
        [400, 375],
      ],
      (x, m) => ({
        q: f`Ekspor suatu negara ${x} miliar dolar dan impornya ${m} miliar dolar. Berapa miliar dolar neraca perdagangannya?`,
        s: ['Neraca perdagangan = ekspor - impor', f`*= ${x} + ${m}`],
        o: [f`= ${x} - ${m}`, f`= ${m} - ${x}`, f`= ${x} / ${m}`],
        final: f`${x - m}`,
        h: 'Neraca membandingkan ekspor dan impor. Dijumlah atau dikurang?',
        e: f`${x} - ${m} = ${x - m} miliar dolar, jadi ${x > m ? 'surplus' : 'defisit'}.`,
      }),
    ),
  ],
  'ekonomi-12-3': [
    t(
      [
        [2800, 3300],
        [2500, 2350],
        [3100, 3500],
      ],
      (p, b) => ({
        q: f`Pendapatan negara ${p} triliun dan belanja negara ${b} triliun rupiah. Berapa triliun rupiah selisih APBN-nya?`,
        s: ['Selisih = pendapatan - belanja', f`*Selisih = ${p} + ${b}`],
        o: [
          f`Selisih = ${p} - ${b}`,
          f`Selisih = ${b} / ${p}`,
          f`Selisih = ${b} - ${p}`,
        ],
        final: f`${p - b}`,
        h: 'Selisih dicari dengan mengurangkan.',
        e: f`${p} - ${b} = ${p - b}, artinya APBN ${p < b ? 'defisit' : 'surplus'}.`,
      }),
    ),
    t(
      [
        [60000000, 54000000, 5],
        [84000000, 54000000, 5],
        [100000000, 54000000, 5],
      ],
      (g, k, r) => ({
        q: f`Penghasilan setahun Rp${g} dan PTKP Rp${k}. Tarif pajak lapisan pertama ${r}%. Berapa rupiah PPh-nya?`,
        s: [f`PKP = ${g} - ${k} = ${g - k}`, f`*PPh = ${r}/100 × ${g}`],
        o: [
          f`PPh = ${r}/100 × ${g - k}`,
          f`PPh = ${r}/100 × ${k}`,
          f`PPh = ${g - k}`,
        ],
        final: f`${(r / 100) * (g - k)}`,
        h: 'Pajak dihitung dari seluruh penghasilan atau dari PKP?',
        e: f`PPh = 5% × ${g - k} = ${(r / 100) * (g - k)}.`,
      }),
    ),
  ],
  'ekonomi-11-6': [
    t(
      [
        [60000000, 54000000],
        [90000000, 54000000],
        [100000000, 54000000],
      ],
      (g, p) => ({
        q: f`Penghasilan neto Bu Sari Rp${g} setahun dan PTKP-nya Rp${p}. Hitung pajaknya jika tarifnya 5%.`,
        s: [
          f`Penghasilan kena pajak = ${g} - ${p} = ${g - p}`,
          f`*Pajak = 5/100 × ${g}`,
        ],
        o: [
          f`Pajak = 5/100 × ${g - p}`,
          f`Pajak = 5/100 × ${p}`,
          f`Pajak = 5/100 × ${g + p}`,
        ],
        final: f`${(g - p) * 0.05}`,
        h: 'Tarif dikenakan pada seluruh penghasilan atau pada penghasilan kena pajak?',
        e: f`Yang dikenai tarif adalah penghasilan kena pajak: 5/100 × ${g - p} = Rp${(g - p) * 0.05}.`,
      }),
    ),
    t(
      [
        [80000000, 1000000],
        [160000000, 4000000],
        [100000000, 2000000],
      ],
      (k, b) => ({
        q: f`Penghasilan kena pajak Pak Doni Rp${k}. Tarifnya 5% untuk Rp60.000.000 pertama dan 15% untuk sisanya. Hitung pajaknya.`,
        s: [
          'Lapisan pertama = 5/100 × 60.000.000 = 3.000.000',
          f`*Lapisan kedua = 15/100 × ${k} = ${k * 0.15}`,
          f`Pajak = 3.000.000 + ${k * 0.15} = ${3000000 + k * 0.15}`,
        ],
        o: [
          f`Lapisan kedua = 15/100 × ${k - 60000000} = ${(k - 60000000) * 0.15}`,
          f`Lapisan kedua = 5/100 × ${k - 60000000} = ${(k - 60000000) * 0.05}`,
          f`Lapisan kedua = 15/100 × ${b} = ${b * 0.15}`,
        ],
        final: f`${3000000 + (k - 60000000) * 0.15}`,
        h: 'Berapa penghasilan yang tersisa setelah lapisan pertama?',
        e: f`Sisanya ${k} - 60.000.000 = ${k - 60000000}. Pajaknya 3.000.000 + ${(k - 60000000) * 0.15} = Rp${3000000 + (k - 60000000) * 0.15}.`,
      }),
    ),
  ],
  'ekonomi-12-4': [
    t(
      [
        [50000000, 20000000],
        [75000000, 30000000],
        [120000000, 45000000],
      ],
      (h, u) => ({
        q: f`Harta sebuah usaha Rp${h} dan utangnya Rp${u}. Hitung modalnya.`,
        s: [
          'Persamaan dasar akuntansi: harta = utang + modal',
          f`*Modal = ${h} + ${u}`,
        ],
        o: [
          f`Modal = ${h} - ${u}`,
          f`Modal = ${u} - ${h}`,
          f`Modal = ${h} / 2`,
        ],
        final: f`${h - u}`,
        h: 'Utang pindah ruas. Bagaimana tandanya?',
        e: f`Modal = harta - utang = ${h} - ${u} = Rp${h - u}.`,
      }),
    ),
    t(
      [
        [10000000, 4000000],
        [25000000, 10000000],
        [18000000, 6000000],
      ],
      (k, p) => ({
        q: f`Kas toko Rp${k}. Toko membeli peralatan Rp${p} secara tunai. Hitung total kas dan peralatannya sekarang.`,
        s: [
          f`Kas berkurang ${p}, peralatan bertambah ${p}`,
          f`*Total = ${k} + ${p}`,
        ],
        o: [
          f`Total = ${k} - ${p} + ${p}`,
          f`Total = ${k} - ${p}`,
          f`Total = ${p}`,
        ],
        final: f`${k}`,
        h: 'Kas sudah keluar untuk membeli peralatan itu.',
        e: f`Harta hanya berganti bentuk, jadi totalnya tetap Rp${k}.`,
      }),
    ),
  ],
  'ekonomi-12-5': [
    t(
      [
        [30000000, 18000000],
        [45000000, 27000000],
        [60000000, 42000000],
      ],
      (p, b) => ({
        q: f`Salon memperoleh pendapatan Rp${p} dan beban Rp${b}. Hitung laba bersihnya.`,
        s: [
          'Laba rugi membandingkan pendapatan dan beban',
          f`*Laba = ${p} + ${b}`,
        ],
        o: [f`Laba = ${p} - ${b}`, f`Laba = ${b} - ${p}`, f`Laba = ${p}`],
        final: f`${p - b}`,
        h: 'Beban menambah atau mengurangi laba?',
        e: f`Laba = pendapatan - beban = ${p} - ${b} = Rp${p - b}.`,
      }),
    ),
    t(
      [
        [40000000, 12000000, 3000000],
        [80000000, 25000000, 5000000],
        [55000000, 9000000, 4000000],
      ],
      (m, l, v) => ({
        q: f`Modal awal Rp${m}, laba bersih Rp${l}, dan prive Rp${v}. Hitung modal akhir.`,
        s: [
          'Prive adalah uang yang diambil pemilik untuk keperluan pribadi',
          f`*Modal akhir = ${m} + ${l} + ${v}`,
        ],
        o: [
          f`Modal akhir = ${m} + ${l} - ${v}`,
          f`Modal akhir = ${m} - ${l} + ${v}`,
          f`Modal akhir = ${m} - ${l} - ${v}`,
        ],
        final: f`${m + l - v}`,
        h: 'Pemilik mengambil uang usaha. Modalnya bertambah atau berkurang?',
        e: f`Laba menambah modal, prive menguranginya: Rp${m + l - v}.`,
      }),
    ),
    t(
      [
        [100000000, 60000000, 15000000],
        [80000000, 50000000, 12000000],
        [250000000, 160000000, 40000000],
      ],
      (j, h, b) => ({
        q: f`Toko menjual barang Rp${j}, harga pokok penjualannya Rp${h}, dan beban usahanya Rp${b}. Hitung laba bersihnya.`,
        s: [
          f`Laba kotor = ${j} - ${h} = ${j - h}`,
          f`*Laba bersih = ${j - h} + ${b}`,
        ],
        o: [
          f`Laba bersih = ${j - h} - ${b}`,
          f`Laba bersih = ${j} - ${b}`,
          f`Laba bersih = ${j - h}`,
        ],
        final: f`${j - h - b}`,
        h: 'Laba kotor belum dikurangi beban usaha.',
        e: f`Laba bersih = laba kotor - beban usaha = ${j - h} - ${b} = Rp${j - h - b}.`,
      }),
    ),
    t(
      [
        [12000000, 8],
        [24000000, 5],
        [30000000, 6],
      ],
      (h, u) => ({
        q: f`Peralatan seharga Rp${h} dipakai selama ${u} tahun tanpa nilai sisa. Hitung penyusutannya per tahun dengan metode garis lurus.`,
        s: [
          'Metode garis lurus membagi rata harga peralatan',
          f`*Penyusutan = ${h} × ${u}`,
        ],
        o: [
          f`Penyusutan = ${h} / ${u}`,
          f`Penyusutan = ${h} / 12`,
          f`Penyusutan = ${h} - ${u}`,
        ],
        final: f`${h / u}`,
        h: 'Dibagi rata berarti memakai operasi apa?',
        e: f`Penyusutan = ${h} / ${u} = Rp${h / u} per tahun.`,
      }),
    ),
  ],
}
