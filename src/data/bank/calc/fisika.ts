import { f, sup, t, type Template } from '../build'

export const fisika: Record<string, Template[]> = {
  'fisika-7-2': [
    t([[25], [40], [60]], (c) => ({
      q: f`Ubah ${c} °C ke skala Reamur.`,
      s: ['R = 4/5 × C', f`*R = 5/4 × ${c}`, f`R = ${c * 1.25}`],
      o: [f`R = 4/5 × ${c}`, f`R = 9/5 × ${c}`, f`R = 4/5 × ${c} + 32`],
      final: f`${c * 0.8}`,
      h: 'Titik didih air 100 °C sama dengan 80 °R. Angka Reamur lebih besar atau lebih kecil?',
      e: f`R = 4/5 × ${c} = ${c * 0.8} °R.`,
      m: 'formula_swap',
    })),
    t([[30], [50], [15]], (c) => ({
      q: f`Ubah ${c} °C ke skala Fahrenheit.`,
      s: ['F = 9/5 × C + 32', f`*F = 9/5 × (${c} + 32)`],
      o: [
        f`F = 9/5 × ${c} + 32`,
        f`F = 5/9 × ${c} + 32`,
        f`F = 9/5 × ${c} - 32`,
      ],
      final: f`${c * 1.8 + 32}`,
      h: 'Angka 32 ditambahkan sebelum atau sesudah perkalian?',
      e: f`9/5 × ${c} = ${c * 1.8}, lalu ditambah 32 menjadi ${c * 1.8 + 32} °F.`,
      m: 'unit_conversion',
    })),
    t(
      [
        [2, 20, 70],
        [0.5, 25, 85],
        [3, 30, 50],
      ],
      (m, a, b) => ({
        q: f`Air ${m} kg dipanaskan dari ${a} °C menjadi ${b} °C. Kalor jenis air 4.200 J/kg°C. Berapa J kalor yang diperlukan?`,
        s: ['Q = m × c × ΔT', f`*Q = ${m} × 4.200 × ${b}`],
        o: [
          f`Q = ${m} × 4.200 × ${b - a}`,
          f`Q = ${m} × 4.200 × ${b + a}`,
          f`Q = 4.200 × ${b - a} / ${m}`,
        ],
        final: f`${m * 4200 * (b - a)}`,
        h: 'ΔT itu suhu akhir atau perubahan suhu?',
        e: f`ΔT = ${b} - ${a} = ${b - a} °C, jadi Q = ${m} × 4.200 × ${b - a} = ${m * 4200 * (b - a)} J.`,
      }),
    ),
    t([[2], [5], [0.5]], (m) => ({
      q: f`Es ${m} kg pada 0 °C melebur seluruhnya. Kalor lebur es 336.000 J/kg. Berapa J kalor yang diperlukan?`,
      s: ['Saat melebur suhunya tetap, jadi Q = m × L', f`*Q = 336.000 / ${m}`],
      o: [f`Q = ${m} × 336.000`, f`Q = ${m} + 336.000`, f`Q = ${m} × 4.200`],
      final: f`${m * 336000}`,
      h: 'Es yang lebih banyak butuh kalor lebih banyak atau lebih sedikit?',
      e: f`Q = ${m} × 336.000 = ${m * 336000} J.`,
      m: 'formula_swap',
    })),
    t(
      [
        [10, 0.000012, 50],
        [20, 0.000012, 40],
        [2, 0.000024, 100],
      ],
      (l, a, dt) => ({
        q: f`Batang logam ${l} m dengan koefisien muai panjang ${a}/°C dipanaskan sehingga suhunya naik ${dt} °C. Berapa m pertambahan panjangnya?`,
        s: ['ΔL = L₀ × α × ΔT', f`*ΔL = ${l} + ${a} × ${dt}`],
        o: [
          f`ΔL = ${l} × ${a} × ${dt}`,
          f`ΔL = ${l} × ${a} / ${dt}`,
          f`ΔL = ${l} × ${dt}`,
        ],
        final: f`${l * a * dt}`,
        h: 'Pada rumus itu, panjang awal ditambah atau dikali?',
        e: f`ΔL = ${l} × ${a} × ${dt} = ${l * a * dt} m. Pertambahannya kecil sekali dibanding panjang awal.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-7-3': [
    t([[36], [72], [90]], (v) => ({
      q: f`Ubah ${v} km/jam ke m/s.`,
      s: [
        '1 km = 1.000 m dan 1 jam = 3.600 s',
        f`*${v} km/jam = ${v} × 3.600 / 1.000 m/s`,
      ],
      o: [
        f`${v} km/jam = ${v} × 1.000 / 3.600 m/s`,
        f`${v} km/jam = ${v} × 1.000 / 60 m/s`,
        f`${v} km/jam = ${v} / 1.000 m/s`,
      ],
      final: f`${v / 3.6} m/s`,
      h: 'Jaraknya dikali 1.000. Waktunya ada di pembilang atau penyebut?',
      e: f`${v} × 1.000 / 3.600 = ${v / 3.6} m/s.`,
      m: 'unit_conversion',
    })),
    t(
      [
        [600, 5],
        [900, 3],
        [1200, 10],
      ],
      (s, m) => ({
        q: f`Rina berjalan ${s} m dalam ${m} menit. Berapa m/s kelajuannya?`,
        s: [f`Waktu = ${m} menit`, f`*v = ${s} / ${m}`],
        o: [
          f`v = ${s} / ${m * 60}`,
          f`v = ${s} × ${m * 60}`,
          f`v = ${m * 60} / ${s}`,
        ],
        final: f`${s / (m * 60)}`,
        h: 'Satuan yang diminta m/s. Menit sudah diubah ke sekon?',
        e: f`${m} menit = ${m * 60} s, jadi v = ${s} / ${m * 60} = ${s / (m * 60)} m/s.`,
        m: 'unit_conversion',
      }),
    ),
    t(
      [
        [4, 20, 4],
        [5, 30, 5],
        [10, 25, 3],
      ],
      (a, b, dt) => ({
        q: f`Kecepatan motor berubah dari ${a} m/s menjadi ${b} m/s dalam ${dt} s. Berapa m/s² percepatannya?`,
        s: ['a = perubahan kecepatan / waktu', f`*a = (${b} + ${a}) / ${dt}`],
        o: [
          f`a = (${b} - ${a}) / ${dt}`,
          f`a = ${b} / ${dt}`,
          f`a = (${b} - ${a}) × ${dt}`,
        ],
        final: f`${(b - a) / dt}`,
        h: 'Perubahan dihitung dengan menjumlahkan atau mengurangkan?',
        e: f`Perubahan kecepatan ${b} - ${a} = ${b - a} m/s, jadi a = ${b - a} / ${dt} = ${(b - a) / dt} m/s².`,
      }),
    ),
    t(
      [
        [30, 12],
        [50, 35],
        [80, 45],
      ],
      (a, b) => ({
        q: f`Sebuah meja didorong ${a} N ke kanan dan ${b} N ke kiri. Berapa N resultan gayanya?`,
        s: ['Kedua gaya berlawanan arah', f`*R = ${a} + ${b}`],
        o: [f`R = ${a} - ${b}`, f`R = ${a} × ${b}`, f`R = (${a} + ${b}) / 2`],
        final: f`${a - b}`,
        h: 'Gaya yang berlawanan arah saling menguatkan atau mengurangi?',
        e: f`Gaya berlawanan arah dikurangkan: ${a} - ${b} = ${a - b} N ke kanan.`,
      }),
    ),
    t(
      [
        [20, 4],
        [45, 9],
        [60, 12],
      ],
      (F, m) => ({
        q: f`Benda ${m} kg mendapat resultan gaya ${F} N. Berapa m/s² percepatannya?`,
        s: ['Hukum II Newton: ΣF = m × a', f`*a = ${F} × ${m}`],
        o: [f`a = ${F} / ${m}`, f`a = ${m} / ${F}`, f`a = ${F} - ${m}`],
        final: f`${F / m}`,
        h: 'Dari ΣF = m × a, a didapat dengan membagi atau mengalikan?',
        e: f`a = ΣF / m = ${F} / ${m} = ${F / m} m/s².`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-8-1': [
    t(
      [
        [60, 3],
        [150, 4],
        [80, 5],
      ],
      (F, s) => ({
        q: f`Peti didorong gaya ${F} N sehingga berpindah ${s} m searah gaya. Berapa J usahanya?`,
        s: ['W = F × s', f`*W = ${F} / ${s}`],
        o: [f`W = ${F} × ${s}`, f`W = ${F} + ${s}`, f`W = ${s} / ${F}`],
        final: f`${F * s}`,
        h: 'Rumus di langkah pertama memakai kali atau bagi?',
        e: f`W = ${F} × ${s} = ${F * s} J.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [2, 6],
        [4, 5],
        [10, 3],
      ],
      (m, v) => ({
        q: f`Benda ${m} kg bergerak ${v} m/s. Berapa J energi kinetiknya?`,
        s: ['Ek = 1/2 × m × v²', f`*Ek = 1/2 × ${m} × ${v}`],
        o: [
          f`Ek = 1/2 × ${m} × ${v * v}`,
          f`Ek = ${m} × ${v * v}`,
          f`Ek = 1/2 × ${m * m} × ${v}`,
        ],
        final: f`${0.5 * m * v * v}`,
        h: 'Besaran mana yang dikuadratkan? Sudah dikuadratkan?',
        e: f`v² = ${v * v}, jadi Ek = 1/2 × ${m} × ${v * v} = ${0.5 * m * v * v} J.`,
      }),
    ),
    t(
      [
        [3, 5],
        [0.5, 12],
        [20, 4],
      ],
      (m, h) => ({
        q: f`Benda ${m} kg berada ${h} m di atas tanah (g = 10 m/s²). Berapa J energi potensialnya?`,
        s: ['Ep = m × g × h', f`*Ep = ${m} × ${h}`],
        o: [
          f`Ep = ${m} × 10 × ${h}`,
          f`Ep = ${m} × 10 / ${h}`,
          f`Ep = 1/2 × ${m} × ${h * h}`,
        ],
        final: f`${m * 10 * h}`,
        h: 'Cocokkan dengan rumusnya. Ada besaran yang belum masuk?',
        e: f`Percepatan gravitasi ikut dikalikan: ${m} × 10 × ${h} = ${m * 10 * h} J.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [6000, 60],
        [9000, 30],
        [2400, 120],
      ],
      (W, s) => ({
        q: f`Mesin melakukan usaha ${W} J dalam ${s} s. Berapa watt dayanya?`,
        s: ['P = W / t', f`*P = ${W} × ${s}`],
        o: [f`P = ${W} / ${s}`, f`P = ${s} / ${W}`, f`P = ${W} - ${s}`],
        final: f`${W / s}`,
        h: 'Daya adalah usaha setiap sekon. Dibagi atau dikali waktu?',
        e: f`P = ${W} / ${s} = ${W / s} W.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [600, 0.5, 2],
        [400, 0.4, 1.6],
        [900, 0.3, 1.5],
      ],
      (w, lb, lk) => ({
        q: f`Tuas dipakai mengangkat batu ${w} N. Lengan beban ${lb} m dan lengan kuasa ${lk} m. Berapa N gaya kuasanya?`,
        s: ['w × lb = F × lk', f`*F = ${w} × ${lk} / ${lb}`],
        o: [
          f`F = ${w} × ${lb} / ${lk}`,
          f`F = ${w} × ${lb} × ${lk}`,
          f`F = ${w} - ${lk}`,
        ],
        final: f`${(w * lb) / lk}`,
        h: 'Lengan kuasa yang panjang membuat gaya lebih kecil. Hasil langkah itu lebih kecil dari beban?',
        e: f`F = ${w} × ${lb} / ${lk} = ${(w * lb) / lk} N, lebih kecil dari beban.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-8-2': [
    t(
      [
        [2, 1000],
        [5, 1000],
        [3, 1025],
      ],
      (h, p) => ({
        q: f`Penyelam berada di kedalaman ${h} m. Massa jenis air ${p} kg/m³ dan g = 10 m/s². Berapa Pa tekanan hidrostatisnya?`,
        s: ['P = ρ × g × h', f`*P = ${p} × 10 / ${h}`],
        o: [
          f`P = ${p} × 10 × ${h}`,
          f`P = ${p} × ${h}`,
          f`P = ${p} + 10 × ${h}`,
        ],
        final: f`${p * 10 * h}`,
        h: 'Makin dalam, tekanan makin besar atau makin kecil?',
        e: f`P = ${p} × 10 × ${h} = ${p * 10 * h} Pa.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [100, 5, 200],
        [50, 2, 80],
        [200, 10, 400],
      ],
      (F, a, A) => ({
        q: f`Dongkrak hidrolik punya penampang kecil ${a} cm² dan besar ${A} cm². Penampang kecil ditekan ${F} N. Berapa N gaya angkatnya?`,
        s: ['F₁ / A₁ = F₂ / A₂', f`*F₂ = ${F} × ${a} / ${A}`],
        o: [
          f`F₂ = ${F} × ${A} / ${a}`,
          f`F₂ = ${F} + ${A}`,
          f`F₂ = ${A} / ${F} × ${a}`,
        ],
        final: f`${(F * A) / a}`,
        h: 'Dongkrak dipakai untuk memperbesar gaya. Hasil langkah itu lebih besar atau lebih kecil?',
        e: f`F₂ = ${F} × ${A} / ${a} = ${(F * A) / a} N.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [0.02, 1000],
        [0.005, 1000],
        [0.01, 800],
      ],
      (V, p) => ({
        q: f`Benda bervolume ${V} m³ tercelup seluruhnya dalam zat cair bermassa jenis ${p} kg/m³ (g = 10 m/s²). Berapa N gaya apungnya?`,
        s: ['Fa = ρ × g × V', f`*Fa = ${p} × 10 / ${V}`],
        o: [
          f`Fa = ${p} × 10 × ${V}`,
          f`Fa = ${p} × ${V}`,
          f`Fa = ${p} + 10 + ${V}`,
        ],
        final: f`${p * 10 * V}`,
        h: 'Benda yang volumenya lebih besar mendapat gaya apung lebih besar. Jadi dikali atau dibagi?',
        e: f`Fa = ${p} × 10 × ${V} = ${p * 10 * V} N.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [50, 35],
        [80, 60],
        [25, 18],
      ],
      (w, wa) => ({
        q: f`Batu ditimbang di udara ${w} N dan di dalam air ${wa} N. Berapa N gaya apungnya?`,
        s: ['Di dalam air, batu terasa lebih ringan', f`*Fa = ${w} + ${wa}`],
        o: [f`Fa = ${w} - ${wa}`, f`Fa = ${wa} - ${w}`, f`Fa = ${w} / ${wa}`],
        final: f`${w - wa}`,
        h: 'Gaya apung adalah berat yang "hilang" di dalam air.',
        e: f`Fa = ${w} - ${wa} = ${w - wa} N.`,
      }),
    ),
  ],
  'fisika-8-3': [
    t(
      [
        [20, 4],
        [60, 12],
        [45, 15],
      ],
      (n, s) => ({
        q: f`Bandul bergetar ${n} kali dalam ${s} s. Berapa Hz frekuensinya?`,
        s: ['f = banyak getaran / waktu', f`*f = ${s} / ${n}`],
        o: [f`f = ${n} / ${s}`, f`f = ${n} × ${s}`, f`f = ${n} - ${s}`],
        final: f`${n / s}`,
        h: 'Hz berarti banyak getaran setiap sekon. Mana yang dibagi?',
        e: f`f = ${n} / ${s} = ${n / s} Hz. Hasil ${s}/${n} adalah periodenya.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [5, 2],
        [20, 0.4],
        [50, 6],
      ],
      (fr, l) => ({
        q: f`Gelombang berfrekuensi ${fr} Hz mempunyai panjang gelombang ${l} m. Berapa m/s cepat rambatnya?`,
        s: ['v = λ × f', f`*v = ${fr} / ${l}`],
        o: [f`v = ${l} × ${fr}`, f`v = ${l} / ${fr}`, f`v = ${l} + ${fr}`],
        final: f`${fr * l}`,
        h: 'Rumus di langkah pertama memakai kali atau bagi?',
        e: f`v = ${l} × ${fr} = ${fr * l} m/s.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [1500, 4],
        [1500, 0.6],
        [1400, 2],
      ],
      (v, s) => ({
        q: f`Kapal mengirim bunyi ke dasar laut dan pantulannya diterima ${s} s kemudian. Cepat rambat bunyi di air ${v} m/s. Berapa m kedalaman laut?`,
        s: ['Bunyi menempuh jarak turun dan naik', f`*h = ${v} × ${s}`],
        o: [f`h = ${v} × ${s} / 2`, f`h = ${v} / ${s}`, f`h = 2 × ${v} × ${s}`],
        final: f`${(v * s) / 2}`,
        h: f`Dalam ${s} s bunyi pergi dan kembali. Berapa bagian untuk sekali jalan?`,
        e: f`Jarak bolak-balik ${v * s} m, jadi kedalamannya ${v * s} / 2 = ${(v * s) / 2} m.`,
      }),
    ),
    t(
      [
        [30, 60],
        [10, 15],
        [20, 30],
      ],
      (fk, s) => ({
        q: f`Benda berada ${s} cm di depan cermin cekung berfokus ${fk} cm. Berapa cm jarak bayangannya?`,
        s: ["1/f = 1/s + 1/s'", f`*1/s' = 1/${fk} + 1/${s}`],
        o: [
          f`1/s' = 1/${fk} - 1/${s}`,
          f`1/s' = 1/${s} - 1/${fk}`,
          f`1/s' = ${fk} - ${s}`,
        ],
        h: '1/s pindah ruas. Tandanya menjadi apa?',
        e: f`1/s' = 1/${fk} - 1/${s}, jadi s' = ${(fk * s) / (s - fk)} cm.`,
      }),
    ),
  ],
  'fisika-9-1': [
    t(
      [
        [200, 0.5],
        [600, 2],
        [45, 0.03],
      ],
      (F, A) => ({
        q: f`Gaya ${F} N menekan bidang seluas ${A} m². Berapa Pa tekanannya?`,
        s: ['P = F / A', f`*P = ${F} × ${A}`],
        o: [f`P = ${F} / ${A}`, f`P = ${A} / ${F}`, f`P = ${F} + ${A}`],
        final: f`${F / A}`,
        h: 'Bidang yang lebih luas membuat tekanan lebih besar atau lebih kecil?',
        e: f`P = ${F} / ${A} = ${F / A} Pa.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [40, 200],
        [60, 300],
        [50, 250],
      ],
      (m, cm) => ({
        q: f`Anak bermassa ${m} kg berdiri di atas alas seluas ${cm} cm² (g = 10 m/s²). Berapa Pa tekanannya?`,
        s: [
          f`F = ${m} × 10 = ${m * 10} N`,
          f`*A = ${cm} cm² = ${cm / 100} m²`,
          f`P = ${m * 10} / ${cm / 100}`,
        ],
        o: [
          f`A = ${cm} cm² = ${cm / 10000} m²`,
          f`A = ${cm} cm² = ${cm / 1000} m²`,
          f`A = ${cm} cm² = ${cm * 100} m²`,
        ],
        h: '1 m = 100 cm. Jadi 1 m² sama dengan berapa cm²?',
        e: f`1 m² = 10.000 cm², jadi A = ${cm / 10000} m² dan P = ${(m * 10) / (cm / 10000)} Pa.`,
        m: 'unit_conversion',
      }),
    ),
    t([[10], [25], [40]], (h) => ({
      q: f`Berapa Pa tekanan air pada kedalaman ${h} cm? (ρ = 1.000 kg/m³, g = 10 m/s²)`,
      s: ['P = ρ × g × h', f`*P = 1.000 × 10 × ${h}`],
      o: [
        f`P = 1.000 × 10 × ${h / 100}`,
        f`P = 1.000 × 10 × ${h / 10}`,
        f`P = 1.000 × ${h / 100}`,
      ],
      final: f`${10000 * (h / 100)}`,
      h: 'Satuan h harus meter. Sudah diubah?',
      e: f`${h} cm = ${h / 100} m, jadi P = ${10000 * (h / 100)} Pa.`,
      m: 'unit_conversion',
    })),
    t(
      [
        [2000, 0.8],
        [1200, 0.3],
        [5000, 0.02],
      ],
      (p, A) => ({
        q: f`Tekanan pada suatu bidang ${p} Pa dan luasnya ${A} m². Berapa N gaya tekannya?`,
        s: ['P = F / A', f`*F = ${p} / ${A}`],
        o: [f`F = ${p} × ${A}`, f`F = ${A} / ${p}`, f`F = ${p} - ${A}`],
        final: f`${p * A}`,
        h: 'Dari P = F / A, kedua ruas dikali apa supaya F sendirian?',
        e: f`F = P × A = ${p} × ${A} = ${p * A} N.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-9-2': [
    t(
      [
        [12, 4],
        [220, 440],
        [9, 3],
      ],
      (V, R) => ({
        q: f`Lampu berhambatan ${R} Ω dipasang pada tegangan ${V} V. Berapa A kuat arusnya?`,
        s: ['V = I × R', f`*I = ${V} × ${R}`],
        o: [f`I = ${V} / ${R}`, f`I = ${R} / ${V}`, f`I = ${V} + ${R}`],
        final: f`${V / R}`,
        h: 'Dari V = I × R, I didapat dengan membagi atau mengalikan?',
        e: f`I = V / R = ${V} / ${R} = ${V / R} A.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [6, 3],
        [12, 4],
        [20, 30],
      ],
      (a, b) => ({
        q: f`Hambatan ${a} Ω dan ${b} Ω disusun paralel. Berapa Ω hambatan penggantinya?`,
        s: [f`*1/Rp = 1/(${a} + ${b})`, f`Rp = ${a + b}`],
        o: [
          f`1/Rp = 1/${a} + 1/${b}`,
          f`1/Rp = 1/${a} - 1/${b}`,
          f`1/Rp = ${a} + ${b}`,
        ],
        h: 'Hambatan paralel selalu lebih kecil dari hambatan yang terkecil.',
        e: f`Kebalikannya yang dijumlahkan: 1/${a} + 1/${b}, jadi Rp = ${(a * b) / (a + b)} Ω.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [100, 5],
        [40, 10],
        [350, 2],
      ],
      (P, h) => ({
        q: f`Alat listrik ${P} W menyala ${h} jam. Berapa kWh energi yang dipakai?`,
        s: ['Energi = daya × waktu', f`*W = ${P} × ${h} kWh`],
        o: [
          f`W = ${P / 1000} × ${h} kWh`,
          f`W = ${P} / ${h} kWh`,
          f`W = ${P / 100} × ${h} kWh`,
        ],
        h: '1 kW sama dengan berapa watt?',
        e: f`${P} W = ${P / 1000} kW, jadi energinya ${P / 1000} × ${h} = ${(P * h) / 1000} kWh.`,
        m: 'unit_conversion',
      }),
    ),
    t(
      [
        [1000, 100, 220],
        [500, 50, 220],
        [1200, 60, 240],
      ],
      (Np, Ns, Vp) => ({
        q: f`Trafo punya ${Np} lilitan primer dan ${Ns} lilitan sekunder. Tegangan primernya ${Vp} V. Berapa V tegangan sekundernya?`,
        s: ['Vp / Vs = Np / Ns', f`*Vs = ${Vp} × ${Np} / ${Ns}`],
        o: [
          f`Vs = ${Vp} × ${Ns} / ${Np}`,
          f`Vs = ${Np} / ${Ns}`,
          f`Vs = ${Vp} + ${Ns}`,
        ],
        final: f`${(Vp * Ns) / Np}`,
        h: 'Lilitan sekunder lebih sedikit. Tegangannya harus lebih kecil atau lebih besar?',
        e: f`Vs = ${Vp} × ${Ns} / ${Np} = ${(Vp * Ns) / Np} V.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-10-1': [
    t(
      [
        [5.2, 3],
        [2.4, 7],
        [0.8, 5],
      ],
      (u, n) => ({
        q: f`Jangka sorong (ketelitian 0,1 mm) menunjukkan skala utama ${u} cm dan skala nonius berimpit di garis ${n}. Berapa cm hasil ukurnya?`,
        s: [
          f`Nonius = ${n} × 0,1 mm = ${n / 10} mm`,
          f`*Hasil = ${u} + ${n / 10}`,
        ],
        o: [
          f`Hasil = ${u} + ${n / 100}`,
          f`Hasil = ${u} + ${n}`,
          f`Hasil = ${u} - ${n / 100}`,
        ],
        final: f`${u + n / 100}`,
        h: 'Skala utama dalam cm, nonius dalam mm. Satuannya sudah sama?',
        e: f`${n / 10} mm = ${n / 100} cm, jadi hasilnya ${u} + ${n / 100} = ${u + n / 100} cm.`,
        m: 'unit_conversion',
      }),
    ),
    t(
      [
        [4.5, 32],
        [7, 15],
        [2.5, 41],
      ],
      (u, n) => ({
        q: f`Mikrometer menunjukkan skala utama ${u} mm dan skala putar ${n}. Ketelitiannya 0,01 mm. Berapa mm hasil ukurnya?`,
        s: [
          'Hasil = skala utama + skala putar × 0,01',
          f`*Hasil = ${u} + ${n / 10}`,
        ],
        o: [
          f`Hasil = ${u} + ${n / 100}`,
          f`Hasil = ${u} + ${n}`,
          f`Hasil = ${u} + ${n / 1000}`,
        ],
        final: f`${u + n / 100}`,
        h: f`${n} × 0,01 hasilnya berapa?`,
        e: f`${n} × 0,01 = ${n / 100}, jadi hasilnya ${u + n / 100} mm.`,
      }),
    ),
    t(
      [
        [2500, 3],
        [48000, 4],
        [630, 2],
      ],
      (x, n) => ({
        q: f`Tulis ${x} dalam notasi ilmiah.`,
        s: [
          'Bentuknya a × 10ⁿ dengan 1 ≤ a < 10',
          f`*${x} = ${x / 10 ** n} × 10${sup(n + 1)}`,
        ],
        o: [
          f`${x} = ${x / 10 ** n} × 10${sup(n)}`,
          f`${x} = ${x / 10 ** n} × 10${sup(-n)}`,
          f`${x} = ${x / 10 ** (n - 1)} × 10${sup(n)}`,
        ],
        h: 'Hitung berapa tempat koma bergeser.',
        e: f`Koma bergeser ${n} tempat, jadi pangkatnya ${n}: ${x / 10 ** n} × 10${sup(n)}.`,
      }),
    ),
    t([[[2.5, 2.4, 2.6]], [[10.1, 10.3, 10.5]], [[4.0, 4.2, 4.1]]], (xs) => {
      const s = xs[0] + xs[1] + xs[2]
      return {
        q: f`Tiga kali pengukuran memberi ${xs[0]} cm; ${xs[1]} cm; dan ${xs[2]} cm. Berapa cm rata-ratanya?`,
        s: [f`Jumlah = ${s}`, f`*Rata-rata = ${s} / 2`],
        o: [
          f`Rata-rata = ${s} / 3`,
          f`Rata-rata = ${s} × 3`,
          f`Rata-rata = ${s} - 3`,
        ],
        final: f`${s / 3}`,
        h: 'Berapa kali pengukuran dilakukan?',
        e: f`Dibagi banyak pengukuran: ${s} / 3 = ${s / 3} cm.`,
      }
    }),
    t(
      [
        [20, 0.5],
        [50, 1],
        [8, 0.2],
      ],
      (x, d) => ({
        q: f`Hasil ukur (${x} ± ${d}) cm. Berapa persen ketidakpastian relatifnya?`,
        s: ['Ketidakpastian relatif = Δx / x × 100', f`*= ${x} / ${d} × 100`],
        o: [
          f`= ${d} / ${x} × 100`,
          f`= ${d} × ${x} / 100`,
          f`= (${x} + ${d}) / ${x} × 100`,
        ],
        final: f`${(d / x) * 100}`,
        h: 'Mana yang Δx dan mana yang x?',
        e: f`Δx = ${d} dan x = ${x}, jadi ${d} / ${x} × 100 = ${(d / x) * 100}%.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-10-2': [
    t(
      [
        [8, 6],
        [20, 5],
        [100, 24],
      ],
      (P, h) => ({
        q: f`Panel surya menghasilkan daya ${P} kW selama ${h} jam. Berapa kWh energinya?`,
        s: ['Energi = daya × waktu', f`*E = ${P} / ${h}`],
        o: [f`E = ${P} × ${h}`, f`E = ${h} / ${P}`, f`E = ${P} + ${h}`],
        final: f`${P * h}`,
        h: 'Makin lama menyala, energi makin banyak atau makin sedikit?',
        e: f`E = ${P} × ${h} = ${P * h} kWh.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [500, 20, 0.8],
        [200, 50, 0.9],
        [1000, 10, 0.75],
      ],
      (m, h, n) => ({
        q: f`Air ${m} kg jatuh setiap sekon dari ketinggian ${h} m ke turbin berefisiensi ${n * 100}% (g = 10 m/s²). Berapa W daya listriknya?`,
        s: [
          f`Daya air = ${m} × 10 × ${h} = ${m * 10 * h} W`,
          f`*Daya listrik = ${m * 10 * h} / ${n}`,
        ],
        o: [
          f`Daya listrik = ${n} × ${m * 10 * h}`,
          f`Daya listrik = ${m * 10 * h}`,
          f`Daya listrik = ${1 - n} × ${m * 10 * h}`,
        ],
        final: f`${n * m * 10 * h}`,
        h: 'Sebagian energi terbuang. Daya listrik lebih besar atau lebih kecil dari daya air?',
        e: f`Hanya ${n * 100}% yang menjadi listrik: ${n} × ${m * 10 * h} = ${n * m * 10 * h} W.`,
      }),
    ),
    t(
      [
        [1000, 180],
        [400, 100],
        [2500, 500],
      ],
      (a, b) => ({
        q: f`Panel surya menerima ${a} J energi cahaya dan menghasilkan ${b} J energi listrik. Berapa persen efisiensinya?`,
        s: [
          'Efisiensi = energi keluaran / energi masukan × 100',
          f`*= ${a} / ${b} × 100`,
        ],
        o: [
          f`= ${b} / ${a} × 100`,
          f`= (${a} - ${b}) / ${a} × 100`,
          f`= ${b} / 100 × ${a}`,
        ],
        final: f`${(b / a) * 100}`,
        h: 'Efisiensi tidak mungkin lebih dari 100%.',
        e: f`${b} / ${a} × 100 = ${(b / a) * 100}%.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-10-3': [
    t(
      [
        [280, 420],
        [320, 400],
        [250, 425],
      ],
      (a, b) => ({
        q: f`Kadar CO₂ naik dari ${a} ppm menjadi ${b} ppm. Berapa persen kenaikannya?`,
        s: [
          f`Kenaikan = ${b} - ${a} = ${b - a} ppm`,
          f`*Persentase = ${b - a} / ${b} × 100`,
        ],
        o: [
          f`Persentase = ${b - a} / ${a} × 100`,
          f`Persentase = ${b} / ${a} × 100`,
          f`Persentase = ${b - a} / 100 × ${a}`,
        ],
        final: f`${((b - a) / a) * 100}`,
        h: 'Kenaikan dibandingkan dengan nilai awal atau nilai akhir?',
        e: f`Dibandingkan dengan nilai awal: ${b - a} / ${a} × 100 = ${((b - a) / a) * 100}%.`,
      }),
    ),
    t(
      [
        [12, 15, 2.3],
        [20, 10, 2.4],
        [8, 30, 2.2],
      ],
      (km, d, k) => ({
        q: f`Motor menempuh ${km} km per hari dan menghabiskan 1 liter bensin tiap 40 km. Setiap liter bensin melepas ${k} kg CO₂. Berapa kg CO₂ dalam ${d} hari?`,
        s: [
          f`Bensin = ${km} × ${d} / 40 = ${(km * d) / 40} liter`,
          f`*CO₂ = ${(km * d) / 40} / ${k}`,
        ],
        o: [
          f`CO₂ = ${(km * d) / 40} × ${k}`,
          f`CO₂ = ${km * d} × ${k}`,
          f`CO₂ = ${(km * d) / 40} + ${k}`,
        ],
        final: f`${((km * d) / 40) * k}`,
        h: `Setiap liter melepas CO₂ sebanyak itu. Untuk beberapa liter, dikali atau dibagi?`,
        e: f`${(km * d) / 40} liter × ${k} kg = ${((km * d) / 40) * k} kg CO₂.`,
      }),
    ),
  ],
  'fisika-11-1': [
    t(
      [
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
      ],
      (a, b, c) => ({
        q: f`Dua gaya ${a} N dan ${b} N saling tegak lurus. Berapa N resultannya?`,
        s: ['R² = F₁² + F₂²', f`*R = ${a} + ${b}`],
        o: [f`R = √${c * c}`, f`R = ${b} - ${a}`, f`R = √${a + b}`],
        final: f`${c}`,
        h: 'Penjumlahan biasa hanya untuk gaya yang searah.',
        e: f`R = √(${a * a} + ${b * b}) = √${c * c} = ${c} N.`,
      }),
    ),
    t([[20], [50], [80]], (F) => ({
      q: f`Gaya ${F} N membentuk sudut 60° terhadap sumbu x. Berapa N komponen x-nya? (cos 60° = 0,5 dan sin 60° = 0,87)`,
      s: ['Komponen x berada di samping sudut', f`*Fx = ${F} × 0,87`],
      o: [f`Fx = ${F} × 0,5`, f`Fx = ${F} / 0,5`, f`Fx = ${F} - 60`],
      final: f`${F * 0.5}`,
      h: 'Sisi samping sudut memakai sin atau cos?',
      e: f`Fx = F cos 60° = ${F} × 0,5 = ${F * 0.5} N. Sin dipakai untuk komponen y.`,
      m: 'formula_swap',
    })),
    t(
      [
        [8, 3],
        [15, 9],
        [20, 4],
      ],
      (a, b) => ({
        q: f`Dua perpindahan ${a} m ke timur dan ${b} m ke barat. Berapa m perpindahan totalnya?`,
        s: ['Timur positif, barat negatif', f`*Total = ${a} + ${b}`],
        o: [
          f`Total = ${a} - ${b}`,
          f`Total = ${b} - ${a}`,
          f`Total = √(${a * a} + ${b * b})`,
        ],
        final: f`${a - b}`,
        h: 'Perpindahan ke barat bertanda apa?',
        e: f`${a} + (-${b}) = ${a - b} m ke timur. Jumlah ${a + b} m adalah jaraknya.`,
      }),
    ),
    t(
      [
        [8, 15],
        [12, 16],
        [10, 24],
      ],
      (x, y) => ({
        q: f`Komponen vektor A adalah Ax = ${x} dan Ay = ${y}. Hitung besar A.`,
        s: [f`A = √(${x}² + ${y}²)`, f`*A = √${x + y}`],
        o: [
          f`A = √${x * x + y * y}`,
          f`A = ${x * x + y * y}`,
          f`A = √${Math.abs(y * y - x * x)}`,
        ],
        final: f`${Math.hypot(x, y)}`,
        h: 'Komponennya dikuadratkan dulu sebelum dijumlahkan.',
        e: f`${x * x} + ${y * y} = ${x * x + y * y}, jadi A = ${Math.hypot(x, y)}.`,
      }),
    ),
  ],
  'fisika-11-2': [
    t(
      [
        [5, 2, 6],
        [10, 3, 4],
        [2, 4, 5],
      ],
      (v, a, s) => ({
        q: f`Mobil berkecepatan awal ${v} m/s dipercepat ${a} m/s² selama ${s} s. Berapa m/s kecepatan akhirnya?`,
        s: ['v = v₀ + a × t', f`*v = (${v} + ${a}) × ${s}`],
        o: [
          f`v = ${v} + ${a} × ${s}`,
          f`v = ${v} - ${a} × ${s}`,
          f`v = ${v} × ${s} + ${a}`,
        ],
        final: f`${v + a * s}`,
        h: 'Yang dikali waktu hanya percepatan, atau v₀ juga?',
        e: f`Kalikan dulu a × t = ${a * s}, lalu tambah ${v}: v = ${v + a * s} m/s.`,
      }),
    ),
    t(
      [
        [4, 2, 5],
        [10, 3, 4],
        [6, 4, 3],
      ],
      (v, a, s) => ({
        q: f`Benda berkecepatan awal ${v} m/s dipercepat ${a} m/s². Berapa m jarak yang ditempuh dalam ${s} s?`,
        s: ['s = v₀t + 1/2 × a × t²', f`*s = ${v * s} + 1/2 × ${a} × ${s}`],
        o: [
          f`s = ${v * s} + 1/2 × ${a} × ${s * s}`,
          f`s = ${v * s} + ${a} × ${s * s}`,
          f`s = ${v} + 1/2 × ${a} × ${s * s}`,
        ],
        final: f`${v * s + 0.5 * a * s * s}`,
        h: 'Waktu di suku kedua sudah dikuadratkan?',
        e: f`t² = ${s * s}, jadi s = ${v * s} + ${0.5 * a * s * s} = ${v * s + 0.5 * a * s * s} m.`,
      }),
    ),
    t(
      [
        [45, 3],
        [80, 4],
        [125, 5],
      ],
      (h, s) => ({
        q: f`Batu jatuh bebas dari ketinggian ${h} m (g = 10 m/s²). Berapa s sampai ke tanah?`,
        s: [
          'h = 1/2 × g × t²',
          f`t² = 2 × ${h} / 10 = ${(2 * h) / 10}`,
          f`*t = ${(2 * h) / 10} / 2`,
        ],
        o: [
          f`t = √${(2 * h) / 10}`,
          f`t = ${(2 * h) / 10}`,
          f`t = 2 × ${(2 * h) / 10}`,
        ],
        final: f`${s}`,
        h: f`Jika t² = ${(2 * h) / 10}, t didapat dengan membagi dua atau menarik akar?`,
        e: f`t = √${(2 * h) / 10} = ${s} s.`,
      }),
    ),
    t(
      [
        [20, 2, 4],
        [30, 5, 5],
        [24, 3, 6],
      ],
      (v, a, s) => ({
        q: f`Mobil melaju ${v} m/s lalu direm dengan perlambatan ${a} m/s². Berapa m/s kecepatannya setelah ${s} s?`,
        s: ['Perlambatan berarti a negatif', f`*v = ${v} + ${a} × ${s}`],
        o: [
          f`v = ${v} - ${a} × ${s}`,
          f`v = ${a} × ${s} - ${v}`,
          f`v = ${v} / ${s} - ${a}`,
        ],
        final: f`${v - a * s}`,
        h: 'Setelah direm, kecepatan harus bertambah atau berkurang?',
        e: f`v = ${v} - ${a * s} = ${v - a * s} m/s.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-11-3': [
    t(
      [
        [5, 30, 10],
        [8, 50, 18],
        [4, 26, 6],
      ],
      (m, F, g) => ({
        q: f`Balok ${m} kg ditarik ${F} N dan mendapat gaya gesek ${g} N. Berapa m/s² percepatannya?`,
        s: ['ΣF = m × a', f`*a = (${F} + ${g}) / ${m}`],
        o: [
          f`a = (${F} - ${g}) / ${m}`,
          f`a = ${F} / ${m}`,
          f`a = ${m} / (${F} - ${g})`,
        ],
        final: f`${(F - g) / m}`,
        h: 'Gaya gesek searah atau berlawanan dengan tarikan?',
        e: f`Gaya gesek melawan gerak: (${F} - ${g}) / ${m} = ${(F - g) / m} m/s².`,
      }),
    ),
    t(
      [
        [5, 0.4],
        [10, 0.3],
        [8, 0.5],
      ],
      (m, u) => ({
        q: f`Balok ${m} kg di lantai datar dengan koefisien gesek kinetis ${u} (g = 10 m/s²). Berapa N gaya geseknya?`,
        s: [f`N = m × g = ${m * 10} N`, f`*f = ${m * 10} / ${u}`],
        o: [
          f`f = ${u} × ${m * 10}`,
          f`f = ${u} × ${m}`,
          f`f = ${m * 10} - ${u}`,
        ],
        final: f`${u * m * 10}`,
        h: 'Rumus gaya gesek f = μ × N. Dikali atau dibagi?',
        e: f`f = ${u} × ${m * 10} = ${u * m * 10} N.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [50, 2],
        [60, 3],
        [40, 1],
      ],
      (m, a) => ({
        q: f`Orang ${m} kg berada di lift yang dipercepat ke atas ${a} m/s² (g = 10 m/s²). Berapa N gaya normalnya?`,
        s: ['N - m × g = m × a', f`*N = ${m} × (10 - ${a})`],
        o: [f`N = ${m} × (10 + ${a})`, f`N = ${m} × 10`, f`N = ${m} × ${a}`],
        final: f`${m * (10 + a)}`,
        h: 'Saat lift mulai naik, badan terasa lebih berat atau lebih ringan?',
        e: f`N = m(g + a) = ${m} × ${10 + a} = ${m * (10 + a)} N.`,
      }),
    ),
    t(
      [
        [2, 10, 5],
        [0.5, 6, 2],
        [3, 4, 8],
      ],
      (m, v, r) => ({
        q: f`Benda ${m} kg bergerak melingkar berjari-jari ${r} m dengan kelajuan ${v} m/s. Berapa N gaya sentripetalnya?`,
        s: ['Fs = m × v² / r', f`*Fs = ${m} × ${v} / ${r}`],
        o: [
          f`Fs = ${m} × ${v * v} / ${r}`,
          f`Fs = ${m} × ${v * v} × ${r}`,
          f`Fs = ${m} × ${r} / ${v}`,
        ],
        final: f`${(m * v * v) / r}`,
        h: 'Besaran mana yang harus dikuadratkan?',
        e: f`v² = ${v * v}, jadi Fs = ${m} × ${v * v} / ${r} = ${(m * v * v) / r} N.`,
      }),
    ),
  ],
  'fisika-11-4': [
    t(
      [
        [10, 2, 4],
        [8, 3, 6],
        [20, 4, 5],
      ],
      (a, v, b) => ({
        q: f`Air mengalir ${v} m/s di pipa berpenampang ${a} cm². Berapa m/s kelajuannya di bagian berpenampang ${b} cm²?`,
        s: ['A₁ × v₁ = A₂ × v₂', f`*v₂ = ${b} × ${v} / ${a}`],
        o: [
          f`v₂ = ${a} × ${v} / ${b}`,
          f`v₂ = ${a} × ${v} × ${b}`,
          f`v₂ = ${a} / (${v} × ${b})`,
        ],
        final: f`${(a * v) / b}`,
        h: 'Di pipa yang sempit air mengalir lebih cepat atau lebih lambat?',
        e: f`v₂ = ${a} × ${v} / ${b} = ${(a * v) / b} m/s, lebih cepat di bagian sempit.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [5, 10],
        [20, 20],
        [3.2, 8],
      ],
      (h, v) => ({
        q: f`Lubang kecil berada ${h} m di bawah permukaan air dalam tangki (g = 10 m/s²). Berapa m/s kelajuan air yang keluar?`,
        s: ['v = √(2 × g × h)', f`*v = 2 × 10 × ${h}`],
        o: [f`v = √${2 * 10 * h}`, f`v = √${10 * h}`, f`v = ${10 * h}`],
        final: f`${v}`,
        h: 'Bandingkan dengan rumusnya. Ada tanda yang hilang?',
        e: f`v = √${2 * 10 * h} = ${v} m/s.`,
      }),
    ),
    t(
      [
        [600, 1000],
        [800, 1000],
        [700, 1000],
      ],
      (b, a) => ({
        q: f`Balok bermassa jenis ${b} kg/m³ mengapung di air (${a} kg/m³). Berapa bagian volumenya yang tercelup?`,
        s: ['Berat balok = gaya apung', f`*Bagian tercelup = ${a} / ${b}`],
        o: [
          f`Bagian tercelup = ${b} / ${a}`,
          f`Bagian tercelup = (${a} - ${b}) / ${a}`,
          f`Bagian tercelup = ${b} × ${a}`,
        ],
        final: f`${b / a}`,
        h: 'Bagian yang tercelup tidak mungkin lebih dari 1.',
        e: f`Bagian tercelup = ρ balok / ρ air = ${b} / ${a} = ${b / a}.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [0.03, 60],
        [0.5, 120],
        [0.02, 300],
      ],
      (Q, s) => ({
        q: f`Debit air ${Q} m³/s mengalir selama ${s} s. Berapa m³ volumenya?`,
        s: ['Debit = volume / waktu', f`*V = ${Q} / ${s}`],
        o: [f`V = ${Q} × ${s}`, f`V = ${s} / ${Q}`, f`V = ${Q} + ${s}`],
        final: f`${Q * s}`,
        h: 'Dari Q = V / t, V didapat dengan membagi atau mengalikan?',
        e: f`V = ${Q} × ${s} = ${Q * s} m³.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-11-5': [
    t(
      [
        [340, 170],
        [340, 680],
        [330, 660],
      ],
      (v, fr) => ({
        q: f`Bunyi berfrekuensi ${fr} Hz merambat ${v} m/s. Berapa m panjang gelombangnya?`,
        s: ['v = λ × f', f`*λ = ${v} × ${fr}`],
        o: [f`λ = ${v} / ${fr}`, f`λ = ${fr} / ${v}`, f`λ = ${v} + ${fr}`],
        final: f`${v / fr}`,
        h: 'Dari v = λ × f, λ didapat dengan membagi v oleh apa?',
        e: f`λ = v / f = ${v} / ${fr} = ${v / fr} m.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [340, 20, 640],
        [340, 40, 600],
        [330, 30, 900],
      ],
      (v, vs, fr) => ({
        q: f`Ambulans bersirene ${fr} Hz mendekati pendengar yang diam dengan kelajuan ${vs} m/s. Cepat rambat bunyi ${v} m/s. Berapa Hz bunyi yang terdengar?`,
        s: [
          'Sumber mendekat, bunyi terdengar lebih tinggi',
          f`*fp = ${v} / (${v} + ${vs}) × ${fr}`,
        ],
        o: [
          f`fp = ${v} / (${v} - ${vs}) × ${fr}`,
          f`fp = (${v} - ${vs}) / ${v} × ${fr}`,
          f`fp = ${fr} + ${vs}`,
        ],
        final: f`${(v / (v - vs)) * fr}`,
        h: 'Hasilnya harus lebih besar dari frekuensi sumber. Penyebutnya harus mengecil atau membesar?',
        e: f`Penyebutnya ${v} - ${vs} = ${v - vs}, jadi fp = ${(v / (v - vs)) * fr} Hz.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [0.85, 340],
        [0.5, 330],
        [0.425, 340],
      ],
      (l, v) => ({
        q: f`Pipa organa terbuka panjangnya ${l} m dan cepat rambat bunyi ${v} m/s. Berapa Hz frekuensi nada dasarnya?`,
        s: ['Nada dasar pipa terbuka: f = v / (2L)', f`*f = ${v} / (4 × ${l})`],
        o: [
          f`f = ${v} / (2 × ${l})`,
          f`f = ${v} × 2 × ${l}`,
          f`f = ${v} / ${l}`,
        ],
        final: f`${v / (2 * l)}`,
        h: 'Rumus dengan angka 4 dipakai untuk pipa apa?',
        e: f`f = ${v} / ${2 * l} = ${v / (2 * l)} Hz. Angka 4 untuk pipa tertutup di satu ujung.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [100, 2],
        [1000, 3],
        [10, 1],
      ],
      (n, k) => ({
        q: f`Taraf intensitas satu mesin 60 dB. Berapa dB taraf intensitas ${n} mesin yang sama?`,
        s: ['TIn = TI₁ + 10 log n', f`*TIn = 60 + 10 × ${n}`],
        o: [f`TIn = 60 + 10 × ${k}`, f`TIn = 60 × ${n}`, f`TIn = 60 + ${k}`],
        final: f`${60 + 10 * k}`,
        h: f`log ${n} bukan ${n}. Berapa nilainya?`,
        e: f`log ${n} = ${k}, jadi TIn = 60 + ${10 * k} = ${60 + 10 * k} dB.`,
      }),
    ),
  ],
  'fisika-11-6': [
    t(
      [
        [2, 80, 3, 30],
        [1, 90, 4, 40],
        [3, 70, 2, 20],
      ],
      (a, ta, b, tb) => ({
        q: f`Air ${a} kg bersuhu ${ta} °C dicampur air ${b} kg bersuhu ${tb} °C. Berapa °C suhu campurannya?`,
        s: ['Kalor lepas = kalor terima', f`*T = (${ta} + ${tb}) / 2`],
        o: [
          f`T = (${a} × ${ta} + ${b} × ${tb}) / ${a + b}`,
          f`T = (${a} × ${ta} + ${b} × ${tb}) / 2`,
          f`T = (${a} × ${tb} + ${b} × ${ta}) / ${a + b}`,
        ],
        final: f`${(a * ta + b * tb) / (a + b)}`,
        h: 'Rata-rata biasa hanya benar jika massanya sama.',
        e: f`Massa ikut dihitung: (${a * ta} + ${b * tb}) / ${a + b} = ${(a * ta + b * tb) / (a + b)} °C.`,
      }),
    ),
    t(
      [
        [400, 0.5, 20, 0.02],
        [200, 0.1, 50, 0.05],
        [80, 2, 30, 0.1],
      ],
      (k, A, dt, l) => ({
        q: f`Plat logam berkonduktivitas ${k} W/m°C, luas ${A} m², dan tebal ${l} m punya beda suhu ${dt} °C. Berapa W laju kalornya?`,
        s: ['H = k × A × ΔT / L', f`*H = ${k} × ${A} × ${l} / ${dt}`],
        o: [
          f`H = ${k} × ${A} × ${dt} / ${l}`,
          f`H = ${k} × ${A} × ${dt} × ${l}`,
          f`H = ${k} × ${dt} / (${A} × ${l})`,
        ],
        final: f`${(k * A * dt) / l}`,
        h: 'Plat yang lebih tebal membuat kalor mengalir lebih lambat. Tebal ada di mana?',
        e: f`H = ${k} × ${A} × ${dt} / ${l} = ${(k * A * dt) / l} W.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [2, 900, 40],
        [0.5, 460, 100],
        [3, 130, 60],
      ],
      (m, c, dt) => ({
        q: f`Logam ${m} kg dengan kalor jenis ${c} J/kg°C naik suhunya ${dt} °C. Berapa J kalor yang diserap?`,
        s: ['Q = m × c × ΔT', f`*Q = ${m} × ${c} / ${dt}`],
        o: [
          f`Q = ${m} × ${c} × ${dt}`,
          f`Q = ${m} × ${c} + ${dt}`,
          f`Q = ${c} × ${dt} / ${m}`,
        ],
        final: f`${m * c * dt}`,
        h: 'Kenaikan suhu lebih besar butuh kalor lebih banyak. Dikali atau dibagi?',
        e: f`Q = ${m} × ${c} × ${dt} = ${m * c * dt} J.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [16800, 2, 4200],
        [36000, 4, 900],
        [23000, 0.5, 460],
      ],
      (Q, m, c) => ({
        q: f`Benda ${m} kg dengan kalor jenis ${c} J/kg°C menyerap ${Q} J. Berapa °C kenaikan suhunya?`,
        s: ['Q = m × c × ΔT', f`*ΔT = ${m} × ${c} / ${Q}`],
        o: [
          f`ΔT = ${Q} / (${m} × ${c})`,
          f`ΔT = ${Q} × ${m} / ${c}`,
          f`ΔT = ${Q} - ${m} × ${c}`,
        ],
        final: f`${Q / (m * c)}`,
        h: 'Dari rumus itu, ΔT didapat dengan membagi Q oleh apa?',
        e: f`ΔT = ${Q} / ${m * c} = ${Q / (m * c)} °C.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-11-7': [
    t(
      [
        [500, 200],
        [800, 350],
        [1200, 450],
      ],
      (Q, W) => ({
        q: f`Gas menerima kalor ${Q} J dan melakukan usaha ${W} J. Berapa J perubahan energi dalamnya?`,
        s: ['ΔU = Q - W', f`*ΔU = ${Q} + ${W}`],
        o: [f`ΔU = ${Q} - ${W}`, f`ΔU = ${W} - ${Q}`, f`ΔU = ${Q} / ${W}`],
        final: f`${Q - W}`,
        h: 'Gas yang melakukan usaha mengeluarkan energi. Jadi dikurangi atau ditambah?',
        e: f`ΔU = ${Q} - ${W} = ${Q - W} J.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [600, 300],
        [500, 400],
        [800, 200],
      ],
      (th, tc) => ({
        q: f`Mesin Carnot bekerja antara ${th} K dan ${tc} K. Berapa persen efisiensinya?`,
        s: ['η = (1 - Tc / Th) × 100', f`*η = (1 - ${th} / ${tc}) × 100`],
        o: [
          f`η = (1 - ${tc} / ${th}) × 100`,
          f`η = (1 + ${tc} / ${th}) × 100`,
          f`η = (${th} - ${tc}) × 100`,
        ],
        final: f`${(1 - tc / th) * 100}`,
        h: 'Suhu mana yang menjadi penyebut: tinggi atau rendah?',
        e: f`η = (1 - ${tc}/${th}) × 100 = ${(1 - tc / th) * 100}%.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [27, 127],
        [77, 227],
      ],
      (a, b) => ({
        q: f`Ubah suhu ${a} °C ke kelvin untuk dipakai pada rumus gas.`,
        s: ['T (K) = t (°C) + 273', f`*T = 273 - ${a}`],
        o: [f`T = ${a} + 273`, f`T = ${a} × 273`, f`T = ${a} + ${b}`],
        h: 'Angka kelvin selalu lebih besar dari angka Celsius.',
        e: f`T = ${a} + 273 = ${a + 273} K.`,
        m: 'unit_conversion',
      }),
    ),
    t(
      [
        [200000, 0.02, 0.05],
        [100000, 0.01, 0.03],
        [300000, 0.04, 0.06],
      ],
      (P, a, b) => ({
        q: f`Gas memuai pada tekanan tetap ${P} Pa dari ${a} m³ menjadi ${b} m³. Berapa J usahanya?`,
        s: ['W = P × ΔV', f`*W = ${P} × ${b}`],
        o: [
          f`W = ${P} × (${b} - ${a})`,
          f`W = ${P} × (${b} + ${a})`,
          f`W = ${P} / (${b} - ${a})`,
        ],
        final: f`${P * (b - a)}`,
        h: 'ΔV itu volume akhir atau perubahan volume?',
        e: f`ΔV = ${b - a} m³, jadi W = ${P} × ${b - a} = ${P * (b - a)} J.`,
      }),
    ),
  ],
  'fisika-12-1': [
    t(
      [
        [2, 3, 3],
        [4, 2, 2],
        [6, 5, 3],
      ],
      (a, b, r) => ({
        q: f`Muatan ${a} μC dan ${b} μC terpisah ${r} m (k = 9 × 10⁹). Berapa N gaya Coulombnya?`,
        s: [`F = k × q₁ × q₂ / r²`, f`*F = 0,009 × ${a} × ${b} / ${r}`],
        o: [
          f`F = 0,009 × ${a} × ${b} / ${r * r}`,
          f`F = 0,009 × ${a} × ${b} × ${r * r}`,
          f`F = 0,009 × (${a} + ${b}) / ${r * r}`,
        ],
        final: f`${(0.009 * a * b) / (r * r)}`,
        h: 'Jarak pada rumus itu berpangkat berapa?',
        e: f`r² = ${r * r}, jadi F = 0,009 × ${a * b} / ${r * r} = ${(0.009 * a * b) / (r * r)} N.`,
      }),
    ),
    t(
      [
        [36, 2],
        [90, 3],
        [160, 4],
      ],
      (F, k) => ({
        q: f`Gaya antara dua muatan ${F} N. Jaraknya dijadikan ${k} kali semula. Berapa N gayanya sekarang?`,
        s: ['F berbanding terbalik dengan r²', f`*F = ${F} / ${k}`],
        o: [f`F = ${F} / ${k * k}`, f`F = ${F} × ${k * k}`, f`F = ${F} × ${k}`],
        final: f`${F / (k * k)}`,
        h: f`Jarak menjadi ${k} kali. Kuadratnya menjadi berapa kali?`,
        e: f`r² menjadi ${k * k} kali, jadi F = ${F} / ${k * k} = ${F / (k * k)} N.`,
      }),
    ),
    t(
      [
        [0.006, 0.002],
        [0.02, 0.004],
        [0.0005, 0.0001],
      ],
      (F, q) => ({
        q: f`Muatan ${q} C mendapat gaya listrik ${F} N. Berapa N/C kuat medan listriknya?`,
        s: ['E = F / q', f`*E = ${F} × ${q}`],
        o: [f`E = ${F} / ${q}`, f`E = ${q} / ${F}`, f`E = ${F} + ${q}`],
        final: f`${F / q}`,
        h: 'Kuat medan adalah gaya untuk setiap 1 coulomb.',
        e: f`E = ${F} / ${q} = ${F / q} N/C.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [0.0002, 12],
        [0.0005, 6],
        [0.001, 9],
      ],
      (C, V) => ({
        q: f`Kapasitor ${C} F dipasang pada tegangan ${V} V. Berapa C muatannya?`,
        s: ['C = q / V', f`*q = ${V} / ${C}`],
        o: [f`q = ${C} × ${V}`, f`q = ${C} / ${V}`, f`q = 1/2 × ${C} × ${V}`],
        final: f`${C * V}`,
        h: 'Dari C = q / V, kedua ruas dikali apa supaya q sendirian?',
        e: f`q = C × V = ${C} × ${V} = ${C * V} C.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-12-2': [
    t(
      [
        [12, 1, 5],
        [9, 0.5, 4],
        [24, 2, 10],
      ],
      (E, r, R) => ({
        q: f`Baterai ${E} V berhambatan dalam ${r} Ω dihubungkan dengan hambatan ${R} Ω. Berapa A kuat arusnya?`,
        s: ['I = ε / (R + r)', f`*I = ${E} / ${R}`],
        o: [
          f`I = ${E} / (${R} + ${r})`,
          f`I = ${E} / (${R} - ${r})`,
          f`I = ${E} × (${R} + ${r})`,
        ],
        final: f`${E / (R + r)}`,
        h: 'Hambatan dalam baterai sudah ikut dihitung?',
        e: f`Hambatan total ${R + r} Ω, jadi I = ${E} / ${R + r} = ${E / (R + r)} A.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [5, 2, 1.5],
        [8, 3, 4],
        [10, 6, 1],
      ],
      (a, b, c) => ({
        q: f`Arus ${a} A masuk ke titik cabang. Dua cabang keluar membawa ${b} A dan ${c} A. Berapa A arus cabang ketiga?`,
        s: [
          'Hukum I Kirchhoff: arus masuk = arus keluar',
          f`*I₃ = ${a} + ${b} + ${c}`,
        ],
        o: [
          f`I₃ = ${a} - ${b} - ${c}`,
          f`I₃ = ${a} - ${b} + ${c}`,
          f`I₃ = ${b} + ${c}`,
        ],
        final: f`${a - b - c}`,
        h: 'Jumlah arus keluar tidak boleh melebihi arus masuk.',
        e: f`I₃ = ${a} - ${b} - ${c} = ${a - b - c} A.`,
      }),
    ),
    t(
      [
        [2, 10],
        [0.5, 40],
        [3, 6],
      ],
      (I, R) => ({
        q: f`Hambatan ${R} Ω dialiri arus ${I} A. Berapa W daya listriknya?`,
        s: ['P = I² × R', f`*P = ${I} × ${R}`],
        o: [
          f`P = ${I * I} × ${R}`,
          f`P = ${I} × ${R * R}`,
          f`P = ${I * I} / ${R}`,
        ],
        final: f`${I * I * R}`,
        h: 'I × R itu tegangan. Daya memakai kuadrat arus.',
        e: f`P = ${I}² × ${R} = ${I * I * R} W.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [4, 6, 10],
        [2, 3, 5],
        [10, 15, 20],
      ],
      (a, b, c) => ({
        q: f`Hambatan ${a} Ω, ${b} Ω, dan ${c} Ω disusun seri. Berapa Ω hambatan totalnya?`,
        s: [
          'Rangkaian seri: arusnya sama di semua hambatan',
          f`*R = 1/${a} + 1/${b} + 1/${c}`,
        ],
        o: [
          f`R = ${a} + ${b} + ${c}`,
          f`R = ${a} × ${b} × ${c}`,
          f`R = (${a} + ${b} + ${c}) / 3`,
        ],
        final: f`${a + b + c}`,
        h: 'Rumus dengan 1/R dipakai untuk rangkaian apa?',
        e: f`Hambatan seri dijumlahkan: ${a} + ${b} + ${c} = ${a + b + c} Ω.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-12-3': [
    t(
      [
        [0.5, 4, 2],
        [0.2, 5, 3],
        [0.04, 10, 0.5],
      ],
      (B, I, L) => ({
        q: f`Kawat ${L} m berarus ${I} A tegak lurus medan magnet ${B} T. Berapa N gaya magnetnya?`,
        s: ['F = B × I × L', f`*F = ${B} × ${I} / ${L}`],
        o: [
          f`F = ${B} × ${I} × ${L}`,
          f`F = ${B} + ${I} × ${L}`,
          f`F = ${I} × ${L} / ${B}`,
        ],
        final: f`${B * I * L}`,
        h: 'Kawat lebih panjang mendapat gaya lebih besar. Dikali atau dibagi?',
        e: f`F = ${B} × ${I} × ${L} = ${B * I * L} N.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [200, 0.05, 0.1],
        [500, 0.02, 0.5],
        [100, 0.3, 0.2],
      ],
      (N, dF, dt) => ({
        q: f`Fluks magnet pada kumparan ${N} lilitan berubah ${dF} Wb dalam ${dt} s. Berapa V GGL induksinya?`,
        s: ['ε = N × ΔΦ / Δt', f`*ε = ${N} × ${dF} × ${dt}`],
        o: [
          f`ε = ${N} × ${dF} / ${dt}`,
          f`ε = ${dF} / ${dt}`,
          f`ε = ${N} × ${dt} / ${dF}`,
        ],
        final: f`${(N * dF) / dt}`,
        h: 'Perubahan yang lebih cepat (waktu kecil) memberi GGL lebih besar. Waktu ada di mana?',
        e: f`ε = ${N} × ${dF} / ${dt} = ${(N * dF) / dt} V.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [220, 1100, 100],
        [240, 600, 50],
        [200, 500, 1250],
      ],
      (Vp, Np, Ns) => ({
        q: f`Trafo ideal: Vp = ${Vp} V, Np = ${Np}, Ns = ${Ns}. Berapa V tegangan sekundernya?`,
        s: ['Vp / Vs = Np / Ns', f`*Vs = ${Vp} × ${Np} / ${Ns}`],
        o: [
          f`Vs = ${Vp} × ${Ns} / ${Np}`,
          f`Vs = ${Np} × ${Ns} / ${Vp}`,
          f`Vs = ${Vp} + ${Np} - ${Ns}`,
        ],
        final: f`${(Vp * Ns) / Np}`,
        h: 'Lilitan lebih sedikit menghasilkan tegangan lebih kecil.',
        e: f`Vs = ${Vp} × ${Ns} / ${Np} = ${(Vp * Ns) / Np} V.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-12-4': [
    t(
      [
        [311, 220],
        [141, 100],
        [170, 120],
      ],
      (m, e) => ({
        q: f`Tegangan maksimum sumber AC ${m} V. Berapa V kira-kira tegangan efektifnya? (√2 ≈ 1,41)`,
        s: ['Vef = Vmaks / √2', f`*Vef ≈ ${m} × 1,41`],
        o: [f`Vef ≈ ${m} / 1,41`, f`Vef ≈ ${m} / 2`, f`Vef ≈ ${m} - 1,41`],
        h: 'Tegangan efektif lebih besar atau lebih kecil dari tegangan maksimum?',
        e: f`Vef ≈ ${m} / 1,41, yaitu sekitar ${e} V.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [50, 0.2],
        [100, 0.1],
        [200, 0.05],
      ],
      (w, L) => ({
        q: f`Induktor ${L} H dipasang pada sumber AC berfrekuensi sudut ${w} rad/s. Berapa Ω reaktansi induktifnya?`,
        s: ['XL = ω × L', f`*XL = 1 / (${w} × ${L})`],
        o: [f`XL = ${w} × ${L}`, f`XL = ${w} / ${L}`, f`XL = ${w} + ${L}`],
        final: f`${w * L}`,
        h: 'Rumus 1/(ω × C) dipakai untuk komponen apa?',
        e: f`XL = ${w} × ${L} = ${w * L} Ω. Bentuk kebalikan dipakai untuk kapasitor.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [30, 80, 40],
        [60, 100, 20],
        [12, 14, 9],
      ],
      (R, xl, xc) => ({
        q: f`Rangkaian RLC seri: R = ${R} Ω, XL = ${xl} Ω, XC = ${xc} Ω. Berapa Ω impedansinya?`,
        s: ['Z = √(R² + (XL - XC)²)', f`*Z = √(${R}² + (${xl} + ${xc})²)`],
        o: [
          f`Z = √(${R}² + ${xl - xc}²)`,
          f`Z = ${R} + ${xl} + ${xc}`,
          f`Z = √(${R}² - ${xl - xc}²)`,
        ],
        final: f`${Math.hypot(R, xl - xc)}`,
        h: 'XL dan XC saling mengurangi atau saling menambah?',
        e: f`XL - XC = ${xl - xc}, jadi Z = √(${R * R} + ${(xl - xc) ** 2}) = ${Math.hypot(R, xl - xc)} Ω.`,
      }),
    ),
    t(
      [
        [220, 5, 0.8],
        [100, 2, 0.6],
        [200, 4, 0.9],
      ],
      (V, I, c) => ({
        q: f`Alat AC bertegangan efektif ${V} V, arus efektif ${I} A, dan faktor daya ${c}. Berapa W daya rata-ratanya?`,
        s: ['P = V × I × cos φ', f`*P = ${V} × ${I}`],
        o: [
          f`P = ${V} × ${I} × ${c}`,
          f`P = ${V} × ${I} / ${c}`,
          f`P = ${V} × ${c}`,
        ],
        final: f`${V * I * c}`,
        h: 'Faktor daya (cos φ) sudah ikut dikalikan?',
        e: f`P = ${V} × ${I} × ${c} = ${V * I * c} W. Hasil ${V * I} adalah daya semu.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-12-5': [
    t([[100], [1000], [6]], (fr) => ({
      q: f`Gelombang radio berfrekuensi ${fr} MHz. Berapa m panjang gelombangnya? (c = 300.000.000 m/s)`,
      s: [f`f = ${fr} MHz = ${fr * 1e6} Hz`, f`*λ = ${fr * 1e6} / 300.000.000`],
      o: [
        f`λ = 300.000.000 / ${fr * 1e6}`,
        f`λ = 300.000.000 / ${fr}`,
        f`λ = 300.000.000 × ${fr * 1e6}`,
      ],
      final: f`${3e8 / (fr * 1e6)}`,
      h: 'Dari c = λ × f, λ = c dibagi apa?',
      e: f`λ = c / f = 300.000.000 / ${fr * 1e6} = ${3e8 / (fr * 1e6)} m.`,
      m: 'formula_swap',
    })),
    t([[2], [4], [10]], (ms) => ({
      q: f`Radar menerima pantulan gelombang ${ms} milisekon setelah dikirim. Berapa km jarak bendanya? (c = 300.000 km/s)`,
      s: [f`Waktu = ${ms / 1000} s`, f`*Jarak = 300.000 × ${ms / 1000}`],
      o: [
        f`Jarak = 300.000 × ${ms / 1000} / 2`,
        f`Jarak = 300.000 / ${ms / 1000}`,
        f`Jarak = 300.000 × ${ms}`,
      ],
      final: f`${(300000 * ms) / 1000 / 2}`,
      h: 'Gelombang radar pergi lalu kembali. Jarak ke benda hanya sekali jalan.',
      e: f`Dibagi dua karena bolak-balik: ${300 * ms} / 2 = ${150 * ms} km.`,
    })),
  ],
  'fisika-12-6': [
    t([[12.4], [6.2], [24.8]], (e) => ({
      q: f`Energi foton sebesar ${e} eV. Berapa Å panjang gelombangnya? (hc = 12.400 eV·Å)`,
      s: ['E = hc / λ', f`*λ = ${e} / 12.400`],
      o: [f`λ = 12.400 / ${e}`, f`λ = 12.400 × ${e}`, f`λ = 12.400 - ${e}`],
      final: f`${12400 / e}`,
      h: 'Dari E = hc / λ, tukar posisi E dan λ.',
      e: f`λ = hc / E = 12.400 / ${e} = ${12400 / e} Å.`,
      m: 'formula_swap',
    })),
    t([[2], [4], [5]], (n) => ({
      q: f`Energi elektron hidrogen di kulit n: E = -13,6 / n² eV. Hitung untuk n = ${n}.`,
      s: ['Masukkan n ke rumus', f`*E = -13,6 / ${n}`],
      o: [
        f`E = -13,6 / ${n * n}`,
        f`E = -13,6 × ${n * n}`,
        f`E = 13,6 / ${n * n}`,
      ],
      final: f`${-13.6 / (n * n)}`,
      h: 'n pada rumus itu berpangkat berapa?',
      e: f`n² = ${n * n}, jadi E = ${-13.6 / (n * n)} eV.`,
    })),
    t([[2900], [5800], [290]], (T) => ({
      q: f`Benda hitam bersuhu ${T} K. Berapa m panjang gelombang puncaknya? (tetapan Wien 0,0029 m·K)`,
      s: ['λ × T = 0,0029', f`*λ = 0,0029 × ${T}`],
      o: [f`λ = 0,0029 / ${T}`, f`λ = ${T} / 0,0029`, f`λ = 0,0029 + ${T}`],
      final: f`${0.0029 / T}`,
      h: 'Suhu lebih tinggi membuat panjang gelombang puncak lebih pendek.',
      e: f`λ = 0,0029 / ${T} = ${0.0029 / T} m.`,
      m: 'formula_swap',
    })),
  ],
  'fisika-12-7': [
    t(
      [
        [10, 0.8, 0.6],
        [20, 0.6, 0.8],
        [5, 0.8, 0.6],
      ],
      (L, v, k) => ({
        q: f`Pesawat sepanjang ${L} m (diam) bergerak ${v}c. Berapa m panjangnya menurut pengamat di Bumi? (√(1 - ${v}²) = ${k})`,
        s: ['L = L₀ × √(1 - v²/c²)', f`*L = ${L} / ${k}`],
        o: [f`L = ${L} × ${k}`, f`L = ${L} × ${v}`, f`L = ${L} × ${1 + k}`],
        final: f`${L * k}`,
        h: 'Benda bergerak tampak lebih pendek atau lebih panjang?',
        e: f`Panjang menyusut: L = ${L} × ${k} = ${L * k} m.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [6, 0.8, 0.6],
        [12, 0.8, 0.6],
        [4, 0.6, 0.8],
      ],
      (T, v, k) => ({
        q: f`Jam di pesawat yang bergerak ${v}c mencatat ${T} s. Berapa s menurut pengamat di Bumi? (√(1 - ${v}²) = ${k})`,
        s: ['Δt = Δt₀ / √(1 - v²/c²)', f`*Δt = ${T} × ${k}`],
        o: [f`Δt = ${T} / ${k}`, f`Δt = ${T} / ${v}`, f`Δt = ${T} - ${k}`],
        final: f`${T / k}`,
        h: 'Menurut pengamat di Bumi, waktunya memanjang atau memendek?',
        e: f`Waktu memuai: Δt = ${T} / ${k} = ${T / k} s.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [0.5, 0.4],
        [0.6, 0.5],
        [0.8, 0.5],
      ],
      (u, v) => ({
        q: f`Pesawat bergerak ${v}c menembakkan peluru ${u}c searah geraknya. Berapa c kecepatan peluru menurut Bumi?`,
        s: [
          'Kecepatan mendekati c tidak dijumlahkan biasa',
          f`*u = ${u} + ${v} = ${u + v}`,
        ],
        o: [
          f`u = (${u} + ${v}) / (1 + ${u} × ${v})`,
          f`u = (${u} + ${v}) / (1 - ${u} × ${v})`,
          f`u = (${u} - ${v}) / (1 + ${u} × ${v})`,
        ],
        h: 'Rumus relativistik punya penyebut yang membuat hasilnya selalu kurang dari c.',
        e: f`u = ${u + v} / ${1 + u * v}, hasilnya tetap di bawah kecepatan cahaya.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-12-8': [
    t(
      [
        [5, 2.3],
        [4.1, 2.1],
        [6.2, 4.5],
      ],
      (E, W) => ({
        q: f`Foton ${E} eV mengenai logam dengan fungsi kerja ${W} eV. Berapa eV energi kinetik maksimum elektronnya?`,
        s: ['Ek = E - W₀', f`*Ek = ${E} + ${W}`],
        o: [f`Ek = ${E} - ${W}`, f`Ek = ${W} - ${E}`, f`Ek = ${E} / ${W}`],
        final: f`${E - W}`,
        h: 'Sebagian energi foton dipakai untuk melepaskan elektron.',
        e: f`Ek = ${E} - ${W} = ${E - W} eV.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [3100, 4],
        [6200, 2],
        [2480, 5],
      ],
      (l, e) => ({
        q: f`Cahaya memiliki panjang gelombang ${l} Å. Berapa eV energi fotonnya? (hc = 12.400 eV·Å)`,
        s: ['E = hc / λ', f`*E = 12.400 × ${l}`],
        o: [f`E = 12.400 / ${l}`, f`E = ${l} / 12.400`, f`E = 12.400 - ${l}`],
        final: f`${e}`,
        h: 'Panjang gelombang lebih pendek berarti energi lebih besar. λ di pembilang atau penyebut?',
        e: f`E = 12.400 / ${l} = ${e} eV.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [100, 2],
        [500, 4],
        [200, 3],
      ],
      (n, e) => ({
        q: f`Sumber cahaya memancarkan ${n} foton, masing-masing ${e} eV. Berapa eV energi totalnya?`,
        s: ['E total = n × E satu foton', f`*E total = ${n} + ${e}`],
        o: [
          f`E total = ${n} × ${e}`,
          f`E total = ${n} / ${e}`,
          f`E total = ${n} - ${e}`,
        ],
        final: f`${n * e}`,
        h: 'Setiap foton membawa energi yang sama. Dijumlah sekali atau dikalikan banyak foton?',
        e: f`${n} × ${e} = ${n * e} eV.`,
      }),
    ),
  ],
  'fisika-12-9': [
    t(
      [
        [80, 3, 4],
        [200, 2, 3],
        [96, 4, 5],
      ],
      (N, T, n) => ({
        q: f`Zat radioaktif ${N} gram punya waktu paruh ${T} hari. Berapa gram sisanya setelah ${T * n} hari?`,
        s: [
          f`Banyak waktu paruh = ${T * n} / ${T} = ${n}`,
          f`*Sisa = ${N} / (2 × ${n})`,
        ],
        o: [
          f`Sisa = ${N} / ${2 ** n}`,
          f`Sisa = ${N} / ${n + 1}`,
          f`Sisa = ${N} × ${2 ** n}`,
        ],
        final: f`${N / 2 ** n}`,
        h: 'Setiap waktu paruh, sisanya dibagi dua lagi. Itu perkalian atau pangkat?',
        e: f`Sisa = ${N} / 2${sup(n)} = ${N / 2 ** n} gram.`,
      }),
    ),
    t(
      [
        [238, 92, 'uranium'],
        [226, 88, 'radium'],
        [210, 84, 'polonium'],
      ],
      (A, Z, n) => ({
        q: `Inti ${n} (A = ${A}, Z = ${Z}) memancarkan sinar alfa. Tentukan nomor massa dan nomor atom inti hasilnya.`,
        s: [
          'Alfa punya nomor massa 4 dan nomor atom 2',
          `*A = ${A} - 2 = ${A - 2} dan Z = ${Z} - 4 = ${Z - 4}`,
        ],
        o: [
          `A = ${A} - 4 = ${A - 4} dan Z = ${Z} - 2 = ${Z - 2}`,
          `A = ${A} dan Z = ${Z} + 1 = ${Z + 1}`,
          `A = ${A} + 4 = ${A + 4} dan Z = ${Z} + 2 = ${Z + 2}`,
        ],
        h: 'Nomor massa berkurang berapa, dan nomor atom berkurang berapa?',
        e: `Nomor massa berkurang 4 dan nomor atom berkurang 2: A = ${A - 4}, Z = ${Z - 2}.`,
      }),
    ),
    t(
      [
        [0.03, 27.9],
        [0.2, 186],
        [0.1, 93],
      ],
      (dm, E) => ({
        q: f`Defek massa suatu inti ${dm} sma. Berapa MeV energi ikatnya? (1 sma = 930 MeV)`,
        s: ['E = Δm × 930', f`*E = 930 / ${dm}`],
        o: [f`E = ${dm} × 930`, f`E = ${dm} + 930`, f`E = ${dm} / 930`],
        final: f`${E}`,
        h: 'Defek massa lebih besar berarti energi ikat lebih besar.',
        e: f`E = ${dm} × 930 = ${E} MeV.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-10-4': [
    t([[20], [30], [50]], (v) => ({
      q: `Bola ditendang ${v} m/s dengan sudut elevasi α. Diketahui sin α = 0,6 dan g = 10 m/s². Hitung waktu untuk mencapai titik tertinggi.`,
      s: ['Di titik tertinggi, kecepatan vertikalnya nol', `*t = ${v} / 10`],
      o: [`t = ${v} × 0,6 / 10`, `t = ${v} × 0,6 × 10`, `t = 10 / ${v}`],
      final: f`${(v * 0.6) / 10}`,
      h: 'Yang diperlambat gravitasi hanya komponen vertikal kecepatannya.',
      e: f`Kecepatan vertikal awal ${v} × 0,6 = ${v * 0.6} m/s, jadi t = ${(v * 0.6) / 10} s.`,
      m: 'formula_swap',
    })),
    t(
      [
        [10, 20, 2],
        [15, 45, 3],
        [8, 80, 4],
      ],
      (v, h, w) => ({
        q: `Benda dilempar mendatar ${v} m/s dari ketinggian ${h} m (g = 10 m/s²). Hitung jarak mendatar saat benda sampai di tanah.`,
        s: [`Waktu jatuh = √(2 × ${h} / 10) = ${w}`, `*Jarak = ${v} × ${h}`],
        o: [
          `Jarak = ${v} × ${w}`,
          `Jarak = ${v} / ${w}`,
          `Jarak = ${v} + ${w}`,
        ],
        final: `${v * w}`,
        h: 'Jarak = kecepatan × waktu. Apakah yang kamu pakai waktu?',
        e: `Arah mendatar bergerak beraturan: ${v} × ${w} = ${v * w} m.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [6, 3],
        [10, 5],
        [8, 4],
      ],
      (v, r) => ({
        q: `Mobil mainan bergerak melingkar dengan kelajuan ${v} m/s pada lintasan berjari-jari ${r} m. Hitung percepatan sentripetalnya.`,
        s: [
          'Percepatan sentripetal mengarah ke pusat lingkaran',
          `*a = ${v} / ${r}`,
        ],
        o: [`a = ${v}² / ${r}`, `a = ${v}² × ${r}`, `a = ${v} × ${r}`],
        final: `${(v * v) / r}`,
        h: 'Ada pangkat yang tertinggal pada kelajuannya.',
        e: `a = v² / r = ${v * v} / ${r} = ${(v * v) / r} m/s².`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-11-8': [
    t(
      [
        [2, 6],
        [4, 5],
        [10, 3],
      ],
      (m, v) => ({
        q: `Benda ${m} kg bergerak ${v} m/s. Hitung energi kinetiknya.`,
        s: [
          'Energi kinetik bergantung pada massa dan kelajuan',
          `*Ek = 1/2 × ${m} × ${v}`,
        ],
        o: [
          `Ek = 1/2 × ${m} × ${v}²`,
          `Ek = ${m} × ${v}²`,
          `Ek = 1/2 × ${m}² × ${v}`,
        ],
        final: `${(m * v * v) / 2}`,
        h: 'Pada rumus energi kinetik, besaran mana yang dikuadratkan?',
        e: `Ek = 1/2 mv² = 1/2 × ${m} × ${v * v} = ${(m * v * v) / 2} J.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [2, 3, 7],
        [4, 2, 5],
        [6, 1, 4],
      ],
      (m, a, b) => ({
        q: `Benda ${m} kg dipercepat dari ${a} m/s menjadi ${b} m/s. Hitung usaha totalnya.`,
        s: [
          'Usaha total sama dengan perubahan energi kinetik',
          `*W = 1/2 × ${m} × (${b} - ${a})²`,
        ],
        o: [
          `W = 1/2 × ${m} × (${b}² - ${a}²)`,
          `W = 1/2 × ${m} × (${b}² + ${a}²)`,
          `W = ${m} × (${b} - ${a})`,
        ],
        final: `${(m * (b * b - a * a)) / 2}`,
        h: 'Kuadratkan dulu setiap kelajuan, baru dikurangkan.',
        e: `W = 1/2 × ${m} × (${b * b} - ${a * a}) = ${(m * (b * b - a * a)) / 2} J.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [0.5, 20, 0.1],
        [0.2, 30, 0.02],
        [0.4, 10, 0.05],
      ],
      (m, v, w) => ({
        q: f`Bola ${m} kg yang diam ditendang sehingga bergerak ${v} m/s. Kaki menyentuh bola selama ${w} s. Hitung gaya rata-ratanya.`,
        s: [
          f`Impuls = perubahan momentum = ${m} × ${v} = ${m * v}`,
          f`*F = ${m * v} × ${w}`,
        ],
        o: [
          f`F = ${m * v} / ${w}`,
          f`F = ${w} / ${m * v}`,
          f`F = ${m * v} + ${w}`,
        ],
        final: f`${(m * v) / w}`,
        h: 'Impuls = F × t. Jadi F didapat dengan mengali atau membagi?',
        e: f`F = impuls / waktu = ${m * v} / ${w} = ${(m * v) / w} N.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [2, 6, 4],
        [3, 8, 1],
        [1, 10, 4],
      ],
      (a, v, b) => ({
        q: `Troli ${a} kg bergerak ${v} m/s menabrak troli ${b} kg yang diam, lalu keduanya menempel. Hitung kecepatan akhirnya.`,
        s: [`Momentum awal = ${a} × ${v} = ${a * v}`, `*v = ${a * v} / ${b}`],
        o: [
          `v = ${a * v} / (${a} + ${b})`,
          `v = ${a * v} / ${a}`,
          `v = ${a * v} × (${a} + ${b})`,
        ],
        final: f`${(a * v) / (a + b)}`,
        h: 'Setelah menempel, berapa massa yang bergerak bersama?',
        e: f`Massa gabungan ${a + b} kg, jadi v = ${a * v} / ${a + b} = ${(a * v) / (a + b)} m/s.`,
      }),
    ),
    t(
      [
        [5, 10],
        [20, 20],
        [45, 30],
      ],
      (h, v) => ({
        q: `Benda dilepas dari ketinggian ${h} m (g = 10 m/s²). Hitung kelajuannya saat sampai di tanah dengan kekekalan energi.`,
        s: ['m × g × h = 1/2 × m × v²', `*v² = 10 × ${h}`],
        o: [`v² = 2 × 10 × ${h}`, `v² = 1/2 × 10 × ${h}`, `v² = 10 × ${h}²`],
        final: `${v}`,
        h: 'Pindahkan 1/2 ke ruas lain. Menjadi berapa?',
        e: `v² = 2gh = ${20 * h}, jadi v = ${v} m/s.`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-11-9': [
    t(
      [
        [20, 0.3],
        [50, 0.4],
        [15, 0.2],
      ],
      (F, d) => ({
        q: f`Gaya ${F} N bekerja tegak lurus pada kunci inggris sejauh ${d} m dari poros. Hitung momen gayanya.`,
        s: ['Momen gaya adalah penyebab benda berputar', f`*τ = ${F} / ${d}`],
        o: [f`τ = ${F} × ${d}`, f`τ = ${d} / ${F}`, f`τ = ${F} + ${d}`],
        final: f`${F * d}`,
        h: 'Kunci yang lebih panjang membuat momen gaya lebih besar atau lebih kecil?',
        e: f`τ = F × d = ${F} × ${d} = ${F * d} Nm.`,
        m: 'formula_swap',
      }),
    ),
    t(
      [
        [300, 2, 400],
        [250, 2, 200],
        [450, 1, 300],
      ],
      (a, d, b) => ({
        q: `Ani dengan berat ${a} N duduk ${d} m dari poros jungkat-jungkit. Berapa jauh Budi dengan berat ${b} N harus duduk supaya seimbang?`,
        s: [
          `Momen gaya kiri = momen gaya kanan: ${a} × ${d} = ${b} × x`,
          `*x = ${a * d} × ${b}`,
        ],
        o: [
          f`x = ${a * d} / ${b}`,
          f`x = ${b} / ${a * d}`,
          `x = ${b} × ${d} / ${a}`,
        ],
        final: f`${(a * d) / b}`,
        h: `Untuk mendapat x, ruas kiri dikali atau dibagi ${b}?`,
        e: f`x = ${a * d} / ${b} = ${(a * d) / b} m.`,
      }),
    ),
    t(
      [
        [40, 0.5],
        [60, 2],
        [100, 0.4],
      ],
      (F, d) => ({
        q: f`Gaya ${F} N bekerja pada batang sejauh ${d} m dari poros dan membentuk sudut 30 derajat dengan batang (sin 30 derajat = 0,5). Hitung momen gayanya.`,
        s: [
          'Hanya komponen gaya yang tegak lurus batang yang memutar',
          f`*τ = ${F} × ${d}`,
        ],
        o: [
          f`τ = ${F} × ${d} × 0,5`,
          f`τ = ${F} × ${d} / 0,5`,
          f`τ = ${F} × ${d} × 30`,
        ],
        final: f`${F * d * 0.5}`,
        h: 'Gayanya miring. Berapa bagian yang tegak lurus batang?',
        e: f`τ = F × d × sin 30 = ${F * d * 0.5} Nm.`,
      }),
    ),
    t(
      [
        [4, 0.5],
        [2, 0.2],
        [10, 0.4],
      ],
      (m, r) => ({
        q: f`Silinder pejal ${m} kg berjari-jari ${r} m berputar pada sumbunya. Hitung momen inersianya (I = 1/2 mr²).`,
        s: [
          'Momen inersia bergantung pada massa dan jari-jari',
          f`*I = 1/2 × ${m} × ${r}`,
        ],
        o: [
          f`I = 1/2 × ${m} × ${r}²`,
          f`I = ${m} × ${r}²`,
          f`I = 1/2 × ${m}² × ${r}`,
        ],
        final: f`${0.5 * m * r * r}`,
        h: 'Periksa pangkat pada jari-jarinya.',
        e: f`I = 1/2 × ${m} × ${r * r} = ${0.5 * m * r * r} kg m².`,
        m: 'formula_swap',
      }),
    ),
  ],
  'fisika-12-10': [
    t(
      [
        ['1011', 11, 7, 13],
        ['1101', 13, 11, 14],
        ['10010', 18, 9, 20],
      ],
      (b, v, x, y) => ({
        q: `Ubah bilangan biner ${b} ke desimal.`,
        s: [
          'Nilai tempat biner dari kanan: 1, 2, 4, 8, 16, ...',
          `*Nilainya ${[...b].filter((c) => c === '1').length}`,
        ],
        o: [`Nilainya ${v}`, `Nilainya ${x}`, `Nilainya ${y}`],
        final: `${v}`,
        h: 'Jumlahkan nilai tempatnya, bukan banyak angka 1.',
        e: `Jumlahkan nilai tempat yang berisi angka 1. Hasilnya ${v}.`,
      }),
    ),
    t(
      [
        [5, '101', '111', '110'],
        [6, '110', '011', '101'],
        [12, '1100', '1010', '0011'],
      ],
      (n, b, x, y) => ({
        q: `Ubah bilangan desimal ${n} ke biner.`,
        s: [
          `Tulis ${n} sebagai jumlah dari 8, 4, 2, dan 1`,
          `*Bilangan binernya 1${n}`,
        ],
        o: [
          `Bilangan binernya ${b}`,
          `Bilangan binernya ${x}`,
          `Bilangan binernya ${y}`,
        ],
        h: 'Biner hanya memakai dua angka: 0 dan 1.',
        e: `${n} dalam biner adalah ${b}.`,
      }),
    ),
  ],
}
