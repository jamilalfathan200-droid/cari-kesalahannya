import { f, frac, fracEq, gcd, sup, t, type Template } from '../build'

const lcm = (a: number, b: number) => (a * b) / gcd(a, b)
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

export const matematikaSmp: Record<string, Template[]> = {
  'matematika-7-1': [
    t(
      [
        [7, 12],
        [5, 14],
        [9, 23],
      ],
      (a, b) => ({
        q: f`Hitung ${-a} + ${b}.`,
        s: [f`${-a} + ${b}`, f`*= -(${a} + ${b})`, f`= ${-(a + b)}`],
        o: [f`= ${b} - ${a}`, f`= ${a} - ${b}`, f`= ${a} + ${b}`],
        final: f`${b - a}`,
        h: f`Mulai dari ${-a} di garis bilangan, lalu maju ${b} langkah. Melewati nol atau tidak?`,
        e: f`Tandanya berbeda, jadi yang dihitung selisihnya: ${b} - ${a} = ${b - a}. Hasilnya positif karena ${b} lebih besar.`,
      }),
    ),
    t(
      [
        [8, 5],
        [4, 9],
        [15, 6],
      ],
      (a, b) => ({
        q: f`Hitung ${a} - (${-b}).`,
        s: [f`${a} - (${-b})`, f`*= ${a} - ${b}`, f`= ${a - b}`],
        o: [f`= ${a} + ${b}`, f`= ${-a} - ${b}`, f`= ${-a} + ${b}`],
        final: f`${a + b}`,
        h: 'Mengurangi bilangan negatif sama dengan melakukan apa?',
        e: f`Dua tanda minus yang berdampingan menjadi plus: ${a} - (${-b}) = ${a} + ${b} = ${a + b}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [6, 7],
        [9, 4],
        [12, 3],
      ],
      (a, b) => ({
        q: f`Hitung ${-a} × (${-b}) - 10.`,
        s: [f`${-a} × (${-b}) - 10`, f`*= ${-a * b} - 10`, f`= ${-a * b - 10}`],
        o: [f`= ${a * b} - 10`, f`= ${a * b} + 10`, f`= ${-a * b} + 10`],
        final: f`${a * b - 10}`,
        h: 'Negatif dikali negatif hasilnya bilangan positif atau negatif?',
        e: f`Negatif × negatif = positif, jadi ${-a} × (${-b}) = ${a * b}. Lalu ${a * b} - 10 = ${a * b - 10}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [20, 12, 4],
        [30, 18, 6],
        [50, 40, 8],
      ],
      (a, b, c) => ({
        q: f`Hitung ${a} - ${b} : ${c}.`,
        s: [f`${a} - ${b} : ${c}`, f`*= ${a - b} : ${c}`, f`= ${(a - b) / c}`],
        o: [f`= ${a} - ${b / c}`, f`= ${a} + ${b / c}`, f`= ${b} - ${a}`],
        final: f`${a - b / c}`,
        h: 'Pengurangan dan pembagian: mana yang dikerjakan lebih dulu?',
        e: f`Pembagian didahulukan: ${b} : ${c} = ${b / c}. Lalu ${a} - ${b / c} = ${a - b / c}.`,
        m: 'order_of_operations',
      }),
    ),
    t(
      [
        [-3, 8, 5],
        [-6, 10, 7],
        [-2, 9, 4],
      ],
      (a, b, c) => ({
        q: f`Suhu pagi hari ${a} °C. Siang naik ${b} °C, lalu malam turun ${c} °C. Berapa suhu malam itu?`,
        s: [
          f`Siang: ${a} + ${b} = ${a + b}`,
          f`*Malam: ${a + b} + ${c} = ${a + b + c}`,
          f`Suhu malam ${a + b + c} °C`,
        ],
        o: [
          f`Malam: ${a + b} - ${c} = ${a + b - c}`,
          f`Malam: ${c} - (${a}) = ${c - a}`,
          f`Malam: ${b} + ${c} = ${b + c}`,
        ],
        h: 'Suhu yang turun ditulis dengan penjumlahan atau pengurangan?',
        e: f`Suhu turun berarti dikurangi: ${a + b} - ${c} = ${a + b - c}. Jadi suhu malam ${a + b - c} °C.`,
      }),
    ),
    t(
      [
        [12, 18],
        [8, 20],
        [15, 25],
      ],
      (a, b) => ({
        q: f`Lampu A menyala tiap ${a} detik dan lampu B tiap ${b} detik. Keduanya baru menyala bersama. Berapa detik lagi keduanya menyala bersama?`,
        s: [
          'Cari KPK dari kedua waktu',
          f`*KPK dari ${a} dan ${b} = ${gcd(a, b)}`,
          f`Keduanya menyala bersama ${gcd(a, b)} detik lagi`,
        ],
        o: [
          f`KPK dari ${a} dan ${b} = ${lcm(a, b)}`,
          f`KPK dari ${a} dan ${b} = ${a + b}`,
          f`KPK dari ${a} dan ${b} = ${a * b}`,
        ],
        h: f`KPK adalah kelipatan yang sama. Apakah ${gcd(a, b)} kelipatan dari ${a}?`,
        e: f`${gcd(a, b)} adalah FPB-nya. KPK dari ${a} dan ${b} adalah ${lcm(a, b)}, jadi keduanya menyala bersama lagi setelah ${lcm(a, b)} detik.`,
      }),
    ),
  ],
  'matematika-7-2': [
    t(
      [
        [1, 4, 2, 5],
        [2, 3, 1, 5],
        [3, 4, 1, 6],
      ],
      (a, b, c, d) => {
        const l = lcm(b, d)
        return {
          q: f`Hitung ${a}/${b} + ${c}/${d}.`,
          s: [f`${a}/${b} + ${c}/${d}`, f`*= ${a + c}/${b + d}`],
          o: [
            f`= ${(a * l) / b}/${l} + ${(c * l) / d}/${l}`,
            f`= ${a * c}/${b * d}`,
            f`= ${a}/${l} + ${c}/${l}`,
          ],
          final: frac(a * d + c * b, b * d),
          h: f`Penyebut ${b} dan ${d} berbeda. Apa yang harus dilakukan sebelum menjumlahkan?`,
          e: f`Samakan penyebut menjadi ${l}: ${(a * l) / b}/${l} + ${(c * l) / d}/${l} = ${frac(a * d + c * b, b * d)}.`,
          m: 'fraction_add',
        }
      },
    ),
    t(
      [
        [3, 4, 2, 5],
        [5, 6, 3, 7],
        [2, 9, 4, 3],
      ],
      (a, b, c, d) => ({
        q: f`Hitung ${a}/${b} : ${c}/${d}.`,
        s: [
          f`${a}/${b} : ${c}/${d}`,
          f`*= ${a}/${b} × ${c}/${d}`,
          f`= ${frac(a * c, b * d)}`,
        ],
        o: [
          f`= ${a}/${b} × ${d}/${c}`,
          f`= ${b}/${a} × ${c}/${d}`,
          f`= ${b}/${a} × ${d}/${c}`,
        ],
        final: frac(a * d, b * c),
        h: 'Saat pembagian diubah menjadi perkalian, pecahan mana yang dibalik?',
        e: f`Membagi sama dengan mengalikan kebalikan pecahan kedua: ${a}/${b} × ${d}/${c} = ${frac(a * d, b * c)}.`,
      }),
    ),
    t(
      [
        [0.35, 100],
        [0.08, 100],
        [0.125, 1000],
      ],
      (x, d) => ({
        q: f`Ubah ${x} menjadi pecahan paling sederhana.`,
        s: [
          f`Banyak angka di belakang koma: ${Math.log10(d)}`,
          f`*${x} = ${Math.round(x * d)}/${d / 10}`,
          f`= ${frac(Math.round(x * d), d / 10)}`,
        ],
        o: [
          f`${x} = ${Math.round(x * d)}/${d}`,
          f`${x} = ${Math.round(x * d)}/${d * 10}`,
          f`${x} = ${d}/${Math.round(x * d)}`,
        ],
        final: frac(Math.round(x * d), d),
        h: 'Satu angka di belakang koma berarti per 10. Kalau lebih banyak, per berapa?',
        e: f`Ada ${Math.log10(d)} angka di belakang koma, jadi penyebutnya ${d}: ${Math.round(x * d)}/${d} = ${frac(Math.round(x * d), d)}.`,
      }),
    ),
    t(
      [
        [2, 1, 3, 4],
        [3, 2, 5, 2],
        [1, 3, 4, 6],
      ],
      (w, a, b, k) => ({
        q: f`Hitung ${w} ${a}/${b} × ${k}.`,
        s: [
          f`${w} ${a}/${b} × ${k}`,
          f`*= ${w + a}/${b} × ${k}`,
          f`= ${frac((w + a) * k, b)}`,
        ],
        o: [
          f`= ${w * b + a}/${b} × ${k}`,
          f`= ${w * a}/${b} × ${k}`,
          f`= ${w * b * a}/${b} × ${k}`,
        ],
        final: frac((w * b + a) * k, b),
        h: f`Bilangan ${w} itu sama dengan berapa per ${b}?`,
        e: f`${w} ${a}/${b} = (${w} × ${b} + ${a})/${b} = ${w * b + a}/${b}. Lalu dikali ${k} menjadi ${frac((w * b + a) * k, b)}.`,
      }),
    ),
    t(
      [
        [-2, 3, -3, 4],
        [-1, 2, -3, 5],
        [-5, 6, -7, 8],
      ],
      (a, b, c, d) => {
        const l = lcm(b, d)
        const [p, q] = [(a * l) / b, (c * l) / d]
        const big = p > q
        const [x, y] = [f`${a}/${b}`, f`${c}/${d}`]
        return {
          q: f`Mana yang lebih besar, ${x} atau ${y}?`,
          s: [
            f`${x} = ${p}/${l} dan ${y} = ${q}/${l}`,
            f`*${p} ${big ? '<' : '>'} ${q}, jadi ${big ? y : x} lebih besar`,
          ],
          o: [
            f`${p} ${big ? '>' : '<'} ${q}, jadi ${big ? x : y} lebih besar`,
            'Keduanya sama besar',
            'Bilangan negatif tidak bisa dibandingkan',
          ],
          h: f`Di garis bilangan, mana yang lebih kanan: ${p} atau ${q}?`,
          e: f`Pada bilangan negatif, yang lebih dekat ke nol lebih besar. ${Math.max(p, q)} lebih dekat ke nol, jadi ${big ? x : y} lebih besar.`,
        }
      },
    ),
  ],
  'matematika-7-3': [
    t(
      [
        [3, 5, 40],
        [2, 7, 45],
        [4, 5, 63],
      ],
      (a, b, n) => ({
        q: f`Perbandingan kelereng Adi dan Budi ${a} : ${b}. Jumlah kelereng mereka ${n}. Berapa kelereng Adi?`,
        s: [
          f`Jumlah bagian = ${a} + ${b} = ${a + b}`,
          f`*Kelereng Adi = ${b}/${a + b} × ${n}`,
          f`= ${(b * n) / (a + b)}`,
        ],
        o: [
          f`Kelereng Adi = ${a}/${a + b} × ${n}`,
          f`Kelereng Adi = ${a}/${b} × ${n}`,
          f`Kelereng Adi = ${a + b}/${a} × ${n}`,
        ],
        final: f`${(a * n) / (a + b)}`,
        h: 'Adi punya berapa bagian dari seluruh bagian?',
        e: f`Adi mendapat ${a} dari ${a + b} bagian: ${a}/${a + b} × ${n} = ${(a * n) / (a + b)}.`,
      }),
    ),
    t(
      [
        [3, 12000, 5],
        [4, 26000, 6],
        [2, 15000, 7],
      ],
      (a, p, b) => ({
        q: f`Harga ${a} buku tulis Rp${p}. Berapa harga ${b} buku tulis?`,
        s: [
          'Buku dan harga: perbandingan senilai',
          f`*Harga 1 buku = ${p} × ${a}`,
          f`Harga ${b} buku = ${p * a * b}`,
        ],
        o: [
          f`Harga 1 buku = ${p} : ${a}`,
          f`Harga 1 buku = ${p} - ${a}`,
          f`Harga 1 buku = ${p} : ${b}`,
        ],
        final: f`${(p / a) * b}`,
        h: f`Kalau ${a} buku seharga Rp${p}, satu buku lebih mahal atau lebih murah dari itu?`,
        e: f`Satu buku = ${p} : ${a} = ${p / a}. Jadi ${b} buku = ${b} × ${p / a} = Rp${(p / a) * b}.`,
      }),
    ),
    t(
      [
        [4, 15, 6],
        [6, 10, 5],
        [3, 20, 12],
      ],
      (a, d, b) => ({
        q: f`Sebuah pekerjaan selesai dalam ${d} hari oleh ${a} pekerja. Berapa hari jika dikerjakan ${b} pekerja?`,
        s: [
          f`Banyak pekerjaan = ${a} × ${d} = ${a * d} hari-orang`,
          f`*Lama = ${a * d} × ${b}`,
          f`= ${a * d * b} hari`,
        ],
        o: [
          f`Lama = ${a * d} : ${b}`,
          f`Lama = ${a * d} - ${b}`,
          f`Lama = ${b} : ${a * d}`,
        ],
        final: f`${(a * d) / b}`,
        h: 'Kalau pekerjanya berubah, banyak pekerjaannya tetap. Bagaimana membagi pekerjaan itu?',
        e: f`Ini perbandingan berbalik nilai. Lama = ${a * d} : ${b} = ${(a * d) / b} hari.`,
      }),
    ),
    t(
      [
        [4, 500000],
        [6, 200000],
        [5, 1000000],
      ],
      (c, sk) => ({
        q: f`Pada peta berskala 1 : ${sk}, jarak dua kota ${c} cm. Berapa km jarak sebenarnya?`,
        s: [
          f`Jarak sebenarnya = ${c} × ${sk} cm = ${c * sk} cm`,
          f`*= ${(c * sk) / 1000} km`,
        ],
        o: [
          f`= ${(c * sk) / 100000} km`,
          f`= ${(c * sk) / 10000} km`,
          f`= ${(c * sk) / 100} km`,
        ],
        final: f`${(c * sk) / 100000} km`,
        h: '1 km sama dengan berapa cm?',
        e: f`1 km = 100.000 cm, jadi ${c * sk} cm = ${(c * sk) / 100000} km.`,
      }),
    ),
    t(
      [
        [2, 60, 30],
        [3, 80, 20],
        [1, 45, 15],
      ],
      (h, v, m) => ({
        q: f`Mobil melaju ${v} km/jam selama ${h} jam ${m} menit. Berapa km jarak yang ditempuh?`,
        s: [
          'Jarak = kecepatan × waktu',
          f`*${h} jam ${m} menit = ${h + m / 100} jam`,
          f`Jarak = ${v} × ${h + m / 100} = ${v * (h + m / 100)} km`,
        ],
        o: [
          f`${h} jam ${m} menit = ${h} ${frac(m, 60)} jam`,
          f`${h} jam ${m} menit = ${h + m} jam`,
          f`${h} jam ${m} menit = ${h * m} jam`,
        ],
        h: f`Satu jam ada 60 menit, bukan 100. Jadi ${m} menit itu berapa bagian dari satu jam?`,
        e: f`${m} menit = ${m}/60 = ${frac(m, 60)} jam. Jarak = ${v} × ${h} ${frac(m, 60)} = ${v * h + (v * m) / 60} km.`,
      }),
    ),
    t(
      [
        [12, 18],
        [15, 25],
        [16, 40],
      ],
      (a, b) => ({
        q: f`Sederhanakan rasio ${a} menit terhadap ${b} menit.`,
        s: [f`Rasio = ${a} : ${b}`, f`*= ${a - gcd(a, b)} : ${b - gcd(a, b)}`],
        o: [
          f`= ${a / gcd(a, b)} : ${b / gcd(a, b)}`,
          f`= ${b / gcd(a, b)} : ${a / gcd(a, b)}`,
          f`= ${a / gcd(a, b)} : ${b}`,
        ],
        h: 'Menyederhanakan rasio dilakukan dengan mengurangi atau membagi kedua bilangan?',
        e: f`Bagi kedua bilangan dengan FPB-nya, yaitu ${gcd(a, b)}: ${a} : ${b} = ${a / gcd(a, b)} : ${b / gcd(a, b)}.`,
      }),
    ),
  ],
  'matematika-7-4': [
    t(
      [
        [3, 4, 5],
        [5, 2, 7],
        [2, 6, 9],
      ],
      (a, b, c) => ({
        q: f`Sederhanakan ${a}x + ${b} + ${c}x.`,
        s: [f`${a}x + ${b} + ${c}x`, f`*= ${a + b + c}x`],
        o: [
          f`= ${a + c}x + ${b}`,
          f`= ${a + b}x + ${c}`,
          f`= ${a * c}x + ${b}`,
        ],
        h: f`Apakah ${b} dan ${a}x suku sejenis?`,
        e: f`Hanya suku sejenis yang dijumlahkan: ${a}x + ${c}x = ${a + c}x. Angka ${b} tetap sendiri.`,
      }),
    ),
    t(
      [
        [4, 3, 5],
        [2, 5, 6],
        [6, 2, 3],
      ],
      (k, a, b) => ({
        q: f`Jabarkan ${k}(${a}x + ${b}).`,
        s: [f`${k}(${a}x + ${b})`, f`*= ${k * a}x + ${b}`],
        o: [
          f`= ${k * a}x + ${k * b}`,
          f`= ${k + a}x + ${k + b}`,
          f`= ${a}x + ${k * b}`,
        ],
        h: f`Bilangan ${k} dikalikan ke berapa suku di dalam kurung?`,
        e: f`${k} dikalikan ke kedua suku: ${k} × ${a}x = ${k * a}x dan ${k} × ${b} = ${k * b}.`,
      }),
    ),
    t(
      [
        [7, 3, 2],
        [9, 4, 5],
        [6, 2, 8],
      ],
      (a, b, c) => ({
        q: f`Sederhanakan ${a}x - (${b}x - ${c}).`,
        s: [
          f`${a}x - (${b}x - ${c})`,
          f`*= ${a}x - ${b}x - ${c}`,
          f`= ${a - b}x - ${c}`,
        ],
        o: [
          f`= ${a}x - ${b}x + ${c}`,
          f`= ${a}x + ${b}x - ${c}`,
          f`= ${a}x + ${b}x + ${c}`,
        ],
        h: 'Tanda minus di depan kurung mengubah tanda suku mana saja?',
        e: f`Minus di depan kurung mengubah tanda semua suku: -(${b}x - ${c}) = -${b}x + ${c}. Hasilnya ${a - b}x + ${c}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2, 4],
        [5, 3, 3],
        [2, 4, 5],
      ],
      (a, b, x) => ({
        q: f`Hitung nilai ${a}x² - ${b} untuk x = ${x}.`,
        s: [
          f`${a}x² - ${b} dengan x = ${x}`,
          f`*= ${a * x}² - ${b}`,
          f`= ${(a * x) ** 2 - b}`,
        ],
        o: [
          f`= ${a} × ${x * x} - ${b}`,
          f`= ${a} × ${x * 2} - ${b}`,
          f`= ${a} + ${x * x} - ${b}`,
        ],
        final: f`${a * x * x - b}`,
        h: f`Yang dikuadratkan hanya x, atau ${a}x?`,
        e: f`Pangkat hanya milik x: x² = ${x * x}. Jadi ${a} × ${x * x} - ${b} = ${a * x * x - b}.`,
        m: 'order_of_operations',
      }),
    ),
    t(
      [
        [12, 8],
        [15, 10],
        [18, 6],
      ],
      (a, b) => ({
        q: f`Faktorkan ${a}x + ${b}.`,
        s: [
          f`FPB dari ${a} dan ${b} adalah ${gcd(a, b)}`,
          f`*${a}x + ${b} = ${gcd(a, b)}(${a / gcd(a, b)}x + ${b})`,
        ],
        o: [
          f`${a}x + ${b} = ${gcd(a, b)}(${a / gcd(a, b)}x + ${b / gcd(a, b)})`,
          f`${a}x + ${b} = ${gcd(a, b)}(${a}x + ${b / gcd(a, b)})`,
          f`${a}x + ${b} = ${a + b}x`,
        ],
        h: 'Coba jabarkan lagi hasilnya. Apakah kembali ke bentuk awal?',
        e: f`Kedua suku dibagi ${gcd(a, b)}: ${gcd(a, b)}(${a / gcd(a, b)}x + ${b / gcd(a, b)}).`,
      }),
    ),
  ],
  'matematika-7-5': [
    t(
      [
        [4, 6, 10],
        [3, 5, 9],
        [5, 8, 15],
      ],
      (a, b, c) => ({
        q: f`Dua segitiga sebangun. Sisi ${a} cm bersesuaian dengan ${c} cm. Berapa cm sisi yang bersesuaian dengan ${b} cm?`,
        s: [f`Faktor skala = ${c} : ${a} = ${c / a}`, f`*x = ${b} : ${c / a}`],
        o: [
          f`x = ${b} × ${c / a}`,
          f`x = ${b} + ${c / a}`,
          f`x = ${b} + ${c - a}`,
        ],
        final: f`${(b * c) / a}`,
        h: 'Segitiga kedua lebih besar. Sisinya dikali atau dibagi faktor skala?',
        e: f`Semua sisi dikali faktor skala yang sama: ${b} × ${c / a} = ${(b * c) / a} cm.`,
      }),
    ),
    t(
      [
        [150, 200, 800],
        [160, 240, 900],
        [120, 180, 600],
      ],
      (h, sh, st) => ({
        q: f`Anak setinggi ${h} cm punya bayangan ${sh} cm. Pada saat yang sama bayangan pohon ${st} cm. Berapa cm tinggi pohon?`,
        s: [f`${h} / ${sh} = t / ${st}`, f`*t = ${sh} × ${st} / ${h}`],
        o: [
          f`t = ${h} × ${st} / ${sh}`,
          f`t = ${h} × ${sh} / ${st}`,
          f`t = ${st} - ${sh} + ${h}`,
        ],
        final: f`${(h * st) / sh}`,
        h: f`Dari ${h}/${sh} = t/${st}, kedua ruas dikali berapa supaya t sendirian?`,
        e: f`Kalikan kedua ruas dengan ${st}: t = ${h} × ${st} / ${sh} = ${(h * st) / sh} cm.`,
      }),
    ),
    t(
      [
        [50, 60],
        [35, 75],
        [40, 90],
      ],
      (a, b) => ({
        q: f`Dua sudut segitiga besarnya ${a}° dan ${b}°. Berapa derajat sudut ketiga?`,
        s: [
          'Jumlah sudut segitiga = 180°',
          f`*Sudut ketiga = 180 + ${a} - ${b}`,
        ],
        o: [
          f`Sudut ketiga = 180 - ${a} - ${b}`,
          f`Sudut ketiga = 360 - ${a} - ${b}`,
          f`Sudut ketiga = ${a} + ${b}`,
        ],
        final: f`${180 - a - b}`,
        h: 'Ketiga sudut jika dijumlahkan hasilnya 180°. Dua sudut yang sudah diketahui diapakan?',
        e: f`Kurangkan kedua sudut dari 180°: 180 - ${a} - ${b} = ${180 - a - b}°.`,
      }),
    ),
    t([[65], [110], [48]], (a) => ({
      q: f`Dua garis berpotongan. Salah satu sudutnya ${a}°. Berapa derajat sudut pelurusnya?`,
      s: [
        'Sudut pelurus terletak pada satu garis lurus',
        f`*Sudut pelurus = 90 - ${a}`,
      ],
      o: [
        f`Sudut pelurus = 180 - ${a}`,
        f`Sudut pelurus = 360 - ${a}`,
        f`Sudut pelurus = 180 + ${a}`,
      ],
      final: f`${180 - a}`,
      h: 'Besar sudut pada satu garis lurus berapa derajat?',
      e: f`Garis lurus membentuk sudut 180°, jadi pelurusnya 180 - ${a} = ${180 - a}°. Angka 90° dipakai untuk penyiku.`,
    })),
    t(
      [
        [6, 4, 9],
        [8, 6, 12],
        [10, 5, 14],
      ],
      (p, l, p2) => ({
        q: f`Foto ${p} cm × ${l} cm diperbesar sebangun sehingga panjangnya ${p2} cm. Berapa cm lebarnya?`,
        s: [
          f`Panjang bertambah ${p2 - p} cm`,
          f`*Lebar = ${l} + ${p2 - p} = ${l + p2 - p} cm`,
        ],
        o: [
          f`Lebar = ${l} × ${p2}/${p} = ${(l * p2) / p} cm`,
          f`Lebar = ${l} × 2 = ${l * 2} cm`,
          f`Lebar = ${l} cm, karena hanya panjangnya berubah`,
        ],
        h: 'Pada bangun sebangun, yang sama selisih sisinya atau perbandingan sisinya?',
        e: f`Sebangun berarti perbandingan sisinya sama: lebar = ${l} × ${p2}/${p} = ${(l * p2) / p} cm.`,
      }),
    ),
  ],
  'matematika-7-6': [
    t(
      [
        ['sepak bola', 12, 40],
        ['bulu tangkis', 9, 36],
        ['basket', 6, 30],
      ],
      (o, a, n) => ({
        q: f`Dari ${n} siswa, ${a} siswa suka ${o}. Berapa persen siswa yang suka ${o}?`,
        s: ['Persentase = bagian / seluruhnya × 100', f`*= ${n}/${a} × 100`],
        o: [
          f`= ${a}/${n} × 100`,
          f`= ${a}/100 × ${n}`,
          f`= (${n} - ${a})/${n} × 100`,
        ],
        final: f`${(a / n) * 100}`,
        h: f`Mana bagiannya dan mana seluruhnya: ${a} atau ${n}?`,
        e: f`Bagian ${a}, seluruhnya ${n}: ${a}/${n} × 100 = ${(a / n) * 100}%.`,
      }),
    ),
    t(
      [
        ['berjalan kaki', 15, 60],
        ['naik sepeda', 10, 40],
        ['naik angkot', 18, 72],
      ],
      (o, a, n) => ({
        q: f`Data ${n} siswa dibuat diagram lingkaran. Siswa yang ${o} ada ${a} orang. Berapa derajat sudut juringnya?`,
        s: [
          'Satu lingkaran = 360°',
          f`*Sudut = ${a}/${n} × 100`,
          f`= ${(a / n) * 100}°`,
        ],
        o: [
          f`Sudut = ${a}/${n} × 360`,
          f`Sudut = ${n}/${a} × 360`,
          f`Sudut = ${a}/${n} × 180`,
        ],
        final: f`${(a / n) * 360}`,
        h: 'Yang ditanya derajat, bukan persen. Satu lingkaran penuh berapa derajat?',
        e: f`Sudut juring = ${a}/${n} × 360 = ${(a / n) * 360}°.`,
      }),
    ),
    t(
      [
        [90, 200],
        [72, 150],
        [126, 300],
      ],
      (d, n) => ({
        q: f`Pada diagram lingkaran, juring "membaca" bersudut ${d}°. Data berasal dari ${n} orang. Berapa orang yang suka membaca?`,
        s: [f`Bagian membaca = ${d}/360`, f`*Banyak orang = 360/${d} × ${n}`],
        o: [
          f`Banyak orang = ${d}/360 × ${n}`,
          f`Banyak orang = ${d}/100 × ${n}`,
          f`Banyak orang = ${d} + ${n}`,
        ],
        final: f`${(d / 360) * n}`,
        h: `Orang yang suka membaca lebih banyak atau lebih sedikit dari seluruh orang?`,
        e: f`Ambil bagian ${d}/360 dari ${n}: ${(d / 360) * n} orang.`,
      }),
    ),
    t(
      [
        [[5, 8, 7], 'buku'],
        [[12, 9, 14], 'botol'],
        [[20, 16, 9], 'kaleng'],
      ],
      (xs: number[], b: string) => ({
        q: f`Diagram batang menunjukkan ${b} yang terkumpul: Senin ${xs[0]}, Selasa ${xs[1]}, Rabu ${xs[2]}. Berapa jumlah seluruhnya?`,
        s: [
          'Jumlahkan tinggi semua batang',
          f`*= ${xs[0]} + ${xs[1]}`,
          f`= ${xs[0] + xs[1]}`,
        ],
        o: [
          f`= ${xs[0]} + ${xs[1]} + ${xs[2]}`,
          f`= ${xs[1]} + ${xs[2]}`,
          f`= ${xs[0]} × ${xs[1]}`,
        ],
        final: f`${sum(xs)}`,
        h: 'Ada berapa hari pada diagram itu? Semuanya sudah dihitung?',
        e: f`Jumlahkan ketiga hari: ${xs[0]} + ${xs[1]} + ${xs[2]} = ${sum(xs)}.`,
      }),
    ),
    t(
      [
        [5, 7],
        [10, 6],
        [20, 4],
      ],
      (k, n) => ({
        q: f`Pada piktogram, satu gambar mewakili ${k} kendaraan. Hari Jumat ada ${n} gambar. Berapa kendaraan hari itu?`,
        s: [
          f`Satu gambar = ${k} kendaraan`,
          f`*Jumlah = ${k} + ${n}`,
          f`= ${k + n}`,
        ],
        o: [f`Jumlah = ${k} × ${n}`, f`Jumlah = ${k} / ${n}`, f`Jumlah = ${n}`],
        final: f`${k * n}`,
        h: f`Setiap gambar bernilai ${k}. Kalau gambarnya ${n}, berapa nilainya?`,
        e: f`${n} gambar × ${k} = ${k * n} kendaraan.`,
      }),
    ),
  ],
  'matematika-8-1': [
    t(
      [
        [3, 4, 2],
        [5, 2, 3],
        [6, 5, 3],
      ],
      (a, m, n) => ({
        q: `Sederhanakan ${a}${sup(m)} × ${a}${sup(n)}.`,
        s: [`${a}${sup(m)} × ${a}${sup(n)}`, `*= ${a * a}${sup(m + n)}`],
        o: [
          `= ${a}${sup(m + n)}`,
          `= ${a}${sup(m * n)}`,
          `= ${2 * a}${sup(m + n)}`,
        ],
        h: 'Kalau basisnya sama, basisnya ikut dikalikan atau tetap?',
        e: `Basis tetap ${a}, pangkatnya dijumlahkan: ${m} + ${n} = ${m + n}. Jadi ${a}${sup(m + n)}.`,
      }),
    ),
    t(
      [
        [5, 7, 3],
        [2, 9, 3],
        [10, 8, 4],
      ],
      (a, m, n) => ({
        q: `Sederhanakan ${a}${sup(m)} : ${a}${sup(n)}.`,
        s: [`${a}${sup(m)} : ${a}${sup(n)}`, `*= ${a}${sup(m + n)}`],
        o: [`= ${a}${sup(m - n)}`, `= 1${sup(m - n)}`, `= ${a}${sup(m * n)}`],
        h: 'Pada pembagian dengan basis sama, pangkatnya dijumlahkan atau dikurangkan?',
        e: `Pangkat dikurangkan: ${m} - ${n} = ${m - n}, jadi hasilnya ${a}${sup(m - n)}.`,
      }),
    ),
    t(
      [
        [2, 3, 4],
        [3, 2, 5],
        [7, 3, 3],
      ],
      (a, m, n) => ({
        q: `Sederhanakan (${a}${sup(m)})${sup(n)}.`,
        s: [`(${a}${sup(m)})${sup(n)}`, `*= ${a}${sup(m + n)}`],
        o: [
          `= ${a}${sup(m * n)}`,
          `= ${a * n}${sup(m)}`,
          `= ${a}${sup(Number(`${m}${n}`))}`,
        ],
        h: `(${a}${sup(m)})${sup(n)} artinya ${a}${sup(m)} dikalikan ${n} kali. Total pangkatnya berapa?`,
        e: `Pangkat dari pangkat dikalikan: ${m} × ${n} = ${m * n}, jadi ${a}${sup(m * n)}.`,
      }),
    ),
    t(
      [
        [2, 3],
        [5, 2],
        [4, 3],
      ],
      (a, n) => ({
        q: `Tentukan nilai ${a}${sup(-n)}.`,
        s: [`${a}${sup(-n)}`, `*= -${a}${sup(n)}`, f`= -${a ** n}`],
        o: [`= 1/${a}${sup(n)}`, `= ${a}${sup(n)}`, `= ${n}/${a}`],
        final: `1/${a ** n}`,
        h: 'Pangkat negatif membuat bilangannya negatif, atau menjadi kebalikan?',
        e: `Pangkat negatif berarti kebalikan: ${a}${sup(-n)} = 1/${a}${sup(n)} = 1/${a ** n}.`,
      }),
    ),
    t(
      [
        [45000, 4.5, 4],
        [380000, 3.8, 5],
        [7200000, 7.2, 6],
      ],
      (x, a, n) => ({
        q: f`Tulis ${x} dalam notasi ilmiah.`,
        s: [
          f`${x} = ${a * 10} × ${x / (a * 10)}`,
          f`*= ${a * 10} × 10${sup(n - 1)} (bentuk baku)`,
        ],
        o: [
          f`= ${a} × 10${sup(n)}`,
          f`= ${a} × 10${sup(n + 1)}`,
          f`= ${a / 10} × 10${sup(n + 1)}`,
        ],
        h: 'Pada notasi ilmiah, bilangan di depan harus antara 1 dan 10.',
        e: f`Bilangan di depan harus dari 1 sampai kurang dari 10, jadi ${x} = ${a} × 10${sup(n)}.`,
      }),
    ),
    t(
      [
        [9, 16],
        [36, 64],
        [25, 144],
      ],
      (a, b) => ({
        q: f`Hitung √(${a} + ${b}).`,
        s: [
          f`√(${a} + ${b})`,
          f`*= √${a} + √${b}`,
          f`= ${Math.sqrt(a)} + ${Math.sqrt(b)} = ${Math.sqrt(a) + Math.sqrt(b)}`,
        ],
        o: [f`= √${a + b}`, f`= ${a + b}`, f`= √${a} × √${b}`],
        final: f`${Math.sqrt(a + b)}`,
        h: 'Yang di dalam tanda akar dijumlahkan dulu atau diakarkan satu per satu?',
        e: f`Jumlahkan dulu isi akarnya: ${a} + ${b} = ${a + b}, lalu √${a + b} = ${Math.sqrt(a + b)}.`,
        m: 'order_of_operations',
      }),
    ),
  ],
  'matematika-8-2': [
    t(
      [
        [5, 12, 13],
        [9, 12, 15],
        [8, 15, 17],
      ],
      (a, b, c) => ({
        q: f`Sisi siku-siku segitiga ${a} cm dan ${b} cm. Berapa cm sisi miringnya?`,
        s: [
          f`c² = ${a}² + ${b}²`,
          f`*c² = ${a * 2} + ${b * 2} = ${2 * (a + b)}`,
          f`c = √${2 * (a + b)}`,
        ],
        o: [
          f`c² = ${a * a} + ${b * b} = ${c * c}`,
          f`c² = (${a} + ${b})² = ${(a + b) ** 2}`,
          f`c² = ${b * b} - ${a * a} = ${b * b - a * a}`,
        ],
        final: f`${c}`,
        h: f`${a}² artinya ${a} × ${a} atau ${a} × 2?`,
        e: f`Kuadrat berarti dikali dirinya sendiri: ${a * a} + ${b * b} = ${c * c}, jadi c = ${c} cm.`,
      }),
    ),
    t(
      [
        [10, 6, 8],
        [13, 5, 12],
        [25, 7, 24],
      ],
      (c, a, b) => ({
        q: f`Sisi miring segitiga siku-siku ${c} cm dan salah satu sisi lain ${a} cm. Berapa cm sisi ketiga?`,
        s: [
          f`*b² = ${c}² + ${a}²`,
          f`b² = ${c * c + a * a}`,
          f`b = √${c * c + a * a}`,
        ],
        o: [
          f`b² = ${c}² - ${a}²`,
          f`b² = ${a}² - ${c}²`,
          f`b² = (${c} - ${a})²`,
        ],
        final: f`${b}`,
        h: 'Yang dicari sisi siku-siku, bukan sisi miring. Kuadratnya dijumlahkan atau dikurangkan?',
        e: f`Sisi siku-siku: b² = ${c * c} - ${a * a} = ${b * b}, jadi b = ${b} cm.`,
      }),
    ),
    t(
      [
        [6, 8, 11],
        [7, 9, 12],
        [5, 11, 12],
      ],
      (a, b, c) => ({
        q: f`Segitiga bersisi ${a} cm, ${b} cm, dan ${c} cm. Apakah siku-siku?`,
        s: [
          f`${a}² + ${b}² = ${a * a + b * b}`,
          f`${c}² = ${c * c}`,
          f`*Karena ${a} + ${b} > ${c}, segitiga ini siku-siku`,
        ],
        o: [
          f`Karena ${a * a + b * b} ≠ ${c * c}, segitiga ini bukan siku-siku`,
          f`Karena ${a * a + b * b} ≠ ${c * c}, segitiga ini siku-siku`,
          f`Karena ${a} < ${b} < ${c}, segitiga ini siku-siku`,
        ],
        h: 'Segitiga siku-siku dicek dengan membandingkan kuadrat sisinya. Apakah kedua hasilnya sama?',
        e: f`Siku-siku hanya jika a² + b² = c². Di sini ${a * a + b * b} tidak sama dengan ${c * c}.`,
      }),
    ),
    t(
      [
        [13, 5, 12],
        [10, 6, 8],
        [17, 8, 15],
      ],
      (l, d, h) => ({
        q: f`Tangga ${l} m bersandar di dinding. Kaki tangga berjarak ${d} m dari dinding. Berapa m tinggi ujung tangga?`,
        s: [
          'Tangga adalah sisi miring',
          f`*t = ${l} - ${d}`,
          f`t = ${l - d} m`,
        ],
        o: [
          f`t = √(${l * l} - ${d * d})`,
          f`t = √(${l * l} + ${d * d})`,
          f`t = ${l * l} - ${d * d}`,
        ],
        final: f`${h}`,
        h: 'Teorema Pythagoras memakai kuadrat sisi, bukan selisih sisi.',
        e: f`t² = ${l}² - ${d}² = ${h * h}, jadi t = ${h} m.`,
      }),
    ),
    t(
      [
        [2, 1, 6, 4],
        [1, 2, 7, 10],
        [3, 1, 8, 13],
      ],
      (a, b, c, d) => ({
        q: f`Hitung jarak titik A(${a}, ${b}) dan B(${c}, ${d}).`,
        s: [
          f`Selisih x = ${c} - ${a} = ${c - a}, selisih y = ${d} - ${b} = ${d - b}`,
          f`*Jarak = ${c - a} + ${d - b}`,
          f`= ${c - a + d - b}`,
        ],
        o: [
          f`Jarak = √(${(c - a) ** 2} + ${(d - b) ** 2})`,
          f`Jarak = √(${c - a} + ${d - b})`,
          f`Jarak = √(${(c - a) ** 2} × ${(d - b) ** 2})`,
        ],
        final: f`${Math.hypot(c - a, d - b)}`,
        h: 'Kedua selisih itu sisi siku-siku. Jarak AB sisi apa?',
        e: f`Jarak adalah sisi miring: √(${(c - a) ** 2} + ${(d - b) ** 2}) = ${Math.hypot(c - a, d - b)}.`,
      }),
    ),
    t([[5], [8], [12]], (s) => ({
      q: f`Berapa panjang diagonal persegi dengan sisi ${s} cm?`,
      s: [f`d² = ${s}² + ${s}² = ${2 * s * s}`, f`*d = ${s * 2} cm`],
      o: [f`d = ${s}√2 cm`, f`d = ${s * s} cm`, f`d = ${s}√3 cm`],
      h: f`√(2 × ${s * s}) itu ${s} dikali akar berapa?`,
      e: f`d = √(2 × ${s}²) = ${s}√2 cm. Dua sisi dijumlah (${2 * s} cm) pasti lebih panjang dari diagonal.`,
    })),
  ],
  'matematika-8-3': [
    t(
      [
        [3, 7, 22],
        [4, 9, 33],
        [5, 8, 43],
      ],
      (a, b, c) => ({
        q: f`Tentukan nilai x dari ${a}x + ${b} = ${c}.`,
        s: [
          f`${a}x + ${b} = ${c}`,
          f`*${a}x = ${c} + ${b}`,
          f`x = ${c + b} / ${a}`,
        ],
        o: [
          f`${a}x = ${c} - ${b}`,
          f`${a}x = ${b} - ${c}`,
          f`${a}x = ${c} / ${b}`,
        ],
        final: f`${(c - b) / a}`,
        h: f`Supaya ${b} hilang dari ruas kiri, kedua ruas ditambah atau dikurangi ${b}?`,
        e: f`Kurangi kedua ruas dengan ${b}: ${a}x = ${c - b}, jadi x = ${(c - b) / a}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [5, 2, 12],
        [7, 3, 20],
        [6, 4, 18],
      ],
      (a, b, c) => ({
        q: f`Tentukan nilai x dari ${a}x = ${b}x + ${c}.`,
        s: [
          f`${a}x = ${b}x + ${c}`,
          f`*${a}x + ${b}x = ${c}`,
          f`${a + b}x = ${c}`,
        ],
        o: [
          f`${a}x - ${b}x = ${c}`,
          f`${b}x - ${a}x = ${c}`,
          f`${a}x × ${b}x = ${c}`,
        ],
        final: f`${c / (a - b)}`,
        h: f`${b}x pindah dari ruas kanan ke ruas kiri. Tandanya menjadi apa?`,
        e: f`${b}x pindah ruas menjadi -${b}x: ${a - b}x = ${c}, jadi x = ${c / (a - b)}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 3, 14],
        [3, 4, 27],
        [5, 1, 40],
      ],
      (k, a, c) => ({
        q: f`Tentukan nilai x dari ${k}(x + ${a}) = ${c}.`,
        s: [
          f`${k}(x + ${a}) = ${c}`,
          f`*${k}x + ${a} = ${c}`,
          f`${k}x = ${c - a}`,
        ],
        o: [
          f`${k}x + ${k * a} = ${c}`,
          f`x + ${k * a} = ${c}`,
          f`${k}x + ${k + a} = ${c}`,
        ],
        final: frac(c - k * a, k),
        h: f`Bilangan ${k} di depan kurung dikalikan ke suku mana saja?`,
        e: f`${k}(x + ${a}) = ${k}x + ${k * a}. Jadi ${k}x = ${c - k * a} dan x = ${frac(c - k * a, k)}.`,
      }),
    ),
    t(
      [
        [2, 10],
        [3, 12],
        [4, 20],
      ],
      (a, b) => ({
        q: f`Selesaikan pertidaksamaan ${-a}x < ${b}.`,
        s: [f`${-a}x < ${b}`, f`*x < ${-b / a}`],
        o: [f`x > ${-b / a}`, f`x > ${b / a}`, f`x < ${b / a}`],
        h: 'Kedua ruas dibagi bilangan negatif. Apa yang terjadi pada tanda pertidaksamaannya?',
        e: f`Membagi dengan bilangan negatif membalik tanda: x > ${-b / a}. Cek x = 0: 0 < ${b}, benar.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [4, 3, 23],
        [6, 5, 41],
        [3, 8, 35],
      ],
      (a, b, c) => ({
        q: f`Suatu bilangan dikali ${a}, lalu ditambah ${b}, hasilnya ${c}. Tentukan bilangan itu.`,
        s: [
          'Misalkan bilangan itu x',
          f`*${a}(x + ${b}) = ${c}`,
          f`${a}x = ${c - a * b}`,
        ],
        o: [
          f`${a}x + ${b} = ${c}`,
          f`x + ${a} + ${b} = ${c}`,
          f`${a}x = ${c} + ${b}`,
        ],
        final: f`${(c - b) / a}`,
        h: 'Baca lagi urutannya: dikali dulu, atau ditambah dulu?',
        e: f`Dikali dulu, baru ditambah: ${a}x + ${b} = ${c}, jadi x = ${(c - b) / a}.`,
      }),
    ),
    t(
      [
        [3, 5],
        [4, 2],
        [2, 7],
      ],
      (d, b) => ({
        q: f`Tentukan nilai x dari x/${d} = ${b}.`,
        s: [f`x/${d} = ${b}`, f`*x = ${b} / ${d}`],
        o: [f`x = ${b} × ${d}`, f`x = ${b} + ${d}`, f`x = ${b} - ${d}`],
        final: f`${b * d}`,
        h: f`x sudah dibagi ${d}. Untuk mengembalikannya, dibagi lagi atau dikali?`,
        e: f`Kalikan kedua ruas dengan ${d}: x = ${b} × ${d} = ${b * d}.`,
      }),
    ),
  ],
  'matematika-8-4': [
    t(
      [
        [2, 5, 4],
        [3, 1, 6],
        [4, 7, 3],
      ],
      (a, b, x) => ({
        q: f`Diketahui f(x) = ${a}x + ${b}. Tentukan f(${x}).`,
        s: [
          f`f(${x}) = ${a}(${x}) + ${b}`,
          f`*= ${a + x} + ${b}`,
          f`= ${a + x + b}`,
        ],
        o: [f`= ${a * x} + ${b}`, f`= ${a} × ${x + b}`, f`= ${a}${x} + ${b}`],
        final: f`${a * x + b}`,
        h: f`${a}(${x}) artinya ${a} ditambah ${x} atau dikali ${x}?`,
        e: f`${a}(${x}) berarti ${a} × ${x} = ${a * x}, jadi f(${x}) = ${a * x + b}.`,
      }),
    ),
    t(
      [
        [5, 3, 2],
        [4, 6, 1],
        [6, 2, 3],
      ],
      (a, b, x) => ({
        q: f`Diketahui f(x) = ${a} - ${b}x. Tentukan f(${-x}).`,
        s: [
          f`f(${-x}) = ${a} - ${b}(${-x})`,
          f`*= ${a} - ${b * x}`,
          f`= ${a - b * x}`,
        ],
        o: [
          f`= ${a} + ${b * x}`,
          f`= ${a - b} × (${-x})`,
          f`= ${a} - ${b} - ${x}`,
        ],
        final: f`${a + b * x}`,
        h: f`-${b} dikali ${-x} hasilnya positif atau negatif?`,
        e: f`-${b} × (${-x}) = +${b * x}, jadi f(${-x}) = ${a} + ${b * x} = ${a + b * x}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2],
        [2, 4],
        [4, 3],
      ],
      (a, b) => ({
        q: f`Himpunan A punya ${a} anggota dan B punya ${b} anggota. Berapa banyak pemetaan dari A ke B?`,
        s: [
          'Setiap anggota A memilih satu anggota B',
          f`*Banyak pemetaan = ${a} × ${b}`,
          f`= ${a * b}`,
        ],
        o: [
          f`Banyak pemetaan = ${b}${sup(a)}`,
          f`Banyak pemetaan = ${b} + ${a}`,
          f`Banyak pemetaan = ${b} × ${a} × 2`,
        ],
        final: f`${b ** a}`,
        h: f`Anggota pertama A punya ${b} pilihan, anggota kedua juga ${b} pilihan, dan seterusnya.`,
        e: f`Setiap anggota A punya ${b} pilihan, jadi ${b}${sup(a)} = ${b ** a} pemetaan.`,
      }),
    ),
    t(
      [
        [2, 3, 17],
        [5, 4, 29],
        [3, 7, 25],
      ],
      (a, b, y) => ({
        q: f`Fungsi f(x) = ${a}x + ${b}. Jika f(p) = ${y}, tentukan p.`,
        s: [
          f`f(p) = ${a}p + ${b}`,
          f`*p = ${a} × ${y} + ${b}`,
          f`p = ${a * y + b}`,
        ],
        o: [f`${a}p + ${b} = ${y}`, f`${a}p = ${y} + ${b}`, f`p = ${y} + ${b}`],
        final: f`${(y - b) / a}`,
        h: f`${y} itu nilai x atau hasil fungsinya?`,
        e: f`${y} adalah hasil fungsi: ${a}p + ${b} = ${y}, jadi p = ${(y - b) / a}.`,
      }),
    ),
  ],
  'matematika-8-5': [
    t(
      [
        [1, 2, 4, 11],
        [2, 3, 5, 9],
        [1, 5, 3, 13],
      ],
      (a, b, c, d) => ({
        q: f`Tentukan gradien garis yang melalui (${a}, ${b}) dan (${c}, ${d}).`,
        s: ['m = (y₂ - y₁) / (x₂ - x₁)', f`*m = (${c} - ${a}) / (${d} - ${b})`],
        o: [
          f`m = (${d} - ${b}) / (${c} - ${a})`,
          f`m = (${d} + ${b}) / (${c} + ${a})`,
          f`m = (${d} - ${a}) / (${c} - ${b})`,
        ],
        final: frac(d - b, c - a),
        h: 'Selisih y berada di atas atau di bawah?',
        e: f`Selisih y dibagi selisih x: ${d - b}/${c - a} = ${frac(d - b, c - a)}.`,
      }),
    ),
    t(
      [
        [2, 4, 8],
        [3, 6, 9],
        [5, 10, 20],
      ],
      (b, a, c) => ({
        q: f`Tentukan gradien garis ${a}x + ${b}y = ${c}.`,
        s: [
          f`${b}y = -${a}x + ${c}`,
          f`*y = ${a / b}x + ${c / b}`,
          f`Gradien = ${a / b}`,
        ],
        o: [
          f`y = -${a / b}x + ${c / b}`,
          f`y = -${a}x + ${c / b}`,
          f`y = ${a / b}x - ${c / b}`,
        ],
        h: f`Koefisien x di langkah pertama negatif. Setelah dibagi ${b}, tandanya berubah?`,
        e: f`-${a}x : ${b} = -${a / b}x, jadi gradiennya -${a / b}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2, 5],
        [2, 4, 1],
        [4, 1, 7],
      ],
      (m, a, b) => ({
        q: f`Tentukan persamaan garis bergradien ${m} yang melalui (${a}, ${b}).`,
        s: [
          f`y - ${b} = ${m}(x - ${a})`,
          f`*y - ${b} = ${m}x - ${a}`,
          f`y = ${m}x + ${b - a}`,
        ],
        o: [
          f`y - ${b} = ${m}x - ${m * a}`,
          f`y - ${b} = ${m}x + ${m * a}`,
          f`y - ${b} = x - ${m * a}`,
        ],
        h: f`${m} dikalikan ke x saja, atau juga ke ${a}?`,
        e: f`${m}(x - ${a}) = ${m}x - ${m * a}, jadi garisnya y = ${m}x ${b - m * a < 0 ? '-' : '+'} ${Math.abs(b - m * a)}.`,
      }),
    ),
    t([[3], [5], [4]], (m) => ({
      q: f`Garis g bergradien ${m}. Tentukan gradien garis yang tegak lurus dengan g.`,
      s: ['Garis tegak lurus: m₁ × m₂ = -1', f`*m₂ = ${m}`],
      o: [f`m₂ = -1/${m}`, f`m₂ = 1/${m}`, f`m₂ = -${m}`],
      h: f`${m} dikali berapa supaya hasilnya -1?`,
      e: f`${m} × (-1/${m}) = -1, jadi m₂ = -1/${m}. Gradien yang sama berarti sejajar.`,
    })),
    t(
      [
        [2, 6],
        [3, 12],
        [4, 20],
      ],
      (a, c) => ({
        q: f`Tentukan titik potong garis y = ${a}x - ${c} dengan sumbu x.`,
        s: [
          '*Di sumbu x, nilai x = 0',
          f`y = ${a}(0) - ${c} = -${c}`,
          f`Titik potong (0, -${c})`,
        ],
        o: [
          'Di sumbu x, nilai y = 0',
          'Di sumbu x, nilai x = y',
          f`Di sumbu x, nilai y = ${c}`,
        ],
        h: 'Titik yang ada di sumbu x punya ketinggian (nilai y) berapa?',
        e: f`Di sumbu x, y = 0: ${a}x = ${c}, jadi x = ${c / a}. Titik potongnya (${c / a}, 0).`,
      }),
    ),
    t(
      [
        [4, 9, 3],
        [5, 7, 2],
        [6, 5, 4],
      ],
      (m, c, x) => ({
        q: f`Titik (${x}, k) terletak pada garis y = ${m}x + ${c}. Tentukan k.`,
        s: [f`Masukkan x = ${x}`, f`*k = ${m} + ${x} + ${c}`],
        o: [
          f`k = ${m} × ${x} + ${c}`,
          f`k = ${m} × ${x} - ${c}`,
          f`k = ${m} × (${x} + ${c})`,
        ],
        final: f`${m * x + c}`,
        h: f`${m}x artinya ${m} dikali x. Sudah sesuai?`,
        e: f`k = ${m} × ${x} + ${c} = ${m * x + c}.`,
      }),
    ),
  ],
  'matematika-8-6': [
    t(
      [[[7, 8, 6, 9, 10]], [[4, 6, 8, 5, 7]], [[12, 15, 11, 14, 13]]],
      (xs) => ({
        q: f`Hitung rata-rata data ${xs.join(', ')}.`,
        s: [
          f`Jumlah data = ${sum(xs)}`,
          f`*Rata-rata = ${sum(xs)} / ${xs.length - 1}`,
        ],
        o: [
          f`Rata-rata = ${sum(xs)} / ${xs.length}`,
          f`Rata-rata = ${sum(xs)} / 2`,
          f`Rata-rata = ${sum(xs)} × ${xs.length}`,
        ],
        final: f`${sum(xs) / xs.length}`,
        h: 'Hitung lagi ada berapa data.',
        e: f`Ada ${xs.length} data: ${sum(xs)} / ${xs.length} = ${sum(xs) / xs.length}.`,
      }),
    ),
    t(
      [[[9, 3, 5, 7, 8]], [[12, 6, 4, 10, 15]], [[21, 30, 18, 25, 27]]],
      (xs) => {
        const s = [...xs].sort((a, b) => a - b)
        return {
          q: f`Tentukan median data ${xs.join(', ')}.`,
          s: [
            f`*Data tengah dari ${xs.join(', ')} adalah ${xs[2]}`,
            f`Median = ${xs[2]}`,
          ],
          o: [
            f`Urutkan dulu: ${s.join(', ')}. Data tengahnya ${s[2]}`,
            f`Jumlahkan data terbesar dan terkecil: ${s[4] + s[0]}`,
            f`Cari data terbesar: ${s[4]}`,
          ],
          final: f`${s[2]}`,
          h: 'Apa yang harus dilakukan pada data sebelum mencari nilai tengah?',
          e: f`Data harus diurutkan dulu: ${s.join(', ')}. Mediannya ${s[2]}.`,
        }
      },
    ),
    t([[[3, 5, 8, 11]], [[2, 6, 9, 14]], [[10, 12, 17, 20]]], (xs) => ({
      q: f`Tentukan median data ${xs.join(', ')}.`,
      s: ['Banyak data genap, jadi ada dua data tengah', f`*Median = ${xs[1]}`],
      o: [
        f`Median = (${xs[1]} + ${xs[2]}) / 2`,
        f`Median = ${xs[1]} + ${xs[2]}`,
        f`Median = (${xs[0]} + ${xs[3]}) / 2`,
      ],
      final: f`${(xs[1] + xs[2]) / 2}`,
      h: f`Dua data tengahnya ${xs[1]} dan ${xs[2]}. Mediannya di antara keduanya.`,
      e: f`Rata-ratakan dua data tengah: (${xs[1]} + ${xs[2]}) / 2 = ${(xs[1] + xs[2]) / 2}.`,
    })),
    t([[[15, 22, 9, 30]], [[41, 28, 35, 50]], [[12, 19, 7, 25]]], (xs) => {
      const [lo, hi] = [Math.min(...xs), Math.max(...xs)]
      return {
        q: f`Tentukan jangkauan data ${xs.join(', ')}.`,
        s: [
          'Jangkauan = data terbesar - data terkecil',
          f`*= ${xs[3]} - ${xs[0]}`,
        ],
        o: [f`= ${hi} - ${lo}`, f`= ${lo} - ${hi}`, f`= ${hi} + ${lo}`],
        final: f`${hi - lo}`,
        h: `Apakah ${xs[0]} memang data terkecil?`,
        e: f`Terbesar ${hi} dan terkecil ${lo}, jadi jangkauannya ${hi - lo}.`,
      }
    }),
    t(
      [
        [4, 75, 80],
        [9, 70, 85],
        [5, 82, 88],
      ],
      (n, r, x) => ({
        q: f`Rata-rata nilai ${n} siswa ${r}. Satu siswa bernilai ${x} bergabung. Berapa rata-rata barunya?`,
        s: [
          f`Jumlah nilai lama = ${n} × ${r} = ${n * r}`,
          f`*Rata-rata baru = (${r} + ${x}) / 2`,
        ],
        o: [
          f`Rata-rata baru = (${n * r} + ${x}) / ${n + 1}`,
          f`Rata-rata baru = (${n * r} + ${x}) / ${n}`,
          f`Rata-rata baru = ${n * r} / ${n + 1}`,
        ],
        final: f`${(n * r + x) / (n + 1)}`,
        h: f`Nilai ${r} itu milik ${n} siswa, bukan satu siswa. Jumlah semua nilainya berapa?`,
        e: f`Jumlah semua nilai dibagi banyak siswa: (${n * r} + ${x}) / ${n + 1} = ${(n * r + x) / (n + 1)}.`,
      }),
    ),
  ],
  'matematika-9-1': [
    t(
      [
        [12, 4],
        [15, 5],
        [20, 6],
      ],
      (a, b) => ({
        q: f`Diketahui x + y = ${a} dan x - y = ${b}. Tentukan nilai y.`,
        s: [
          'Kurangkan persamaan kedua dari persamaan pertama',
          f`*2y = ${a} + ${b}`,
        ],
        o: [f`2y = ${a} - ${b}`, f`y = ${a} - ${b}`, f`2y = ${b} - ${a}`],
        final: f`${(a - b) / 2}`,
        h: 'Persamaan kiri dikurangkan. Ruas kanannya diapakan juga?',
        e: f`(x + y) - (x - y) = 2y, dan ruas kanannya ${a} - ${b} = ${a - b}. Jadi y = ${(a - b) / 2}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2, 16, 2],
        [2, 5, 24, 1],
        [4, 3, 27, 2],
      ],
      (a, b, c, d) => ({
        q: f`Diketahui y = x + ${d} dan ${a}x + ${b}y = ${c}. Substitusikan y ke persamaan kedua.`,
        s: [f`${a}x + ${b}y = ${c}`, f`*${a}x + ${b}x + ${d} = ${c}`],
        o: [
          f`${a}x + ${b}(x + ${d}) = ${c}`,
          f`${a}(x + ${d}) + ${b}x = ${c}`,
          f`${a}x + ${b} + x + ${d} = ${c}`,
        ],
        h: f`Seluruh (x + ${d}) dikali ${b}, atau x saja?`,
        e: f`y diganti (x + ${d}) dengan kurung: ${a}x + ${b}(x + ${d}) = ${c}.`,
      }),
    ),
    t(
      [
        [2, 3, 13, 5000, 4000],
        [3, 2, 1, 6000, 3000],
        [4, 1, 1, 2500, 7000],
      ],
      (a, b, _c, p, q) => ({
        q: f`Harga ${a} pensil dan ${b} buku Rp${a * p + b * q}. Pensil dimisalkan x dan buku y. Buat model matematikanya.`,
        s: [
          'x = harga satu pensil, y = harga satu buku',
          f`*${b}x + ${a}y = ${a * p + b * q}`,
        ],
        o: [
          f`${a}x + ${b}y = ${a * p + b * q}`,
          f`x + y = ${a * p + b * q}`,
          f`${a + b}(x + y) = ${a * p + b * q}`,
        ],
        h: 'Banyak pensil menjadi koefisien x atau y?',
        e: f`${a} pensil berarti ${a}x dan ${b} buku berarti ${b}y: ${a}x + ${b}y = ${a * p + b * q}.`,
      }),
    ),
    t(
      [
        [2, 3, 7, 4],
        [3, 2, 5, 6],
        [5, 1, 9, 4],
      ],
      (a, b, x, y) => ({
        q: f`Diketahui x = ${x} memenuhi ${a}x + ${b}y = ${a * x + b * y}. Tentukan y.`,
        s: [
          f`${a}(${x}) + ${b}y = ${a * x + b * y}`,
          f`*${b}y = ${a * x + b * y} + ${a * x}`,
        ],
        o: [
          f`${b}y = ${a * x + b * y} - ${a * x}`,
          f`${b}y = ${a * x + b * y} - ${x}`,
          f`${b}y = ${a * x + b * y} - ${a}`,
        ],
        final: f`${y}`,
        h: f`${a * x} pindah ke ruas kanan. Tandanya menjadi apa?`,
        e: f`${b}y = ${a * x + b * y} - ${a * x} = ${b * y}, jadi y = ${y}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 3, 2],
        [5, 2, 4],
        [3, 4, 3],
      ],
      (a, b, k) => ({
        q: f`Untuk mengeliminasi y, persamaan ${a}x + ${b}y = 11 dikali ${k}. Tentukan hasilnya.`,
        s: [
          f`${k} × (${a}x + ${b}y) = ${k} × 11`,
          f`*${a * k}x + ${b * k}y = 11`,
        ],
        o: [
          f`${a * k}x + ${b * k}y = ${11 * k}`,
          f`${a * k}x + ${b}y = ${11 * k}`,
          f`${a + k}x + ${b + k}y = ${11 + k}`,
        ],
        h: 'Apakah ruas kanan juga ikut dikalikan?',
        e: f`Semua suku di kedua ruas dikali ${k}: ${a * k}x + ${b * k}y = ${11 * k}.`,
      }),
    ),
    t(
      [
        [30, 86],
        [25, 70],
        [40, 110],
      ],
      (n, w) => ({
        q: f`Di tempat parkir ada ${n} kendaraan, terdiri dari motor dan mobil. Jumlah rodanya ${w}. Berapa banyak mobil?`,
        s: [
          'Misalkan motor x dan mobil y',
          f`*x + y = ${n} dan 4x + 2y = ${w}`,
        ],
        o: [
          f`x + y = ${n} dan 2x + 4y = ${w}`,
          f`x + y = ${w} dan 2x + 4y = ${n}`,
          f`x - y = ${n} dan 2x + 4y = ${w}`,
        ],
        final: f`${(w - 2 * n) / 2}`,
        h: 'Motor (x) punya berapa roda? Mobil (y) punya berapa roda?',
        e: f`Motor 2 roda dan mobil 4 roda: 2x + 4y = ${w}. Dari x = ${n} - y didapat 2y = ${w - 2 * n}, jadi mobilnya ${(w - 2 * n) / 2}.`,
      }),
    ),
  ],
  'matematika-9-2': [
    t(
      [
        [7, 10],
        [14, 5],
        [21, 10],
      ],
      (r, t_) => ({
        q: f`Hitung volume tabung berjari-jari ${r} cm dan tinggi ${t_} cm (π = 22/7).`,
        s: ['V = π × r² × t', f`*V = 22/7 × ${r} × ${t_}`],
        o: [
          f`V = 22/7 × ${r * r} × ${t_}`,
          f`V = 2 × 22/7 × ${r} × ${t_}`,
          f`V = 22/7 × ${r} × ${t_ * t_}`,
        ],
        final: f`${(22 / 7) * r * r * t_}`,
        h: 'Jari-jarinya sudah dikuadratkan?',
        e: f`r² = ${r * r}, jadi V = 22/7 × ${r * r} × ${t_} = ${(22 / 7) * r * r * t_} cm³.`,
      }),
    ),
    t(
      [
        [7, 12],
        [14, 9],
        [21, 6],
      ],
      (r, t_) => ({
        q: f`Hitung volume kerucut berjari-jari ${r} cm dan tinggi ${t_} cm (π = 22/7).`,
        s: [
          'Kerucut punya alas lingkaran dan satu puncak',
          f`*V = 22/7 × ${r * r} × ${t_}`,
        ],
        o: [
          f`V = 1/3 × 22/7 × ${r * r} × ${t_}`,
          f`V = 1/2 × 22/7 × ${r * r} × ${t_}`,
          f`V = 4/3 × 22/7 × ${r * r} × ${t_}`,
        ],
        final: f`${((22 / 7) * r * r * t_) / 3}`,
        h: 'Volume kerucut berapa bagian dari tabung dengan alas dan tinggi yang sama?',
        e: f`Volume kerucut sepertiga volume tabung: 1/3 × ${(22 / 7) * r * r * t_} = ${((22 / 7) * r * r * t_) / 3} cm³.`,
      }),
    ),
    t([[6], [9], [12]], (r) => ({
      q: f`Hitung volume bola berjari-jari ${r} cm. Tulis dalam π.`,
      s: ['V = 4/3 × π × r³', f`*V = 4/3 × π × ${r * 3}`, f`V = ${r * 4}π cm³`],
      o: [
        f`V = 4/3 × π × ${r ** 3}`,
        f`V = 4/3 × π × ${r ** 2}`,
        f`V = 4 × π × ${r ** 3}`,
      ],
      h: f`${r}³ artinya ${r} × 3 atau ${r} × ${r} × ${r}?`,
      e: f`${r}³ = ${r ** 3}, jadi V = 4/3 × ${r ** 3}π = ${(4 * r ** 3) / 3}π cm³.`,
    })),
    t(
      [
        [5, 4, 3],
        [8, 5, 2],
        [10, 6, 4],
      ],
      (p, l, t_) => ({
        q: f`Hitung luas permukaan balok ${p} cm × ${l} cm × ${t_} cm.`,
        s: [
          'Balok punya 3 pasang sisi yang sama',
          f`*L = ${p * l} + ${p * t_} + ${l * t_}`,
        ],
        o: [
          f`L = 2 × (${p * l} + ${p * t_} + ${l * t_})`,
          f`L = ${p} × ${l} × ${t_}`,
          f`L = 6 × ${p * l}`,
        ],
        final: f`${2 * (p * l + p * t_ + l * t_)}`,
        h: 'Setiap ukuran sisi muncul berapa kali pada balok?',
        e: f`Setiap sisi punya pasangan, jadi dikali 2: 2 × ${p * l + p * t_ + l * t_} = ${2 * (p * l + p * t_ + l * t_)} cm².`,
      }),
    ),
    t(
      [
        [3, 4, 10],
        [6, 8, 15],
        [5, 12, 20],
      ],
      (a, b, h) => ({
        q: f`Prisma punya alas segitiga siku-siku dengan sisi siku-siku ${a} cm dan ${b} cm. Tingginya ${h} cm. Berapa cm³ volumenya?`,
        s: [
          'V = luas alas × tinggi',
          f`*Luas alas = ${a} × ${b} = ${a * b}`,
          f`V = ${a * b} × ${h} = ${a * b * h}`,
        ],
        o: [
          f`Luas alas = 1/2 × ${a} × ${b} = ${(a * b) / 2}`,
          f`Luas alas = ${a} + ${b} = ${a + b}`,
          f`Luas alas = 1/3 × ${a} × ${b} = ${frac(a * b, 3)}`,
        ],
        final: f`${(a * b * h) / 2}`,
        h: 'Alasnya segitiga, bukan persegi panjang. Rumus luas segitiga apa?',
        e: f`Luas segitiga = 1/2 × ${a} × ${b} = ${(a * b) / 2} cm². Volume = ${(a * b) / 2} × ${h} = ${(a * b * h) / 2} cm³.`,
      }),
    ),
    t(
      [
        [2, 5],
        [3, 4],
        [4, 2],
      ],
      (k, v) => ({
        q: f`Rusuk kubus diperbesar ${k} kali. Volume awalnya ${v} cm³. Berapa cm³ volume barunya?`,
        s: [f`Rusuk menjadi ${k} kali semula`, f`*Volume = ${k} × ${v}`],
        o: [
          f`Volume = ${k ** 3} × ${v}`,
          f`Volume = ${k ** 2} × ${v}`,
          f`Volume = ${k ** 3} + ${v}`,
        ],
        final: f`${k ** 3 * v}`,
        h: 'Volume kubus = rusuk × rusuk × rusuk. Berapa rusuk yang ikut membesar?',
        e: f`Ketiga ukuran membesar ${k} kali: ${k}³ = ${k ** 3}. Volume baru = ${k ** 3} × ${v} = ${k ** 3 * v} cm³.`,
      }),
    ),
  ],
  'matematika-9-3': [
    t(
      [
        [3, 5, 2, 4],
        [1, 6, 4, 3],
        [7, 2, 3, 6],
      ],
      (x, y, a, b) => ({
        q: f`Titik P(${x}, ${y}) ditranslasi oleh (${a}, ${-b}). Tentukan bayangannya.`,
        s: [
          f`x' = ${x} + ${a} = ${x + a}`,
          f`*y' = ${y} + ${b} = ${y + b}`,
          f`P'(${x + a}, ${y + b})`,
        ],
        o: [
          f`y' = ${y} + (${-b}) = ${y - b}`,
          f`y' = ${y} × (${-b}) = ${-y * b}`,
          f`y' = ${b} - ${y} = ${b - y}`,
        ],
        h: f`Komponen kedua translasi itu ${b} atau ${-b}?`,
        e: f`y' = ${y} + (${-b}) = ${y - b}, jadi P'(${x + a}, ${y - b}).`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [4, 3],
        [2, 7],
        [5, 1],
      ],
      (x, y) => ({
        q: f`Titik A(${x}, ${y}) dicerminkan terhadap sumbu x. Tentukan bayangannya.`,
        s: ['Sumbu x adalah garis mendatar', f`*A'(${-x}, ${y})`],
        o: [f`A'(${x}, ${-y})`, f`A'(${-x}, ${-y})`, f`A'(${y}, ${x})`],
        h: 'Cerminnya mendatar. Yang berubah posisi kiri-kanan atau atas-bawah?',
        e: f`Pencerminan terhadap sumbu x mengubah tanda y: A'(${x}, ${-y}).`,
      }),
    ),
    t(
      [
        [4, 3],
        [2, 6],
        [5, 1],
      ],
      (x, y) => ({
        q: f`Titik B(${x}, ${y}) dirotasi 90° berlawanan arah jarum jam dengan pusat (0, 0). Tentukan bayangannya.`,
        s: ['Rotasi 90°: (x, y) menjadi (-y, x)', f`*B'(${y}, ${-x})`],
        o: [f`B'(${-y}, ${x})`, f`B'(${-x}, ${-y})`, f`B'(${y}, ${x})`],
        h: 'Tanda minus dipasang di koordinat pertama atau kedua?',
        e: f`(x, y) menjadi (-y, x), jadi B'(${-y}, ${x}). Hasil (${y}, ${-x}) adalah rotasi searah jarum jam.`,
      }),
    ),
    t(
      [
        [3, 2, 4],
        [5, 1, 3],
        [2, 6, 2],
      ],
      (x, y, k) => ({
        q: f`Titik C(${x}, ${y}) didilatasi dengan pusat (0, 0) dan faktor skala ${k}. Tentukan bayangannya.`,
        s: ['Dilatasi mengalikan kedua koordinat', f`*C'(${x + k}, ${y + k})`],
        o: [
          f`C'(${x * k}, ${y * k})`,
          f`C'(${x * k}, ${y})`,
          f`C'(${x}, ${y * k})`,
        ],
        h: 'Faktor skala ditambahkan atau dikalikan?',
        e: f`Kedua koordinat dikali ${k}: C'(${x * k}, ${y * k}).`,
      }),
    ),
  ],
  'matematika-9-4': [
    t(
      [
        ['genap', 3],
        ['lebih dari 4', 2],
        ['kurang dari 2', 1],
      ],
      (n, k) => ({
        q: f`Sebuah dadu dilempar sekali. Tentukan peluang muncul mata dadu ${n}.`,
        s: ['Ruang sampel dadu: 1, 2, 3, 4, 5, 6', f`*Peluang = 6/${k}`],
        o: [`Peluang = ${k}/6`, `Peluang = ${k}/5`, `Peluang = ${7 - k}/6`],
        final: frac(k, 6),
        h: 'Nilai peluang tidak pernah lebih dari 1.',
        e: `Ada ${k} hasil yang sesuai dari 6 hasil, jadi peluangnya ${frac(k, 6)}.`,
      }),
    ),
    t(
      [
        [5, 3, 2],
        [4, 6, 5],
        [7, 2, 3],
      ],
      (a, b, c) => ({
        q: f`Kotak berisi ${a} bola merah, ${b} biru, dan ${c} kuning. Satu bola diambil acak. Tentukan peluang terambil bola biru.`,
        s: [
          f`Banyak semua bola = ${a + b + c}`,
          f`*Peluang biru = ${b}/${a + c}`,
        ],
        o: [
          f`Peluang biru = ${b}/${a + b + c}`,
          f`Peluang biru = 1/3`,
          f`Peluang biru = ${a + c}/${a + b + c}`,
        ],
        final: frac(b, a + b + c),
        h: 'Bola biru termasuk dalam banyak semua bola atau tidak?',
        e: `Penyebutnya semua bola: ${fracEq(b, a + b + c)}.`,
      }),
    ),
    t(
      [
        [1, 4, 80],
        [2, 5, 150],
        [1, 6, 300],
      ],
      (a, b, n) => ({
        q: f`Peluang suatu kejadian ${a}/${b}. Percobaan dilakukan ${n} kali. Berapa frekuensi harapannya?`,
        s: [
          'Frekuensi harapan = peluang × banyak percobaan',
          f`*= ${a}/${b} + ${n}`,
        ],
        o: [
          f`= ${a}/${b} × ${n}`,
          f`= ${b}/${a} × ${n}`,
          f`= ${n} - ${a}/${b}`,
        ],
        final: f`${(a / b) * n}`,
        h: 'Lihat rumus di langkah pertama: ditambah atau dikali?',
        e: f`${a}/${b} × ${n} = ${(a / b) * n} kali.`,
      }),
    ),
    t([[0.3], [0.45], [0.8]], (p) => ({
      q: f`Peluang hujan besok ${p}. Tentukan peluang tidak hujan.`,
      s: [
        'Peluang hujan + peluang tidak hujan = 1',
        f`*Peluang tidak hujan = 1 + ${p}`,
      ],
      o: [
        f`Peluang tidak hujan = 1 - ${p}`,
        f`Peluang tidak hujan = ${p}`,
        f`Peluang tidak hujan = 1 / ${p}`,
      ],
      final: f`${1 - p}`,
      h: 'Jumlah kedua peluang itu tepat 1. Bagaimana mencari yang satunya?',
      e: f`Peluang komplemen = 1 - ${p} = ${1 - p}.`,
    })),
    t(
      [
        [50, 18],
        [40, 14],
        [25, 11],
      ],
      (n, k) => ({
        q: f`Koin dilempar ${n} kali dan muncul angka ${k} kali. Tentukan frekuensi relatif (peluang empirik) muncul angka.`,
        s: [
          'Peluang empirik dihitung dari hasil percobaan',
          '*Peluang empirik = 1/2',
        ],
        o: [
          f`Peluang empirik = ${k}/${n}`,
          f`Peluang empirik = ${n}/${k}`,
          f`Peluang empirik = ${n - k}/${n}`,
        ],
        final: frac(k, n),
        h: 'Yang ditanya hasil percobaan nyata, bukan peluang teoretis.',
        e: `Peluang empirik = banyak muncul / banyak percobaan = ${fracEq(k, n)}. Nilai 1/2 adalah peluang teoretis.`,
      }),
    ),
  ],
  'matematika-7-7': [
    t(
      [
        [250000, 20],
        [180000, 15],
        [420000, 25],
      ],
      (p, d) => ({
        q: f`Tas seharga Rp${p} didiskon ${d}%. Hitung harga yang dibayar.`,
        s: [
          f`Diskon = ${d}/100 × ${p} = ${(p * d) / 100}`,
          f`*Harga bayar = ${p} + ${(p * d) / 100}`,
        ],
        o: [
          f`Harga bayar = ${p} - ${(p * d) / 100}`,
          f`Harga bayar = ${(p * d) / 100}`,
          f`Harga bayar = ${p} - ${d}`,
        ],
        final: f`${p - (p * d) / 100}`,
        h: 'Diskon membuat harga jadi lebih murah atau lebih mahal?',
        e: f`Diskon mengurangi harga: ${p} - ${(p * d) / 100} = Rp${p - (p * d) / 100}.`,
      }),
    ),
    t(
      [
        [80000, 100000],
        [50000, 65000],
        [200000, 250000],
      ],
      (a, b) => ({
        q: f`Pedagang membeli barang Rp${a} dan menjualnya Rp${b}. Hitung persentase untungnya.`,
        s: [
          f`Untung = ${b} - ${a} = ${b - a}`,
          f`*Persentase untung = ${b - a} / ${b} × 100%`,
        ],
        o: [
          f`Persentase untung = ${b - a} / ${a} × 100%`,
          f`Persentase untung = ${a} / ${b} × 100%`,
          f`Persentase untung = ${b - a} / ${a + b} × 100%`,
        ],
        final: `${((b - a) / a) * 100}%`,
        h: 'Persentase untung dibandingkan dengan harga beli atau harga jual?',
        e: f`Pembandingnya harga beli: ${b - a} / ${a} × 100% = ${((b - a) / a) * 100}%.`,
      }),
    ),
    t(
      [
        [50, 2],
        [80, 5],
        [40, 5],
      ],
      (b, p) => ({
        q: `Satu karung beras memiliki bruto ${b} kg dengan tara ${p}%. Hitung netonya.`,
        s: [
          `Tara = ${p}/100 × ${b} kg = ${(b * p) / 100} kg`,
          `*Neto = ${b} kg + ${(b * p) / 100} kg`,
        ],
        o: [
          `Neto = ${b} kg - ${(b * p) / 100} kg`,
          `Neto = ${(b * p) / 100} kg`,
          `Neto = ${b} kg - ${p} kg`,
        ],
        final: `${b - (b * p) / 100} kg`,
        h: 'Neto adalah berat isinya saja. Lebih besar atau lebih kecil dari bruto?',
        e: `Neto = bruto - tara = ${b} - ${(b * p) / 100} = ${b - (b * p) / 100} kg.`,
      }),
    ),
    t(
      [
        [40000, 10],
        [120000, 10],
        [75000, 12],
      ],
      (p, r) => ({
        q: f`Makan di restoran seharga Rp${p} dikenai pajak ${r}%. Hitung total yang dibayar.`,
        s: [
          f`Pajak = ${r}/100 × ${p} = ${(p * r) / 100}`,
          f`*Total = ${p} - ${(p * r) / 100}`,
        ],
        o: [
          f`Total = ${p} + ${(p * r) / 100}`,
          f`Total = ${(p * r) / 100}`,
          f`Total = ${p} + ${r}`,
        ],
        final: f`${p + (p * r) / 100}`,
        h: 'Pajak menambah atau mengurangi uang yang dibayar pembeli?',
        e: f`Pembeli membayar harga makanan dan pajaknya: ${p} + ${(p * r) / 100} = Rp${p + (p * r) / 100}.`,
      }),
    ),
    t(
      [
        [2000000, 6, 6],
        [3000000, 8, 9],
        [1200000, 10, 3],
      ],
      (m, i, n) => ({
        q: f`Tabungan Rp${m} mendapat bunga tunggal ${i}% per tahun. Hitung bunganya setelah ${n} bulan.`,
        s: [
          f`Bunga setahun = ${i}/100 × ${m} = ${(m * i) / 100}`,
          f`*Bunga ${n} bulan = ${(m * i) / 100} × ${n}`,
        ],
        o: [
          f`Bunga ${n} bulan = ${(m * i) / 100} × ${n}/12`,
          f`Bunga ${n} bulan = ${(m * i) / 100} × 12/${n}`,
          f`Bunga ${n} bulan = ${(m * i) / 100} / 12`,
        ],
        final: f`${(m * i * n) / 1200}`,
        h: `${n} bulan itu berapa bagian dari setahun?`,
        e: f`Setahun ada 12 bulan, jadi ${n} bulan = ${n}/12 tahun. Bunganya ${(m * i) / 100} × ${n}/12 = Rp${(m * i * n) / 1200}.`,
      }),
    ),
    t(
      [
        [120000, 20],
        [230000, 15],
        [500000, 25],
      ],
      (b, p) => ({
        q: f`Sepatu dijual Rp${b} dengan untung ${p}%. Hitung harga belinya.`,
        s: [
          `Harga jual = ${100 + p}% dari harga beli`,
          f`*Harga beli = ${b} × ${100 + p}/100`,
        ],
        o: [
          f`Harga beli = ${b} × 100/${100 + p}`,
          f`Harga beli = ${b} × ${100 - p}/100`,
          f`Harga beli = ${b} × ${p}/100`,
        ],
        final: f`${(b * 100) / (100 + p)}`,
        h: 'Kalau penjual untung, harga beli harus lebih kecil dari harga jual.',
        e: f`Harga beli = 100%, harga jual = ${100 + p}%. Jadi harga beli = ${b} × 100/${100 + p} = Rp${(b * 100) / (100 + p)}.`,
      }),
    ),
  ],
  'matematika-7-8': [
    t([[35], [48], [62]], (a) => ({
      q: `Sudut A besarnya ${a} derajat. Hitung penyiku sudut A.`,
      s: [
        'Dua sudut yang saling berpenyiku membentuk sudut siku-siku',
        `*Penyiku = 180 - ${a}`,
      ],
      o: [`Penyiku = 90 - ${a}`, `Penyiku = 360 - ${a}`, `Penyiku = 90 + ${a}`],
      final: `${90 - a}`,
      h: 'Berapa derajat besar sudut siku-siku?',
      e: `Sudut siku-siku 90 derajat, jadi penyikunya 90 - ${a} = ${90 - a} derajat.`,
    })),
    t([[70], [65], [125]], (a) => ({
      q: `Dua garis sejajar dipotong garis lain. Salah satu sudutnya ${a} derajat. Hitung sudut dalam sepihaknya.`,
      s: [
        'Sudut dalam sepihak jumlahnya sama dengan sudut lurus',
        `*Sudut itu = 360 - ${a}`,
      ],
      o: [`Sudut itu = 180 - ${a}`, `Sudut itu = ${a}`, `Sudut itu = 2 × ${a}`],
      final: `${180 - a}`,
      h: 'Berapa derajat besar sudut lurus?',
      e: `Sudut lurus 180 derajat, jadi sudut dalam sepihaknya 180 - ${a} = ${180 - a} derajat.`,
    })),
    t(
      [
        [10, 70],
        [20, 84],
        [15, 75],
      ],
      (b, c) => ({
        q: `Dua sudut bertolak belakang besarnya (2x + ${b}) derajat dan ${c} derajat. Tentukan x.`,
        s: [`2x + ${b} = ${c}`, `*2x = ${c} + ${b}`, `x = ${(c + b) / 2}`],
        o: [`2x = ${c} - ${b}`, `2x = ${b} - ${c}`, `2x = ${c} × ${b}`],
        final: `${(c - b) / 2}`,
        h: `Apa yang terjadi pada tanda +${b} saat pindah ruas?`,
        e: `+${b} pindah ruas menjadi -${b}: 2x = ${c - b}, jadi x = ${(c - b) / 2}.`,
        m: 'sign_change',
      }),
    ),
    t([[30], [45], [60]], (b) => ({
      q: `Dua sudut saling berpelurus. Besarnya (x + ${b}) derajat dan 2x derajat. Tentukan x.`,
      s: [`x + ${b} + 2x = 180`, `*3x = 180 + ${b}`, `x = ${(180 + b) / 3}`],
      o: [`3x = 180 - ${b}`, `3x = 90 - ${b}`, `2x = 180 - ${b}`],
      final: `${(180 - b) / 3}`,
      h: `Bagaimana tanda ${b} setelah pindah ke ruas kanan?`,
      e: `3x = 180 - ${b} = ${180 - b}, jadi x = ${(180 - b) / 3}.`,
      m: 'sign_change',
    })),
    t([[2], [4], [5]], (j) => ({
      q: `Hitung sudut terkecil antara jarum jam dan jarum menit pada pukul 0${j}.00.`,
      s: [
        'Satu putaran penuh 360 derajat, dibagi 12 angka',
        `*Sudut = ${j} × 12`,
      ],
      o: [`Sudut = ${j} × 30`, `Sudut = ${j} × 60`, `Sudut = ${j} × 6`],
      final: `${j * 30}`,
      h: 'Hitung 360 : 12. Itulah sudut antara dua angka yang berdekatan.',
      e: `Jarak dua angka 360 : 12 = 30 derajat. Pada pukul ${j}, sudutnya ${j} × 30 = ${j * 30} derajat.`,
    })),
  ],
  'matematika-8-7': [
    t(
      [
        [5, 3, 20],
        [4, 6, 15],
        [7, 4, 30],
      ],
      (a, b, n) => ({
        q: `Tentukan suku ke-${n} dari pola ${a}, ${a + b}, ${a + 2 * b}, ${a + 3 * b}, ...`,
        s: [`Beda antarsuku = ${b}`, `*Suku ke-${n} = ${a} + ${n} × ${b}`],
        o: [
          `Suku ke-${n} = ${a} + ${n - 1} × ${b}`,
          `Suku ke-${n} = ${a} × ${n - 1} + ${b}`,
          `Suku ke-${n} = ${a + b} × ${n}`,
        ],
        final: `${a + (n - 1) * b}`,
        h: `Dari suku ke-1 ke suku ke-${n}, berapa kali beda ditambahkan?`,
        e: `Dari suku pertama, beda ditambahkan ${n - 1} kali: ${a} + ${n - 1} × ${b} = ${a + (n - 1) * b}.`,
      }),
    ),
    t([[10], [12], [20]], (n) => ({
      q: `Titik-titik disusun membentuk segitiga: 1, 3, 6, 10, ... Berapa titik pada pola ke-${n}?`,
      s: [
        'Pola ke-n menjumlahkan 1 + 2 + 3 + ... + n',
        `*Banyak titik = ${n} × ${n + 1}`,
      ],
      o: [
        `Banyak titik = ${n} × ${n + 1} / 2`,
        `Banyak titik = ${n} × ${n - 1} / 2`,
        `Banyak titik = ${n} × ${n}`,
      ],
      final: `${(n * (n + 1)) / 2}`,
      h: 'Coba rumusmu untuk pola ke-3. Apakah hasilnya 6?',
      e: `Rumusnya n × (n + 1) / 2. Untuk n = ${n}: ${(n * (n + 1)) / 2} titik.`,
    })),
    t([[10], [15], [25]], (n) => ({
      q: `Segitiga dari batang korek disusun berjajar. Satu segitiga butuh 3 batang, dua segitiga 5 batang, tiga segitiga 7 batang. Berapa batang untuk ${n} segitiga?`,
      s: [
        'Setiap segitiga baru memakai satu sisi segitiga sebelumnya',
        `*Batang = 3 × ${n}`,
      ],
      o: [
        `Batang = 3 + 2 × ${n - 1}`,
        `Batang = 3 + 2 × ${n}`,
        `Batang = 2 × ${n}`,
      ],
      final: `${3 + 2 * (n - 1)}`,
      h: 'Dari 3 ke 5 ke 7, berapa batang yang ditambahkan setiap kali?',
      e: `Segitiga pertama 3 batang, ${n - 1} segitiga berikutnya masing-masing 2 batang: ${3 + 2 * (n - 1)} batang.`,
    })),
    t([[8], [12], [20]], (n) => ({
      q: `Satu meja cukup untuk 4 kursi. Dua meja yang dirapatkan cukup untuk 6 kursi, tiga meja 8 kursi. Berapa kursi untuk ${n} meja?`,
      s: ['Setiap meja baru menambah 2 kursi', `*Kursi = 4 × ${n}`],
      o: [`Kursi = 2 × ${n} + 2`, `Kursi = 2 × ${n} + 4`, `Kursi = 2 × ${n}`],
      final: `${2 * n + 2}`,
      h: 'Coba untuk 2 meja. Apakah caramu menghasilkan 6 kursi?',
      e: `Kursi = 2n + 2. Untuk ${n} meja: 2 × ${n} + 2 = ${2 * n + 2} kursi.`,
    })),
    t(
      [
        [1, 3],
        [2, 5],
        [3, 4],
      ],
      (a, b) => ({
        q: `Pada pola ${a}, ${b}, ${a + b}, ${a + 2 * b}, ... setiap suku adalah jumlah dua suku sebelumnya. Tentukan suku ke-5.`,
        s: [
          `Suku ke-4 = ${a + 2 * b}`,
          `*Suku ke-5 = ${a + 2 * b} + ${a + 2 * b}`,
        ],
        o: [
          `Suku ke-5 = ${a + b} + ${a + 2 * b}`,
          `Suku ke-5 = ${b} + ${a + 2 * b}`,
          `Suku ke-5 = ${a} + ${a + 2 * b}`,
        ],
        final: `${2 * a + 3 * b}`,
        h: 'Dua suku tepat sebelum suku ke-5 adalah suku ke berapa saja?',
        e: `Suku ke-5 = suku ke-3 + suku ke-4 = ${a + b} + ${a + 2 * b} = ${2 * a + 3 * b}.`,
      }),
    ),
    t([[8], [15], [20]], (n) => ({
      q: `Hitung jumlah ${n} bilangan ganjil pertama: 1 + 3 + 5 + ...`,
      s: [
        'Polanya: 1, lalu 1 + 3 = 4, lalu 1 + 3 + 5 = 9',
        `*Jumlah = ${n} × 2`,
      ],
      o: [
        `Jumlah = ${n} × ${n}`,
        `Jumlah = ${n} × ${n + 1}`,
        `Jumlah = ${n - 1} × ${n - 1}`,
      ],
      final: `${n * n}`,
      h: '1, 4, 9 adalah bilangan jenis apa?',
      e: `Jumlah n bilangan ganjil pertama adalah n kuadrat: ${n} × ${n} = ${n * n}.`,
    })),
  ],
  'matematika-8-8': [
    t([[7], [14], [21]], (r) => ({
      q: `Hitung keliling lingkaran berjari-jari ${r} cm. Pakai π = 22/7.`,
      s: [
        'Keliling adalah panjang garis tepi lingkaran',
        `*K = 22/7 × ${r} × ${r}`,
      ],
      o: [`K = 2 × 22/7 × ${r}`, `K = 22/7 × ${r}`, `K = 4 × 22/7 × ${r}`],
      final: `${(44 * r) / 7}`,
      h: 'Rumus dengan r × r dipakai untuk keliling atau luas?',
      e: `Keliling = 2 × π × r = 2 × 22/7 × ${r} = ${(44 * r) / 7} cm. π × r × r adalah luas.`,
    })),
    t([[14], [28], [42]], (d) => ({
      q: `Hitung luas lingkaran berdiameter ${d} cm. Pakai π = 22/7.`,
      s: [`Jari-jari = ${d} : 2 = ${d / 2}`, `*L = 22/7 × ${d} × ${d}`],
      o: [
        `L = 22/7 × ${d / 2} × ${d / 2}`,
        `L = 2 × 22/7 × ${d / 2}`,
        `L = 22/7 × ${d / 2} × ${d}`,
      ],
      final: f`${((22 / 7) * d * d) / 4}`,
      h: 'Rumus luas memakai jari-jari atau diameter?',
      e: f`L = π × r × r dengan r = ${d / 2}: 22/7 × ${d / 2} × ${d / 2} = ${((22 / 7) * d * d) / 4} cm².`,
    })),
    t([[88], [132], [176]], (k) => ({
      q: `Keliling sebuah lingkaran ${k} cm. Hitung jari-jarinya. Pakai π = 22/7.`,
      s: [`2 × 22/7 × r = ${k}, jadi 44/7 × r = ${k}`, `*r = ${k} × 44/7`],
      o: [`r = ${k} × 7/44`, `r = ${k} × 7/22`, `r = ${k} / 2`],
      final: `${(k * 7) / 44}`,
      h: 'Membagi dengan 44/7 sama dengan mengalikan dengan berapa?',
      e: `r = ${k} : 44/7 = ${k} × 7/44 = ${(k * 7) / 44} cm.`,
    })),
    t(
      [
        [90, 14],
        [120, 21],
        [180, 7],
      ],
      (a, r) => ({
        q: `Potongan pizza berbentuk juring dengan sudut ${a} derajat dan jari-jari ${r} cm. Hitung luasnya. Pakai π = 22/7.`,
        s: [
          'Luas juring adalah sebagian dari luas lingkaran',
          `*L = ${a}/180 × 22/7 × ${r * r}`,
        ],
        o: [
          `L = ${a}/360 × 22/7 × ${r * r}`,
          `L = 360/${a} × 22/7 × ${r * r}`,
          `L = ${a}/360 × 22/7 × ${r}`,
        ],
        final: `${Math.round((a / 360) * (22 / 7) * r * r)}`,
        h: 'Satu lingkaran penuh sudutnya berapa derajat?',
        e: `Lingkaran penuh 360 derajat, jadi bagiannya ${a}/360. Luasnya ${Math.round((a / 360) * (22 / 7) * r * r)} cm².`,
      }),
    ),
    t(
      [
        [35, 100],
        [28, 50],
        [21, 200],
      ],
      (r, n) => ({
        q: `Roda sepeda berjari-jari ${r} cm berputar ${n} kali. Hitung jarak yang ditempuh dalam cm. Pakai π = 22/7.`,
        s: [
          `Keliling roda = 2 × 22/7 × ${r} = ${(44 * r) / 7}`,
          `*Jarak = ${(44 * r) / 7} / ${n}`,
        ],
        o: [
          `Jarak = ${(44 * r) / 7} × ${n}`,
          `Jarak = ${(44 * r) / 7} + ${n}`,
          `Jarak = ${r} × ${n}`,
        ],
        final: f`${((44 * r) / 7) * n}`,
        h: 'Sekali berputar, roda maju sejauh satu keliling. Kalau berputar berkali-kali?',
        e: f`Jarak = keliling × banyak putaran = ${(44 * r) / 7} × ${n} = ${((44 * r) / 7) * n} cm.`,
      }),
    ),
    t(
      [
        [45, 28],
        [60, 42],
        [120, 21],
      ],
      (a, r) => ({
        q: `Hitung panjang busur di depan sudut pusat ${a} derajat pada taman bundar berjari-jari ${r} m. Pakai π = 22/7.`,
        s: [
          'Panjang busur adalah sebagian dari keliling lingkaran',
          `*Busur = ${a}/360 × 22/7 × ${r} × ${r}`,
        ],
        o: [
          `Busur = ${a}/360 × 2 × 22/7 × ${r}`,
          `Busur = ${a}/180 × 2 × 22/7 × ${r}`,
          `Busur = ${a}/360 × ${r}`,
        ],
        final: `${Math.round((a / 360) * (44 / 7) * r)}`,
        h: 'Apakah yang kamu pakai rumus keliling atau rumus luas?',
        e: `Busur = ${a}/360 × keliling = ${a}/360 × 2 × 22/7 × ${r} = ${Math.round((a / 360) * (44 / 7) * r)} m.`,
      }),
    ),
  ],
  'matematika-9-5': [
    t(
      [
        [50, 60],
        [70, 45],
        [35, 80],
      ],
      (a, b) => ({
        q: `Segitiga ABC kongruen dengan segitiga PQR. Sudut A = ${a} derajat dan sudut B = ${b} derajat. Hitung sudut R.`,
        s: [
          'Sudut R seletak dengan sudut C, jadi besarnya sama',
          `*Sudut C = ${a} + ${b}`,
        ],
        o: [
          `Sudut C = 180 - ${a} - ${b}`,
          `Sudut C = 360 - ${a} - ${b}`,
          `Sudut C = 180 - ${a}`,
        ],
        final: `${180 - a - b}`,
        h: 'Berapa jumlah ketiga sudut segitiga?',
        e: `Jumlah sudut segitiga 180 derajat. Sudut R = sudut C = ${180 - a - b} derajat.`,
      }),
    ),
    t(
      [
        [4, 3, 7],
        [5, 2, 9],
        [6, 4, 5],
      ],
      (a, k, b) => ({
        q: `Segitiga ABC sebangun dengan segitiga PQR. AB = ${a} cm, PQ = ${a * k} cm, dan BC = ${b} cm. Hitung QR.`,
        s: [`PQ : AB = ${a * k} : ${a} = ${k}`, `*QR = ${b} + ${a * k - a}`],
        o: [`QR = ${b} × ${k}`, `QR = ${b} / ${k}`, `QR = ${b} + ${k}`],
        final: `${b * k}`,
        h: 'Pada bangun sebangun, sisi seletak dikali atau ditambah bilangan yang sama?',
        e: `Semua sisi dikali ${k}: QR = ${b} × ${k} = ${b * k} cm.`,
      }),
    ),
    t(
      [
        [2, 12],
        [3, 10],
        [5, 8],
      ],
      (k, l) => ({
        q: `Dua persegi panjang sebangun dengan perbandingan sisi 1 : ${k}. Luas yang kecil ${l} cm². Hitung luas yang besar.`,
        s: [
          `Panjang dan lebarnya sama-sama dikali ${k}`,
          `*Luas besar = ${l} × ${k}`,
        ],
        o: [
          `Luas besar = ${l} × ${k * k}`,
          `Luas besar = ${l} × ${k * k * k}`,
          `Luas besar = ${l} + ${k * k}`,
        ],
        final: `${l * k * k}`,
        h: `Panjang dikali ${k} dan lebar juga dikali ${k}. Jadi luasnya dikali berapa?`,
        e: `Luas dikali ${k} × ${k} = ${k * k}: ${l} × ${k * k} = ${l * k * k} cm².`,
      }),
    ),
    t(
      [
        [2, 15],
        [3, 4],
        [4, 5],
      ],
      (k, v) => ({
        q: `Semua rusuk sebuah balok diperbesar ${k} kali. Volume semula ${v} cm³. Hitung volume barunya.`,
        s: [
          `Panjang, lebar, dan tinggi sama-sama dikali ${k}`,
          `*Volume baru = ${v} × ${k * k}`,
        ],
        o: [
          `Volume baru = ${v} × ${k * k * k}`,
          `Volume baru = ${v} × ${k}`,
          `Volume baru = ${v} + ${k * k * k}`,
        ],
        final: `${v * k * k * k}`,
        h: `Ada berapa ukuran yang dikali ${k}?`,
        e: `Tiga ukuran dikali ${k}, jadi volume dikali ${k} × ${k} × ${k} = ${k * k * k}: ${v * k * k * k} cm³.`,
      }),
    ),
    t(
      [
        [4, 9],
        [2, 8],
        [9, 16],
      ],
      (a, b) => ({
        q: `Segitiga ABC siku-siku di A. Garis tinggi AD membagi BC menjadi BD = ${a} cm dan CD = ${b} cm. Hitung AD.`,
        s: [
          'Segitiga ABD sebangun dengan segitiga CAD, jadi BD : AD = AD : CD',
          `*AD × AD = ${a} + ${b}`,
        ],
        o: [
          `AD × AD = ${a} × ${b}`,
          `AD × AD = ${b} - ${a}`,
          `AD × AD = ${a * a} + ${b * b}`,
        ],
        final: `${Math.sqrt(a * b)}`,
        h: 'Dari perbandingan BD : AD = AD : CD, kalikan silang.',
        e: `Kali silang: AD × AD = BD × CD = ${a * b}, jadi AD = ${Math.sqrt(a * b)} cm.`,
      }),
    ),
  ],
}
