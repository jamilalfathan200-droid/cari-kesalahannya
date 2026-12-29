import { f, t, type Template } from '../build'

/** Reaction with wrong coefficients that the student has to balance. */
const balance = (
  rows: [string, string, string, string, string, string, string][],
): Template =>
  t(rows, (raw, wrong, right, o1, o2, h, e) => ({
    q: `Setarakan reaksi ${raw}.`,
    s: ['Jumlah atom setiap unsur di kiri dan kanan harus sama', `*${wrong}`],
    o: [right, o1, o2],
    h,
    e,
    m: 'unbalanced',
  }))

export const kimia: Record<string, Template[]> = {
  'kimia-7-1': [
    t(
      [
        [200, 100],
        [54, 20],
        [156, 20],
      ],
      (m, v) => ({
        q: f`Benda bermassa ${m} gram mempunyai volume ${v} cm³. Berapa g/cm³ massa jenisnya?`,
        s: ['Massa jenis = massa / volume', f`*ρ = ${v} / ${m}`],
        o: [f`ρ = ${m} / ${v}`, f`ρ = ${m} × ${v}`, f`ρ = ${m} - ${v}`],
        final: f`${m / v}`,
        h: 'Lihat rumusnya: mana yang dibagi, massa atau volume?',
        e: f`ρ = ${m} / ${v} = ${m / v} g/cm³.`,
      }),
    ),
    t(
      [
        [2.7, 50],
        [7.8, 10],
        [0.8, 250],
      ],
      (p, v) => ({
        q: f`Massa jenis suatu zat ${p} g/cm³ dan volumenya ${v} cm³. Berapa gram massanya?`,
        s: ['ρ = m / V', f`*m = ${v} / ${p}`],
        o: [f`m = ${p} × ${v}`, f`m = ${p} / ${v}`, f`m = ${v} - ${p}`],
        final: f`${p * v}`,
        h: 'Dari ρ = m / V, kedua ruas dikali apa supaya m sendirian?',
        e: f`m = ρ × V = ${p} × ${v} = ${p * v} gram.`,
      }),
    ),
  ],
  'kimia-9-1': [
    balance([
      [
        'H₂ + O₂ → H₂O',
        'H₂ + O₂ → 2H₂O',
        '2H₂ + O₂ → 2H₂O',
        'H₂ + 2O₂ → 2H₂O',
        '2H₂ + 2O₂ → 2H₂O',
        'Hitung atom H di kiri dan di kanan.',
        'Di kanan ada 4 atom H, jadi H₂ perlu koefisien 2.',
      ],
      [
        'Mg + O₂ → MgO',
        'Mg + O₂ → 2MgO',
        '2Mg + O₂ → 2MgO',
        'Mg + 2O₂ → 2MgO',
        '2Mg + O₂ → MgO',
        'Hitung atom Mg di kiri dan di kanan.',
        'Di kanan ada 2 atom Mg, jadi Mg di kiri perlu koefisien 2.',
      ],
      [
        'N₂ + H₂ → NH₃',
        'N₂ + H₂ → 2NH₃',
        'N₂ + 3H₂ → 2NH₃',
        'N₂ + 2H₂ → 2NH₃',
        '2N₂ + 3H₂ → 2NH₃',
        'Berapa atom H dalam 2NH₃?',
        '2NH₃ punya 6 atom H, jadi H₂ perlu koefisien 3.',
      ],
    ]),
    t(
      [
        [12, 32],
        [24, 16],
        [56, 32],
      ],
      (a, b) => ({
        q: f`Zat A ${a} gram tepat habis bereaksi dengan zat B ${b} gram di wadah tertutup. Berapa gram hasil reaksinya?`,
        s: [
          'Massa sebelum dan sesudah reaksi sama',
          f`*Massa hasil = ${b} - ${a}`,
        ],
        o: [
          f`Massa hasil = ${a} + ${b}`,
          f`Massa hasil = ${a} × ${b}`,
          f`Massa hasil = ${b} / ${a}`,
        ],
        final: f`${a + b}`,
        h: 'Apakah ada zat yang hilang dari wadah tertutup?',
        e: f`Hukum kekekalan massa: ${a} + ${b} = ${a + b} gram.`,
      }),
    ),
  ],
  'kimia-10-2': [
    t(
      [
        [8, 6, 14],
        [23, 35, 58],
        [40, 16, 56],
      ],
      (a, b, c) => ({
        q: f`Zat X ${a} gram bereaksi habis dengan zat Y ${b} gram. Berapa gram senyawa yang terbentuk?`,
        s: [
          'Hukum Lavoisier: massa total tetap',
          f`*Massa senyawa = ${a} × ${b}`,
        ],
        o: [
          f`Massa senyawa = ${a} + ${b}`,
          f`Massa senyawa = ${Math.max(a, b)} - ${Math.min(a, b)}`,
          f`Massa senyawa = ${a} / ${b}`,
        ],
        final: f`${c}`,
        h: 'Massa total tetap. Kedua massa itu diapakan?',
        e: f`${a} + ${b} = ${c} gram.`,
      }),
    ),
    t(
      [
        [3, 4, 12, 'Karbon', 'oksigen'],
        [7, 4, 21, 'Besi', 'belerang'],
        [2, 16, 5, 'Hidrogen', 'oksigen'],
      ],
      (a, b, m, x, y) => ({
        q: f`${x} dan ${y} selalu bergabung dengan perbandingan massa ${a} : ${b}. Berapa gram ${y} yang bereaksi dengan ${m} gram ${x.toLowerCase()}?`,
        s: [f`${x} : ${y} = ${a} : ${b}`, f`*Massa ${y} = ${a} / ${b} × ${m}`],
        o: [
          f`Massa ${y} = ${b} / ${a} × ${m}`,
          f`Massa ${y} = ${m} + ${b}`,
          f`Massa ${y} = ${a} × ${b} × ${m}`,
        ],
        final: f`${(b / a) * m}`,
        h: f`Massa ${y} adalah berapa bagian dari massa ${x.toLowerCase()}?`,
        e: f`Hukum Proust: ${b}/${a} × ${m} = ${(b / a) * m} gram.`,
      }),
    ),
    t(
      [
        [32, 'S', 'SO₂', 'SO₃', 32, 48],
        [14, 'N', 'NO', 'NO₂', 16, 32],
        [12, 'C', 'CO', 'CO₂', 16, 32],
      ],
      (m, u, p, q2, a, b) => ({
        q: f`Dalam ${p} terdapat ${a} g oksigen untuk ${m} g ${u}. Dalam ${q2} terdapat ${b} g oksigen untuk ${m} g ${u}. Tentukan perbandingan massa oksigennya.`,
        s: [
          f`Massa ${u} dibuat sama, yaitu ${m} g`,
          f`*O pada ${p} : O pada ${q2} = ${b} : ${a} = ${b / 16} : ${a / 16}`,
        ],
        o: [
          f`O pada ${p} : O pada ${q2} = ${a} : ${b} = ${a / 16} : ${b / 16}`,
          f`O pada ${p} : O pada ${q2} = ${a} : ${a} = 1 : 1`,
          f`O pada ${p} : O pada ${q2} = ${m} : ${a + b}`,
        ],
        h: f`Zat yang disebut lebih dulu adalah ${p}. Berapa oksigennya?`,
        e: f`Hukum Dalton: perbandingannya ${a / 16} : ${b / 16}, bilangan bulat sederhana.`,
      }),
    ),
    t(
      [
        [2, 1, 10, 'H₂', 'O₂', 'H₂O'],
        [3, 1, 12, 'H₂', 'N₂', 'NH₃'],
        [2, 1, 6, 'CO', 'O₂', 'CO₂'],
      ],
      (a, b, v, x, y, z) => ({
        q: f`Pada reaksi ${a}${x} + ${y} → 2${z}, berapa liter ${y} yang bereaksi dengan ${v} liter ${x}? (suhu dan tekanan sama)`,
        s: [
          'Perbandingan volume gas = perbandingan koefisien',
          f`*V ${y} = ${a} / ${b} × ${v}`,
        ],
        o: [
          f`V ${y} = ${b} / ${a} × ${v}`,
          f`V ${y} = ${v} - ${a}`,
          f`V ${y} = ${v} + ${b}`,
        ],
        h: f`Koefisien ${y} lebih kecil daripada ${x}. Volumenya bagaimana?`,
        e: f`Hukum Gay-Lussac: V ${y} = ${b}/${a} × ${v} = ${(b / a) * v} liter.`,
        m: 'mole_calc',
      }),
    ),
    balance([
      [
        'Al + O₂ → Al₂O₃',
        '2Al + 3O₂ → Al₂O₃',
        '4Al + 3O₂ → 2Al₂O₃',
        '2Al + 3O₂ → 2Al₂O₃',
        '4Al + 2O₂ → 2Al₂O₃',
        'Hitung atom O di kiri dan di kanan.',
        '6 atom O di kiri memerlukan 2Al₂O₃, lalu Al menjadi 4.',
      ],
      [
        'CH₄ + O₂ → CO₂ + H₂O',
        'CH₄ + O₂ → CO₂ + 2H₂O',
        'CH₄ + 2O₂ → CO₂ + 2H₂O',
        'CH₄ + 3O₂ → CO₂ + 2H₂O',
        '2CH₄ + 2O₂ → CO₂ + 2H₂O',
        'Berapa jumlah atom O di kanan?',
        'Di kanan ada 2 + 2 = 4 atom O, jadi O₂ perlu koefisien 2.',
      ],
      [
        'Fe + O₂ → Fe₂O₃',
        '2Fe + O₂ → Fe₂O₃',
        '4Fe + 3O₂ → 2Fe₂O₃',
        '2Fe + 3O₂ → 2Fe₂O₃',
        '4Fe + O₂ → 2Fe₂O₃',
        'Cari kelipatan persekutuan dari 2 dan 3 untuk atom O.',
        'Atom O disamakan menjadi 6: 3O₂ dan 2Fe₂O₃, lalu 4Fe.',
      ],
    ]),
  ],
  'kimia-10-3': [
    t(
      [
        [11, 23, 'Na'],
        [17, 35, 'Cl'],
        [26, 56, 'Fe'],
      ],
      (Z, A, x) => ({
        q: f`Atom ${x} punya nomor atom ${Z} dan nomor massa ${A}. Berapa jumlah neutronnya?`,
        s: [f`Jumlah proton = ${Z}`, f`*Jumlah neutron = ${A} + ${Z}`],
        o: [
          f`Jumlah neutron = ${A} - ${Z}`,
          f`Jumlah neutron = ${A}`,
          f`Jumlah neutron = ${Z}`,
        ],
        final: f`${A - Z}`,
        h: 'Nomor massa adalah jumlah proton dan neutron.',
        e: f`Neutron = ${A} - ${Z} = ${A - Z}.`,
      }),
    ),
    t(
      [
        [12, 24, 2, 'Mg', '²⁺'],
        [13, 27, 3, 'Al', '³⁺'],
        [19, 39, 1, 'K', '⁺'],
      ],
      (Z, A, q, x, sgn) => ({
        q: f`Ion ${x}${sgn} berasal dari atom bernomor atom ${Z} dan bernomor massa ${A}. Berapa jumlah elektronnya?`,
        s: [
          f`Muatan positif berarti atom melepas ${q} elektron`,
          f`*Elektron = ${Z} + ${q}`,
        ],
        o: [
          f`Elektron = ${Z} - ${q}`,
          f`Elektron = ${A} - ${q}`,
          f`Elektron = ${Z}`,
        ],
        final: f`${Z - q}`,
        h: 'Atom yang melepas elektron, elektronnya bertambah atau berkurang?',
        e: f`Elektron = ${Z} - ${q} = ${Z - q}.`,
      }),
    ),
    t(
      [
        [17, 'Cl', '2, 8, 7', '2, 7, 8', '8, 8, 1', '2, 8, 8'],
        [11, 'Na', '2, 8, 1', '2, 7, 2', '8, 2, 1', '3, 8'],
        [20, 'Ca', '2, 8, 8, 2', '2, 8, 10', '8, 8, 4', '2, 18'],
      ],
      (Z, x, ok, w, o1, o2) => ({
        q: `Tulis konfigurasi elektron ${x} (nomor atom ${Z}) menurut Bohr.`,
        s: ['Isi kulit K, lalu L, lalu M', `*Konfigurasi = ${w}`],
        o: [
          `Konfigurasi = ${ok}`,
          `Konfigurasi = ${o1}`,
          `Konfigurasi = ${o2}`,
        ],
        h: 'Kulit K maksimum 2. Kulit L maksimum 8 dan harus penuh sebelum pindah.',
        e: `Urutan yang benar ${ok}, jumlahnya ${Z} elektron.`,
      }),
    ),
    t(
      [
        [75, 35, 37, 35.5, 'klorin'],
        [80, 10, 11, 10.2, 'unsur X'],
        [90, 20, 22, 20.2, 'unsur Y'],
      ],
      (p, a, b, r, x) => ({
        q: f`${x[0].toUpperCase() + x.slice(1)} terdiri atas ${p}% isotop bermassa ${a} dan ${100 - p}% isotop bermassa ${b}. Hitung massa atom relatifnya.`,
        s: ['Ar = rata-rata menurut kelimpahannya', f`*Ar = (${a} + ${b}) / 2`],
        o: [
          f`Ar = (${p} × ${a} + ${100 - p} × ${b}) / 100`,
          f`Ar = (${100 - p} × ${a} + ${p} × ${b}) / 100`,
          f`Ar = (${p} × ${a} + ${100 - p} × ${b}) / 2`,
        ],
        final: f`${r}`,
        h: 'Apakah kedua isotop sama banyaknya di alam?',
        e: f`Kelimpahan ikut dihitung: (${p * a} + ${(100 - p) * b}) / 100 = ${r}.`,
      }),
    ),
  ],
  'kimia-11-3': [
    t(
      [
        [36, 18, 'H₂O'],
        [22, 44, 'CO₂'],
        [80, 40, 'NaOH'],
      ],
      (m, mr, x) => ({
        q: f`Berapa mol ${x} dalam ${m} gram? (Mr = ${mr})`,
        s: ['n = m / Mr', f`*n = ${m} × ${mr}`],
        o: [f`n = ${m} / ${mr}`, f`n = ${mr} / ${m}`, f`n = ${m} + ${mr}`],
        final: f`${m / mr}`,
        h: 'Lihat lagi rumus mol di langkah pertama.',
        e: f`n = ${m} / ${mr} = ${m / mr} mol.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [0.5, 'O₂'],
        [2, 'CO₂'],
        [0.25, 'N₂'],
      ],
      (n, x) => ({
        q: f`Berapa liter volume ${n} mol gas ${x} pada keadaan STP?`,
        s: ['Volume molar gas pada STP = 22,4 L/mol', f`*V = ${n} / 22,4`],
        o: [f`V = ${n} × 22,4`, f`V = 22,4 / ${n}`, f`V = ${n} + 22,4`],
        final: f`${n * 22.4}`,
        h: '1 mol gas = 22,4 L. Beberapa mol dikali atau dibagi?',
        e: f`V = ${n} × 22,4 = ${n * 22.4} L.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [4, 0.5],
        [1, 0.25],
        [6, 2],
      ],
      (n, v) => ({
        q: f`Sebanyak ${n} mol zat dilarutkan hingga volumenya ${v} L. Berapa M konsentrasinya?`,
        s: ['M = n / V', f`*M = ${n} × ${v}`],
        o: [f`M = ${n} / ${v}`, f`M = ${v} / ${n}`, f`M = ${n} - ${v}`],
        final: f`${n / v}`,
        h: 'Molaritas = banyak mol di setiap liter larutan.',
        e: f`M = ${n} / ${v} = ${n / v} M.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [3, 'N₂ + 3H₂ → 2NH₃', 'H₂', 'NH₃', 3, 2],
        [4, '2H₂ + O₂ → 2H₂O', 'H₂', 'O₂', 2, 1],
        [6, '2KClO₃ → 2KCl + 3O₂', 'KClO₃', 'O₂', 2, 3],
      ],
      (n, rx, a, b, ca, cb) => ({
        q: f`Pada reaksi ${rx}, berapa mol ${b} yang setara dengan ${n} mol ${a}?`,
        s: [
          'Perbandingan mol = perbandingan koefisien',
          f`*n ${b} = ${ca} / ${cb} × ${n}`,
        ],
        o: [
          f`n ${b} = ${cb} / ${ca} × ${n}`,
          f`n ${b} = ${n} + ${cb}`,
          f`n ${b} = ${ca} × ${cb} × ${n}`,
        ],
        h: f`Yang dicari ${b}, jadi koefisien ${b} berada di pembilang atau penyebut?`,
        e: f`n ${b} = ${cb}/${ca} × ${n} = ${(cb / ca) * n} mol.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [2, 4],
        [3, 6],
        [1, 2.4],
      ],
      (a, b) => ({
        q: f`Reaksi N₂ + 3H₂ → 2NH₃ dimulai dengan ${a} mol N₂ dan ${b} mol H₂. Tentukan pereaksi pembatasnya.`,
        s: [
          f`N₂: ${a} / 1 = ${a}`,
          f`*H₂: ${b} / 1 = ${b}`,
          'Hasil bagi yang terkecil adalah pembatas',
        ],
        o: [f`H₂: ${b} / 3`, f`H₂: ${b} × 3`, f`H₂: ${b} / 2`],
        h: 'Mol setiap zat dibagi koefisiennya. Berapa koefisien H₂?',
        e: f`Koefisien H₂ adalah 3, jadi hasil baginya lebih kecil dari ${a}. H₂ pembatasnya.`,
        m: 'mole_calc',
      }),
    ),
  ],
  'kimia-11-5': [
    t(
      [
        [200, 10],
        [500, 6],
        [100, 20],
      ],
      (m, dt) => ({
        q: f`Larutan ${m} gram naik suhunya ${dt} °C saat zat dilarutkan. Berapa J kalor yang diserap larutan? (c = 4,2 J/g°C)`,
        s: ['q = m × c × ΔT', f`*q = ${m} × 4,2 / ${dt}`],
        o: [f`q = ${m} × 4,2 × ${dt}`, f`q = ${m} × ${dt}`, f`q = 4,2 × ${dt}`],
        final: f`${m * 4.2 * dt}`,
        h: 'Kenaikan suhu yang lebih besar berarti kalor lebih banyak.',
        e: f`q = ${m} × 4,2 × ${dt} = ${m * 4.2 * dt} J.`,
      }),
    ),
    t(
      [
        [-394, -111],
        [-286, -242],
        [-297, -396],
      ],
      (a, b) => ({
        q: f`Reaksi mengubah zat P (ΔHf = ${b} kJ/mol) menjadi zat Q (ΔHf = ${a} kJ/mol) dengan koefisien 1. Berapa kJ ΔH reaksinya?`,
        s: ['ΔH = ΔHf hasil - ΔHf pereaksi', f`*ΔH = ${b} - (${a})`],
        o: [f`ΔH = ${a} - (${b})`, f`ΔH = ${a} + (${b})`, f`ΔH = ${a}`],
        final: f`${a - b}`,
        h: 'Mana hasil reaksi dan mana pereaksi?',
        e: f`Q adalah hasil: ${a} - (${b}) = ${a - b} kJ.`,
      }),
    ),
    t(
      [
        [2, -286],
        [0.5, -890],
        [3, -394],
      ],
      (n, h) => ({
        q: f`Pembakaran 1 mol suatu zat mempunyai ΔH = ${h} kJ. Berapa kJ ΔH untuk ${n} mol?`,
        s: ['ΔH sebanding dengan jumlah mol', f`*ΔH = ${h} / ${n}`],
        o: [f`ΔH = ${n} × (${h})`, f`ΔH = ${n} + (${h})`, f`ΔH = ${h}`],
        final: f`${n * h}`,
        h: 'Zat yang dibakar lebih banyak melepas kalor lebih banyak atau lebih sedikit?',
        e: f`ΔH = ${n} × (${h}) = ${n * h} kJ.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [436, 243, 431],
        [436, 193, 366],
        [436, 151, 299],
      ],
      (a, b, c) => ({
        q: f`Reaksi H₂ + X₂ → 2HX. Energi ikatan H-H = ${a}, X-X = ${b}, H-X = ${c} kJ/mol. Berapa kJ ΔH reaksinya?`,
        s: [
          'ΔH = energi ikatan yang putus - energi ikatan yang terbentuk',
          f`*ΔH = (${a} + ${b}) - ${c}`,
        ],
        o: [
          f`ΔH = (${a} + ${b}) - 2 × ${c}`,
          f`ΔH = 2 × ${c} - (${a} + ${b})`,
          f`ΔH = (${a} + ${b}) + 2 × ${c}`,
        ],
        final: f`${a + b - 2 * c}`,
        h: 'Berapa ikatan H-X yang terbentuk pada 2HX?',
        e: f`Ada 2 ikatan H-X: ${a + b} - ${2 * c} = ${a + b - 2 * c} kJ.`,
      }),
    ),
  ],
  'kimia-11-6': [
    t(
      [
        [0.8, 0.2, 30],
        [1, 0.4, 20],
        [0.5, 0.1, 40],
      ],
      (a, b, s) => ({
        q: f`Konsentrasi pereaksi turun dari ${a} M menjadi ${b} M dalam ${s} s. Berapa M/s laju rata-ratanya?`,
        s: [f`Pengurangan = ${a} - ${b} = ${a - b} M`, f`*v = ${a - b} × ${s}`],
        o: [f`v = ${a - b} / ${s}`, f`v = ${s} / ${a - b}`, f`v = ${a} / ${s}`],
        final: f`${(a - b) / s}`,
        h: 'Laju adalah perubahan konsentrasi setiap sekon.',
        e: f`v = ${a - b} / ${s} = ${(a - b) / s} M/s.`,
      }),
    ),
    t(
      [
        [4, 2],
        [3, 2],
        [2, 3],
      ],
      (k, n) => ({
        q: f`Reaksi berorde ${n} terhadap A. Konsentrasi A dijadikan ${k} kali. Lajunya menjadi berapa kali?`,
        s: [
          f`v sebanding dengan [A] pangkat ${n}`,
          f`*Laju menjadi ${k} × ${n} kali`,
        ],
        o: [
          f`Laju menjadi ${k ** n} kali`,
          f`Laju menjadi ${k + n} kali`,
          f`Laju menjadi 1/${k ** n} kali`,
        ],
        h: f`Hitung ${k} pangkat ${n}, bukan perkalian.`,
        e: f`${k} pangkat ${n} = ${k ** n}, jadi lajunya ${k ** n} kali.`,
      }),
    ),
    t(
      [
        [20, 50, 2, 8],
        [30, 70, 3, 81],
        [25, 45, 3, 9],
      ],
      (a, b, k, r) => ({
        q: f`Laju reaksi menjadi ${k} kali setiap suhu naik 10 °C. Dari ${a} °C ke ${b} °C, lajunya menjadi berapa kali?`,
        s: [
          f`Banyak kenaikan = (${b} - ${a}) / 10 = ${(b - a) / 10}`,
          f`*Laju menjadi ${k} × ${(b - a) / 10} = ${(k * (b - a)) / 10} kali`,
        ],
        o: [
          f`Laju menjadi ${r} kali`,
          f`Laju menjadi ${b - a} kali`,
          f`Laju menjadi 1/${r} kali`,
        ],
        h: 'Setiap kenaikan 10 °C dikalikan lagi. Itu pangkat atau perkalian biasa?',
        e: f`${k} dikalikan sebanyak ${(b - a) / 10} kali: ${r} kali lebih cepat.`,
      }),
    ),
  ],
  'kimia-11-7': [
    t(
      [
        ['N₂ + 3H₂ ⇌ 2NH₃', '[NH₃]²', '[N₂][H₂]³'],
        ['H₂ + I₂ ⇌ 2HI', '[HI]²', '[H₂][I₂]'],
        ['2SO₂ + O₂ ⇌ 2SO₃', '[SO₃]²', '[SO₂]²[O₂]'],
      ],
      (rx, a, b) => ({
        q: `Tulis rumus Kc untuk ${rx} (semua gas).`,
        s: ['Konsentrasi dipangkatkan koefisiennya', `*Kc = ${b} / ${a}`],
        o: [`Kc = ${a} / ${b}`, `Kc = ${a} × ${b}`, `Kc = ${a} + ${b}`],
        h: 'Hasil reaksi berada di pembilang atau penyebut?',
        e: `Hasil reaksi dibagi pereaksi: Kc = ${a} / ${b}.`,
      }),
    ),
    t(
      [
        [0.4, 0.2, 0.1, 8],
        [0.6, 0.3, 0.2, 6],
        [0.9, 0.3, 0.3, 9],
      ],
      (h, a, b, k) => ({
        q: f`Pada A + B ⇌ 2C, saat setimbang [A] = ${a}, [B] = ${b}, [C] = ${h} M. Hitung Kc.`,
        s: ['Kc = [C]² / ([A][B])', f`*Kc = ${h} / (${a} × ${b})`],
        o: [
          f`Kc = ${h}² / (${a} × ${b})`,
          f`Kc = (${a} × ${b}) / ${h}²`,
          f`Kc = 2 × ${h} / (${a} × ${b})`,
        ],
        final: f`${k}`,
        h: 'Koefisien C adalah 2. Sudah dipangkatkan?',
        e: f`[C]² = ${h * h}, dibagi ${a * b} menghasilkan ${k}.`,
      }),
    ),
    t(
      [
        [4, 0.082, 500],
        [0.5, 0.082, 400],
        [2, 0.082, 300],
      ],
      (kc, R, T) => ({
        q: f`Untuk reaksi dengan Δn = 1, Kc = ${kc} pada ${T} K. Hitung Kp. (R = 0,082)`,
        s: ['Kp = Kc × (RT)^Δn', f`*Kp = ${kc} / (${R} × ${T})`],
        o: [
          f`Kp = ${kc} × ${R} × ${T}`,
          f`Kp = ${R} × ${T} / ${kc}`,
          f`Kp = ${kc} + ${R} × ${T}`,
        ],
        final: f`${kc * R * T}`,
        h: 'Δn positif berarti RT dikali atau dibagi?',
        e: f`Kp = ${kc} × ${R * T} = ${kc * R * T}.`,
      }),
    ),
  ],
  'kimia-12-1': [
    t(
      [
        [0.1, 1],
        [0.01, 2],
        [0.001, 3],
      ],
      (c, p) => ({
        q: f`Berapa pH larutan HCl ${c} M? (asam kuat bervalensi 1)`,
        s: [f`[H⁺] = ${c} M`, f`*pH = 14 - ${p} = ${14 - p}`],
        o: [
          f`pH = -log ${c} = ${p}`,
          f`pH = ${c}`,
          f`pH = 7 - ${p} = ${7 - p}`,
        ],
        h: 'Rumus 14 dikurangi dipakai untuk asam atau basa?',
        e: f`pH = -log [H⁺] = ${p}. HCl asam, jadi pH-nya di bawah 7.`,
      }),
    ),
    t(
      [
        [0.1, 1],
        [0.01, 2],
        [0.001, 3],
      ],
      (c, p) => ({
        q: f`Berapa pH larutan NaOH ${c} M? (basa kuat bervalensi 1)`,
        s: [f`pOH = -log ${c} = ${p}`, f`*pH = ${p}`],
        o: [f`pH = 14 - ${p}`, f`pH = 14 + ${p}`, f`pH = 7 - ${p}`],
        final: f`${14 - p}`,
        h: 'Yang dihitung baru pOH. Bagaimana hubungan pH dan pOH?',
        e: f`pH = 14 - pOH = 14 - ${p} = ${14 - p}.`,
      }),
    ),
    t(
      [
        [25, 0.2, 50],
        [40, 0.1, 20],
        [30, 0.5, 100],
      ],
      (va, ma, vb) => ({
        q: f`Titrasi ${vb} mL NaOH memerlukan ${va} mL HCl ${ma} M. Berapa M konsentrasi NaOH?`,
        s: ['Ma × Va = Mb × Vb', f`*Mb = ${ma} × ${vb} / ${va}`],
        o: [
          f`Mb = ${ma} × ${va} / ${vb}`,
          f`Mb = ${va} / (${ma} × ${vb})`,
          f`Mb = ${ma} × ${va} × ${vb}`,
        ],
        final: f`${(ma * va) / vb}`,
        h: 'Dari rumus itu, Mb didapat dengan membagi oleh volume yang mana?',
        e: f`Mb = ${ma} × ${va} / ${vb} = ${(ma * va) / vb} M.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [0.5, 0.52],
        [2, 0.52],
        [1.5, 0.52],
      ],
      (m, kb) => ({
        q: f`Larutan urea (nonelektrolit) punya molalitas ${m} m. Berapa °C kenaikan titik didihnya? (Kb air = 0,52)`,
        s: ['ΔTb = m × Kb', f`*ΔTb = ${m} / ${kb}`],
        o: [
          f`ΔTb = ${m} × ${kb}`,
          f`ΔTb = ${kb} / ${m}`,
          f`ΔTb = ${m} × ${kb} × 2`,
        ],
        final: f`${m * kb}`,
        h: 'Larutan lebih pekat, kenaikannya lebih besar. Dikali atau dibagi?',
        e: f`ΔTb = ${m} × ${kb} = ${m * kb} °C. Faktor i = 1 karena urea tidak terionisasi.`,
      }),
    ),
  ],
  'kimia-12-2': [
    t(
      [
        [0.34, -0.76, 'Cu', 'Zn'],
        [0.8, -0.76, 'Ag', 'Zn'],
        [0.8, 0.34, 'Ag', 'Cu'],
      ],
      (k, a, x, y) => ({
        q: f`Sel volta memakai elektrode ${x} (E° = ${k} V) dan ${y} (E° = ${a} V). Berapa V potensial selnya?`,
        s: [f`Katode ${x}, anode ${y}`, f`*E°sel = ${k} + (${a})`],
        o: [
          f`E°sel = ${k} - (${a})`,
          f`E°sel = ${a} - ${k}`,
          f`E°sel = ${k} × (${a})`,
        ],
        final: f`${k - a}`,
        h: 'E°sel = E° katode dikurangi E° anode.',
        e: f`E°sel = ${k} - (${a}) = ${k - a} V.`,
      }),
    ),
    t(
      [
        [2, 965, 207, 2, 'Pb'],
        [5, 1930, 64, 2, 'Cu'],
        [10, 965, 65, 2, 'Zn'],
      ],
      (i, s, ar, v, x) => ({
        q: f`Arus ${i} A dialirkan selama ${s} s ke larutan ion ${x}²⁺ (Ar = ${ar}). Berapa gram ${x} yang mengendap?`,
        s: [
          'm = (Ar / valensi) × i × t / 96.500',
          f`*m = ${ar} × ${v} × ${i} × ${s} / 96.500`,
        ],
        o: [
          f`m = ${ar} / ${v} × ${i} × ${s} / 96.500`,
          f`m = ${ar} / ${v} × 96.500 / (${i} × ${s})`,
          f`m = ${ar} + ${i} × ${s} / 96.500`,
        ],
        h: 'Massa ekuivalen = Ar dibagi atau dikali valensi?',
        e: f`m = ${ar / v} × ${i * s} / 96.500 = ${((ar / v) * i * s) / 96500} gram.`,
      }),
    ),
    t(
      [
        ['MnO₄⁻', 'Mn', -1, 4, 7],
        ['SO₄²⁻', 'S', -2, 4, 6],
        ['NO₃⁻', 'N', -1, 3, 5],
      ],
      (x, u, q, n, ok) => ({
        q: f`Tentukan biloks ${u} dalam ${x}.`,
        s: [
          f`Biloks ${u} + ${n} × (-2) = ${q}`,
          f`*Biloks ${u} = ${q} - ${2 * n} = ${q - 2 * n}`,
        ],
        o: [
          f`Biloks ${u} = ${q} + ${2 * n} = +${ok}`,
          f`Biloks ${u} = ${2 * n} = +${2 * n}`,
          f`Biloks ${u} = ${2 * n} / ${n} = +2`,
        ],
        h: f`Angka -${2 * n} pindah ruas. Tandanya menjadi apa?`,
        e: f`${q} + ${2 * n} = +${ok}.`,
      }),
    ),
  ],
  'kimia-10-4': [
    t(
      [
        ['CO₂', 44, 88],
        ['NaOH', 40, 20],
        ['CaCO₃', 100, 25],
      ],
      (z, mr, g) => ({
        q: `Hitung jumlah mol dari ${g} gram ${z} (Mr = ${mr}).`,
        s: ['Mol dihitung dari massa dan Mr', f`*n = ${mr} / ${g}`],
        o: [f`n = ${g} / ${mr}`, f`n = ${g} × ${mr}`, f`n = ${mr} - ${g}`],
        final: f`${g / mr}`,
        h: 'Mana yang dibagi, massa atau Mr?',
        e: f`n = massa / Mr = ${g} / ${mr} = ${g / mr} mol.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        ['H₂O', 18, 0.5],
        ['glukosa', 180, 0.2],
        ['urea', 60, 1.5],
      ],
      (z, mr, n) => ({
        q: f`Hitung massa dari ${n} mol ${z} (Mr = ${mr}).`,
        s: ['Mr sama dengan massa 1 mol dalam gram', f`*massa = ${mr} / ${n}`],
        o: [
          f`massa = ${n} × ${mr}`,
          f`massa = ${n} / ${mr}`,
          f`massa = ${mr} + ${n}`,
        ],
        final: f`${n * mr}`,
        h: f`Massa 1 mol adalah ${mr} gram. Bagaimana dengan ${n} mol?`,
        e: f`massa = n × Mr = ${n} × ${mr} = ${n * mr} gram.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        ['O₂', 2],
        ['N₂', 0.5],
        ['CO₂', 0.25],
      ],
      (z, n) => ({
        q: f`Hitung volume ${n} mol gas ${z} pada keadaan standar (0 °C, 1 atm).`,
        s: [
          'Pada keadaan standar, 1 mol gas bervolume 22,4 liter',
          f`*V = 22,4 / ${n}`,
        ],
        o: [f`V = ${n} × 22,4`, f`V = ${n} / 22,4`, f`V = ${n} + 22,4`],
        final: f`${n * 22.4}`,
        h: 'Makin banyak mol, volumenya makin besar atau makin kecil?',
        e: f`V = n × 22,4 = ${n} × 22,4 = ${n * 22.4} liter.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        ['2H₂ + O₂ → 2H₂O', 'O₂', 'H₂O', 1, 2, 3],
        ['N₂ + 3H₂ → 2NH₃', 'N₂', 'H₂', 1, 3, 2],
        ['4Fe + 3O₂ → 2Fe₂O₃', 'Fe', 'O₂', 4, 3, 8],
      ],
      (r, a, b, ka, kb, n) => ({
        q: `Pada reaksi ${r}, tersedia ${n} mol ${a}. Hitung mol ${b} yang terlibat.`,
        s: [
          `Perbandingan koefisien ${a} : ${b} = ${ka} : ${kb}`,
          `*mol ${b} adalah ${ka}/${kb} × ${n}`,
        ],
        o: [
          `mol ${b} adalah ${kb}/${ka} × ${n}`,
          `mol ${b} adalah ${n} + ${kb}`,
          `mol ${b} adalah ${n}`,
        ],
        final: `${(kb / ka) * n}`,
        h: 'Koefisien zat yang ditanya ditulis di atas.',
        e: `mol ${b} = ${kb}/${ka} × ${n} = ${(kb / ka) * n} mol.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [0.5, 2],
        [0.2, 4],
        [1.5, 3],
      ],
      (n, v) => ({
        q: f`Sebanyak ${n} mol gula dilarutkan sampai volumenya ${v} liter. Hitung molaritasnya.`,
        s: [
          'Molaritas adalah mol zat terlarut tiap liter larutan',
          f`*M = ${n} × ${v}`,
        ],
        o: [f`M = ${n} / ${v}`, f`M = ${v} / ${n}`, f`M = ${n} + ${v}`],
        final: f`${n / v}`,
        h: 'Kata "tiap liter" berarti dikali atau dibagi?',
        e: f`M = n / V = ${n} / ${v} = ${n / v} mol/L.`,
        m: 'mole_calc',
      }),
    ),
  ],
  'kimia-12-5': [
    t(
      [
        [0.5, 2],
        [0.1, 0.5],
        [0.3, 1.5],
      ],
      (n, p) => ({
        q: f`Sebanyak ${n} mol gula dilarutkan dalam ${p} kg air. Hitung molalitasnya.`,
        s: ['Molalitas memakai massa pelarut dalam kg', f`*m = ${n} × ${p}`],
        o: [
          f`m = ${n} / ${p}`,
          f`m = ${p} / ${n}`,
          f`m = ${n} / (${n} + ${p})`,
        ],
        final: f`${n / p}`,
        h: 'Molalitas adalah mol zat terlarut tiap kg pelarut.',
        e: f`m = ${n} / ${p} = ${n / p} mol/kg.`,
        m: 'mole_calc',
      }),
    ),
    t(
      [
        [0.5, 2, 'NaCl'],
        [0.2, 3, 'CaCl₂'],
        [1, 2, 'KCl'],
      ],
      (m, i, z) => ({
        q: f`Hitung kenaikan titik didih larutan ${z} ${m} molal. Zat ini terurai sempurna (Kb air = 0,52).`,
        s: [
          f`${z} terurai menjadi ${i} ion, jadi i = ${i}`,
          f`*ΔTb = ${m} × 0,52`,
        ],
        o: [
          f`ΔTb = ${m} × 0,52 × ${i}`,
          f`ΔTb = ${m} × 0,52 / ${i}`,
          f`ΔTb = ${m} × 0,52 + ${i}`,
        ],
        final: f`${m * 0.52 * i}`,
        h: 'Banyaknya partikel dalam larutan belum diperhitungkan.',
        e: f`ΔTb = m × Kb × i = ${m} × 0,52 × ${i} = ${m * 0.52 * i} °C.`,
      }),
    ),
    t(
      [
        [1, 1.86],
        [0.5, 0.93],
        [2, 3.72],
      ],
      (m, d) => ({
        q: f`Larutan urea ${m} molal dalam air mengalami penurunan titik beku ${d} °C. Tentukan titik beku larutannya.`,
        s: ['Titik beku air murni 0 °C', f`*Tf = 0 + ${d}`],
        o: [f`Tf = 0 - ${d}`, f`Tf = 100 - ${d}`, f`Tf = 100 + ${d}`],
        final: f`${-d}`,
        h: 'Namanya penurunan titik beku. Di atas atau di bawah 0 °C?',
        e: f`Titik beku turun dari 0 °C menjadi -${d} °C.`,
      }),
    ),
    t(
      [
        [0.1, 300],
        [0.2, 300],
        [0.5, 300],
      ],
      (M, T) => ({
        q: f`Hitung tekanan osmosis larutan glukosa ${M} M pada 27 °C (R = 0,082).`,
        s: [f`*T = 27`, f`π = ${M} × 0,082 × 27 = ${M * 0.082 * 27}`],
        o: ['T = 27 + 273', 'T = 273 - 27', 'T = 27 × 273'],
        final: f`${M * 0.082 * T}`,
        h: 'Pada rumus ini suhu memakai satuan apa?',
        e: f`Suhu harus dalam kelvin: 27 + 273 = 300 K. Jadi π = ${M} × 0,082 × 300 = ${M * 0.082 * T} atm.`,
      }),
    ),
  ],
}
