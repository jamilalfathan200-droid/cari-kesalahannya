import { f, frac, fracEq, sup, t, type Template } from '../build'

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1))
const comb = (n: number, r: number) => fact(n) / fact(r) / fact(n - r)
const par = (x: number) => (x < 0 ? `(${x})` : `${x}`)

export const matematikaSma: Record<string, Template[]> = {
  'matematika-10-1': [
    t(
      [
        [2, 8, 3],
        [3, 9, 4],
        [5, 25, 4],
      ],
      (a, b, n) => {
        const k = Math.round(Math.log(b) / Math.log(a))
        return {
          q: `Tentukan nilai x dari ${a}^(x + 1) = ${b}${sup(n)}.`,
          s: [
            `${b} = ${a}${sup(k)}`,
            `*${a}^(x + 1) = ${a}${sup(k + n)}`,
            `x + 1 = ${k + n}`,
          ],
          o: [
            `${a}^(x + 1) = ${a}${sup(k * n)}`,
            `${a}^(x + 1) = ${a}${sup(n)}`,
            `${a}^(x + 1) = ${a}${sup(k * n + 1)}`,
          ],
          final: `${k * n - 1}`,
          h: `(${a}${sup(k)})${sup(n)}: pangkatnya dijumlahkan atau dikalikan?`,
          e: `Pangkat dari pangkat dikalikan: ${k} × ${n} = ${k * n}. Jadi x + 1 = ${k * n} dan x = ${k * n - 1}.`,
        }
      },
    ),
    t(
      [
        [2, 8, 4],
        [3, 9, 27],
        [2, 16, 4],
      ],
      (a, b, c) => {
        const lg = (x: number) => Math.round(Math.log(x) / Math.log(a))
        const log = `${sup(a)}log`
        return {
          q: `Hitung ${log} ${b} + ${log} ${c}.`,
          s: [
            'Kedua logaritma berbasis sama, jadi bisa digabung',
            `*= ${log} (${b} + ${c})`,
          ],
          o: [
            `= ${log} (${b} × ${c})`,
            `= ${log} (${b} : ${c})`,
            `= ${log} ${b} × ${log} ${c}`,
          ],
          final: `${lg(b * c)}`,
          h: 'Penjumlahan logaritma sama dengan logaritma dari hasil apa?',
          e: `log b + log c = log (b × c). Jadi ${log} ${b * c} = ${lg(b * c)}.`,
        }
      },
    ),
    t(
      [
        [100, 2],
        [1000, 3],
        [10000, 4],
      ],
      (x, n) => ({
        q: f`Tentukan nilai log ${x}.`,
        s: ['Basis log yang tidak ditulis adalah 10', f`*log ${x} = ${x / 10}`],
        o: [
          f`log ${x} = ${n}`,
          f`log ${x} = ${n + 1}`,
          f`log ${x} = ${n * 10}`,
        ],
        h: f`10 pangkat berapa yang hasilnya ${x}?`,
        e: f`10${sup(n)} = ${x}, jadi log ${x} = ${n}. Logaritma menanyakan pangkat, bukan hasil bagi.`,
      }),
    ),
    t(
      [
        [5, 3],
        [2, 4],
        [7, 5],
      ],
      (b, n) => ({
        q: `Ubah log ${b}${sup(n)} menjadi bentuk yang lebih sederhana.`,
        s: [`log ${b}${sup(n)}`, `*= (log ${b})${sup(n)}`],
        o: [`= ${n} log ${b}`, `= log ${b * n}`, `= log ${b} + ${n}`],
        h: 'Pangkat di dalam logaritma boleh dipindah ke mana?',
        e: `log aⁿ = n log a, jadi log ${b}${sup(n)} = ${n} log ${b}.`,
      }),
    ),
    t(
      [
        [500, 2, 3],
        [200, 2, 5],
        [100, 3, 4],
      ],
      (n, r, k) => ({
        q: f`Bakteri mula-mula ${n} dan jumlahnya menjadi ${r} kali lipat setiap jam. Berapa jumlahnya setelah ${k} jam?`,
        s: [
          f`N = N₀ × ${r}ᵏ dengan k banyak jam`,
          f`*N = ${n} × ${r} × ${k}`,
          f`N = ${n * r * k}`,
        ],
        o: [
          f`N = ${n} × ${r ** k}`,
          f`N = ${n} + ${r ** k}`,
          f`N = ${n} × ${k ** r}`,
        ],
        final: f`${n * r ** k}`,
        h: f`${r} pangkat ${k} sama dengan ${r} × ${k} atau bukan?`,
        e: f`${r}${sup(k)} = ${r ** k}, jadi N = ${n} × ${r ** k} = ${n * r ** k} bakteri.`,
      }),
    ),
  ],
  'matematika-10-2': [
    t(
      [
        [4, 3, 12],
        [7, 5, 10],
        [2, 6, 15],
      ],
      (a, b, n) => ({
        q: f`Barisan aritmetika bersuku pertama ${a} dan beda ${b}. Tentukan suku ke-${n}.`,
        s: ['Un = a + (n - 1)b', f`*= ${a} + ${n} × ${b}`, f`= ${a + n * b}`],
        o: [
          f`= ${a} + ${n - 1} × ${b}`,
          f`= ${a} + ${n + 1} × ${b}`,
          f`= ${a} × ${n - 1} + ${b}`,
        ],
        final: f`${a + (n - 1) * b}`,
        h: 'Bagian dalam kurung pada rumus itu (n - 1). Sudah dikurangi 1?',
        e: f`n - 1 = ${n - 1}, jadi suku ke-${n} = ${a} + ${n - 1} × ${b} = ${a + (n - 1) * b}.`,
      }),
    ),
    t(
      [
        [3, 2, 5],
        [2, 3, 4],
        [5, 2, 6],
      ],
      (a, r, n) => ({
        q: f`Barisan geometri bersuku pertama ${a} dan rasio ${r}. Tentukan suku ke-${n}.`,
        s: [
          'Un = a × rⁿ⁻¹',
          f`*= ${a} × ${r} × ${n - 1}`,
          f`= ${a * r * (n - 1)}`,
        ],
        o: [
          f`= ${a} × ${r ** (n - 1)}`,
          f`= ${a} × ${r ** n}`,
          f`= ${a} + ${r ** (n - 1)}`,
        ],
        final: f`${a * r ** (n - 1)}`,
        h: f`Rasio dipangkatkan ${n - 1}, bukan dikali ${n - 1}. Berapa hasilnya?`,
        e: f`${r}${sup(n - 1)} = ${r ** (n - 1)}, jadi suku ke-${n} = ${a} × ${r ** (n - 1)} = ${a * r ** (n - 1)}.`,
      }),
    ),
    t(
      [
        [2, 20, 10],
        [5, 41, 10],
        [3, 47, 12],
      ],
      (a, u, n) => ({
        q: f`Deret aritmetika punya ${n} suku. Suku pertama ${a} dan suku terakhir ${u}. Hitung jumlahnya.`,
        s: [
          'Sn = n/2 × (a + Un)',
          f`*= ${n} × (${a} + ${u})`,
          f`= ${n * (a + u)}`,
        ],
        o: [
          f`= ${n}/2 × (${a} + ${u})`,
          f`= ${n}/2 × (${u} - ${a})`,
          f`= ${n}/2 × ${a} × ${u}`,
        ],
        final: f`${(n / 2) * (a + u)}`,
        h: 'Bandingkan dengan rumusnya. Pengali di depan kurung sudah benar?',
        e: f`Pengalinya n/2 = ${n / 2}, jadi jumlahnya ${n / 2} × ${a + u} = ${(n / 2) * (a + u)}.`,
      }),
    ),
    t(
      [
        [8, 2],
        [12, 3],
        [20, 4],
      ],
      (a, k) => ({
        q: f`Hitung jumlah deret geometri tak hingga dengan suku pertama ${a} dan rasio 1/${k}.`,
        s: ['S∞ = a / (1 - r)', f`*= ${a} / (1 + 1/${k})`],
        o: [
          f`= ${a} / (1 - 1/${k})`,
          f`= ${a} × (1 - 1/${k})`,
          f`= ${a} / (1/${k} - 1)`,
        ],
        final: frac(a * k, k - 1),
        h: 'Lihat tanda di penyebut rumus itu: tambah atau kurang?',
        e: `Penyebutnya 1 - 1/${k} = ${k - 1}/${k}, jadi jumlahnya ${a} × ${k}/${k - 1} = ${frac(a * k, k - 1)}.`,
      }),
    ),
    t(
      [
        [5, 9, 13],
        [20, 17, 14],
        [8, 15, 22],
      ],
      (a, b, c) => ({
        q: f`Tentukan beda barisan ${a}, ${b}, ${c}, ...`,
        s: ['Beda = suku setelahnya - suku sebelumnya', f`*b = ${a} - ${b}`],
        o: [f`b = ${b} - ${a}`, f`b = ${c} - ${a}`, f`b = ${b} + ${a}`],
        final: f`${b - a}`,
        h: 'Suku kedua dikurangi suku pertama, atau sebaliknya?',
        e: f`Beda = ${b} - ${a} = ${b - a}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 7, 11, 27],
        [2, 5, 3, 32],
        [10, 14, 4, 46],
      ],
      (a, b, _c, u) => ({
        q: f`Barisan aritmetika ${a}, ${b}, ... Suku ke berapakah yang bernilai ${u}?`,
        s: [
          f`${a} + (n - 1) × ${b - a} = ${u}`,
          f`(n - 1) × ${b - a} = ${u - a}`,
          f`*n = ${u - a} / ${b - a}`,
        ],
        o: [
          f`n = ${u - a} / ${b - a} + 1`,
          f`n = ${u - a} / ${b - a} - 1`,
          f`n = ${u - a} × ${b - a} + 1`,
        ],
        final: f`${(u - a) / (b - a) + 1}`,
        h: f`${u - a} : ${b - a} itu nilai n atau n - 1?`,
        e: f`n - 1 = ${(u - a) / (b - a)}, jadi n = ${(u - a) / (b - a) + 1}.`,
      }),
    ),
  ],
  'matematika-10-3': [
    t(
      [
        [3, 4, 1, 2],
        [5, -2, 2, 6],
        [-1, 7, 4, -3],
      ],
      (a, b, c, d) => ({
        q: f`Diketahui u = (${a}, ${b}) dan v = (${c}, ${d}). Tentukan u + v.`,
        s: [
          'Jumlahkan komponen yang seletak',
          f`*u + v = (${a + b}, ${c + d})`,
        ],
        o: [
          f`u + v = (${a + c}, ${b + d})`,
          f`u + v = (${a - c}, ${b - d})`,
          f`u + v = (${a * c}, ${b * d})`,
        ],
        h: 'Komponen x dijumlahkan dengan komponen x vektor lain, bukan dengan y sendiri.',
        e: f`(${a} + ${par(c)}, ${b} + ${par(d)}) = (${a + c}, ${b + d}).`,
      }),
    ),
    t(
      [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
      ],
      (a, b, c) => ({
        q: f`Hitung panjang vektor u = (${a}, ${b}).`,
        s: [f`|u| = √(${a}² + ${b}²)`, f`*= ${a} + ${b}`, f`= ${a + b}`],
        o: [f`= √${c * c}`, f`= ${c * c}`, f`= √${a + b}`],
        final: f`${c}`,
        h: f`Akar dari jumlah kuadrat tidak sama dengan jumlah biasa. Hitung ${a}² + ${b}² dulu.`,
        e: f`${a}² + ${b}² = ${c * c}, jadi |u| = √${c * c} = ${c}.`,
      }),
    ),
    t(
      [
        [2, 5, 6, 8],
        [1, 3, 4, 9],
        [3, 7, 8, 1],
      ],
      (a, b, c, d) => ({
        q: f`Diketahui A(${a}, ${b}) dan B(${c}, ${d}). Tentukan vektor AB.`,
        s: [
          'Vektor AB dimulai di A dan berakhir di B',
          f`*AB = (${a - c}, ${b - d})`,
        ],
        o: [
          f`AB = (${c - a}, ${d - b})`,
          f`AB = (${a + c}, ${b + d})`,
          f`AB = (${c}, ${d})`,
        ],
        h: 'Titik akhir dikurangi titik awal, atau sebaliknya?',
        e: f`AB = B - A = (${c} - ${a}, ${d} - ${b}) = (${c - a}, ${d - b}).`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2, 5],
        [2, 4, -1],
        [4, -3, 2],
      ],
      (k, a, b) => ({
        q: f`Diketahui u = (${a}, ${b}). Tentukan ${k}u.`,
        s: [f`${k}u berarti ${k} kali vektor u`, f`*${k}u = (${k * a}, ${b})`],
        o: [
          f`${k}u = (${k * a}, ${k * b})`,
          f`${k}u = (${a}, ${k * b})`,
          f`${k}u = (${k + a}, ${k + b})`,
        ],
        h: 'Berapa komponen yang harus dikalikan?',
        e: f`Semua komponen dikali ${k}: (${k * a}, ${k * b}).`,
      }),
    ),
    t(
      [
        [6, 1, 2, 4],
        [3, 8, 5, 2],
        [7, -2, 3, 5],
      ],
      (a, b, c, d) => ({
        q: f`Diketahui u = (${a}, ${b}) dan v = (${c}, ${d}). Tentukan u - v.`,
        s: [
          'u - v = u + (-v)',
          f`-v = (${-c}, ${-d})`,
          f`*u - v = (${a - c}, ${b + d})`,
        ],
        o: [
          f`u - v = (${a - c}, ${b - d})`,
          f`u - v = (${c - a}, ${d - b})`,
          f`u - v = (${a + c}, ${b + d})`,
        ],
        h: 'Periksa komponen kedua. Tandanya sudah ikut berubah?',
        e: f`Komponen kedua: ${b} - ${d} = ${b - d}. Jadi u - v = (${a - c}, ${b - d}).`,
        m: 'sign_change',
      }),
    ),
  ],
  'matematika-10-4': [
    t(
      [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ],
      (a, b, c) => ({
        q: f`Pada segitiga siku-siku, sisi depan sudut A ${a} cm, sisi samping ${b} cm, dan sisi miring ${c} cm. Tentukan sin A.`,
        s: ['sin A = sisi depan / sisi miring', f`*= ${b}/${c}`],
        o: [`= ${a}/${c}`, `= ${a}/${b}`, `= ${c}/${a}`],
        final: `${a}/${c}`,
        h: f`Mana yang sisi depan: ${a} atau ${b}?`,
        e: `Sisi depan ${a} dan sisi miring ${c}, jadi sin A = ${a}/${c}. Nilai ${b}/${c} adalah cos A.`,
      }),
    ),
    t(
      [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ],
      (a, b, c) => ({
        q: f`Pada segitiga siku-siku, sisi depan sudut B ${a} cm, sisi samping ${b} cm, dan sisi miring ${c} cm. Tentukan tan B.`,
        s: ['tan B = sisi depan / sisi samping', f`*= ${b}/${a}`],
        o: [`= ${a}/${b}`, `= ${a}/${c}`, `= ${c}/${b}`],
        final: `${a}/${b}`,
        h: 'Sisi depan ditulis sebagai pembilang atau penyebut?',
        e: `tan B = depan/samping = ${a}/${b}.`,
      }),
    ),
    t([[20], [34], [50]], (c) => ({
      q: f`Tangga ${c} dm bersandar dengan sudut 30° terhadap tanah. Berapa dm tinggi ujung tangga? (sin 30° = 1/2)`,
      s: ['sin 30° = tinggi / panjang tangga', f`*tinggi = ${c} / sin 30°`],
      o: [
        f`tinggi = ${c} × sin 30°`,
        f`tinggi = ${c} + sin 30°`,
        f`tinggi = ${c} - sin 30°`,
      ],
      final: f`${c / 2}`,
      h: 'Tinggi ujung tangga tidak mungkin melebihi panjang tangganya.',
      e: f`tinggi = panjang tangga × sin 30° = ${c} × 1/2 = ${c / 2} dm.`,
    })),
    t([[60], [120], [90]], (d) => ({
      q: f`Ubah ${d}° menjadi radian.`,
      s: ['180° = π radian', f`*${d}° = 180/${d} π radian`],
      o: [
        `${d}° = ${frac(d, 180)} π radian`,
        `${d}° = ${frac(d, 360)} π radian`,
        `${d}° = ${d} π radian`,
      ],
      h: f`Berapa bagian ${d}° dari 180°?`,
      e: `${d}/180 = ${frac(d, 180)}, jadi ${d}° = ${frac(d, 180)} π radian.`,
    })),
  ],
  'matematika-10-5': [
    t(
      [
        [6, 14, 3, 2],
        [9, 20, 4, 3],
        [12, 25, 5, 4],
      ],
      (s1, s2, y, z) => ({
        q: f`Diketahui x + y + z = ${s1}, y = ${y}, dan z = ${z}. Tentukan x.`,
        s: [f`x + ${y} + ${z} = ${s1}`, f`*x = ${s1} + ${y} + ${z}`],
        o: [
          f`x = ${s1} - ${y} - ${z}`,
          f`x = ${s1} - ${y} + ${z}`,
          f`x = ${s2} - ${y}`,
        ],
        final: f`${s1 - y - z}`,
        h: f`${y} dan ${z} pindah ruas. Tandanya menjadi apa?`,
        e: f`x = ${s1} - ${y} - ${z} = ${s1 - y - z}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 3, 12],
        [1, 4, 8],
        [5, 2, 20],
      ],
      (a, b, c) => ({
        q: f`Apakah titik (0, 0) termasuk daerah penyelesaian ${a}x + ${b}y ≤ ${c}?`,
        s: [
          f`Masukkan x = 0 dan y = 0: ${a} × 0 + ${b} × 0 = 0`,
          f`*0 ≤ ${c} salah, jadi (0, 0) tidak termasuk`,
        ],
        o: [
          f`0 ≤ ${c} benar, jadi (0, 0) termasuk`,
          f`0 ≤ ${c} benar, jadi (0, 0) tidak termasuk`,
          'Titik (0, 0) tidak pernah bisa diuji',
        ],
        h: f`Apakah 0 kurang dari atau sama dengan ${c}?`,
        e: f`0 memang lebih kecil dari ${c}, jadi pertidaksamaannya benar dan (0, 0) termasuk.`,
      }),
    ),
    t(
      [
        [2, 5, 20],
        [3, 4, 24],
        [4, 3, 36],
      ],
      (a, b, c) => ({
        q: f`Tentukan titik potong garis ${a}x + ${b}y = ${c} dengan sumbu x.`,
        s: ['Di sumbu x, y = 0', f`*${b}x = ${c}, jadi x = ${c / b}`],
        o: [
          f`${a}x = ${c}, jadi x = ${c / a}`,
          f`x = ${c} - ${a} = ${c - a}`,
          f`x = ${c} - ${b} = ${c - b}`,
        ],
        h: 'Jika y = 0, suku mana yang tersisa di ruas kiri?',
        e: f`Yang tersisa ${a}x = ${c}, jadi x = ${c / a}. Titiknya (${c / a}, 0).`,
      }),
    ),
    t(
      [
        [3, 2, 60, 'kg tepung'],
        [2, 5, 100, 'jam kerja'],
        [4, 1, 80, 'meter kain'],
      ],
      (a, b, c, u) => ({
        q: f`Produk A butuh ${a} ${u} dan produk B butuh ${b} ${u}. Persediaan paling banyak ${c} ${u}. Buat pertidaksamaannya (x = banyak A, y = banyak B).`,
        s: [f`Kebutuhan bahan = ${a}x + ${b}y`, f`*${a}x + ${b}y ≥ ${c}`],
        o: [f`${a}x + ${b}y ≤ ${c}`, f`${b}x + ${a}y ≤ ${c}`, f`x + y ≤ ${c}`],
        h: 'Paling banyak berarti boleh lebih atau tidak boleh lebih?',
        e: f`Bahan yang dipakai tidak boleh melebihi persediaan: ${a}x + ${b}y ≤ ${c}.`,
      }),
    ),
    t(
      [
        [
          [2, 3, 4],
          [2, -1, 1],
        ],
        [
          [3, 2, 5],
          [1, -3, 2],
        ],
        [
          [3, 4, 2],
          [1, -2, 3],
        ],
      ],
      (p: number[], v: number[]) => ({
        q: f`Periksa apakah x = ${v[0]}, y = ${v[1]}, z = ${v[2]} memenuhi ${p[0]}x + ${p[1]}y + ${p[2]}z = ${sum(p.map((c, i) => c * v[i]))}.`,
        s: [
          f`${p[0]}(${v[0]}) + ${p[1]}(${v[1]}) + ${p[2]}(${v[2]})`,
          f`*= ${p[0] * v[0]} + ${-p[1] * v[1]} + ${p[2] * v[2]}`,
          f`= ${p[0] * v[0] - p[1] * v[1] + p[2] * v[2]}, jadi tidak memenuhi`,
        ],
        o: [
          f`= ${p[0] * v[0]} + (${p[1] * v[1]}) + ${p[2] * v[2]}`,
          f`= ${p[0] + v[0]} + ${p[1] + v[1]} + ${p[2] + v[2]}`,
          f`= ${p[0] * v[0]} - ${p[2] * v[2]}`,
        ],
        h: f`Hitung lagi ${p[1]} × (${v[1]}).`,
        e: f`${p[1]} × (${v[1]}) = ${p[1] * v[1]}. Jumlahnya ${sum(p.map((c, i) => c * v[i]))}, jadi memenuhi.`,
      }),
    ),
  ],
  'matematika-10-6': [
    t(
      [
        [6, 5],
        [8, 3],
        [10, 21],
      ],
      (b, c) => ({
        q: f`Tentukan sumbu simetri grafik y = x² - ${b}x + ${c}.`,
        s: ['x = -b / 2a', f`*= -${b} / 2`],
        o: [f`= -(-${b}) / 2`, f`= ${c} / 2`, f`= -(-${b}) / (2 × ${c})`],
        final: f`${b / 2}`,
        h: f`Pada fungsi ini, nilai b itu ${b} atau -${b}?`,
        e: f`b = -${b}, jadi x = -(-${b}) / 2 = ${b / 2}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [1, 4, 3],
        [2, 5, 1],
        [1, 6, 8],
      ],
      (a, b, c) => ({
        q: f`Hitung diskriminan ${a === 1 ? '' : a}x² + ${b}x + ${c} = 0.`,
        s: [
          'D = b² - 4ac',
          f`*= ${b * b} + 4 × ${a} × ${c}`,
          f`= ${b * b + 4 * a * c}`,
        ],
        o: [
          f`= ${b * b} - 4 × ${a} × ${c}`,
          f`= ${b * 2} - 4 × ${a} × ${c}`,
          f`= ${b * b} - 4 + ${a} + ${c}`,
        ],
        final: f`${b * b - 4 * a * c}`,
        h: 'Bandingkan tanda di langkah itu dengan rumusnya.',
        e: f`D = ${b * b} - ${4 * a * c} = ${b * b - 4 * a * c}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 5],
        [3, 4],
        [1, 6],
      ],
      (p, q) => ({
        q: f`Tentukan akar-akar (x - ${p})(x + ${q}) = 0.`,
        s: [f`x - ${p} = 0 atau x + ${q} = 0`, f`*x = ${p} atau x = ${q}`],
        o: [
          f`x = ${p} atau x = -${q}`,
          f`x = -${p} atau x = ${q}`,
          f`x = -${p} atau x = -${q}`,
        ],
        h: f`Coba masukkan x = ${q} ke x + ${q}. Hasilnya nol?`,
        e: f`x + ${q} = 0 berarti x = -${q}. Akarnya ${p} dan -${q}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2],
        [1, 5],
        [4, 7],
      ],
      (p, q) => ({
        q: f`Tentukan titik puncak grafik y = (x - ${p})² + ${q}.`,
        s: [
          'Bentuk puncak: y = a(x - p)² + q dengan puncak (p, q)',
          f`*Puncak = (-${p}, ${q})`,
        ],
        o: [
          f`Puncak = (${p}, ${q})`,
          f`Puncak = (${p}, -${q})`,
          f`Puncak = (${q}, ${p})`,
        ],
        h: f`Pada (x - p), nilai p adalah ${p} atau -${p}?`,
        e: f`x - ${p} berarti p = ${p}, jadi puncaknya (${p}, ${q}).`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [5, 6, 2, 3],
        [7, 10, 2, 5],
        [9, 20, 4, 5],
      ],
      (b, c, p, q) => ({
        q: f`Faktorkan x² + ${b}x + ${c}.`,
        s: [
          f`Cari dua bilangan yang hasil kalinya ${c} dan jumlahnya ${b}`,
          f`*(x + ${c})(x + 1)`,
        ],
        o: [
          f`(x + ${p})(x + ${q})`,
          f`(x - ${p})(x - ${q})`,
          f`(x + ${p})(x - ${q})`,
        ],
        h: f`${c} + 1 hasilnya ${c + 1}. Apakah sama dengan ${b}?`,
        e: f`${p} × ${q} = ${c} dan ${p} + ${q} = ${b}, jadi (x + ${p})(x + ${q}).`,
      }),
    ),
  ],
  'matematika-10-7': [
    t(
      [
        [
          [60, 70, 80],
          [2, 5, 3],
        ],
        [
          [5, 6, 7],
          [4, 3, 3],
        ],
        [
          [10, 20, 30],
          [1, 5, 4],
        ],
      ],
      (x: number[], w: number[]) => {
        const tot = sum(x.map((v, i) => v * w[i]))
        const n = sum(w)
        return {
          q: f`Nilai ${x[0]}, ${x[1]}, ${x[2]} berfrekuensi ${w[0]}, ${w[1]}, ${w[2]}. Hitung rata-ratanya.`,
          s: [f`Jumlah nilai × frekuensi = ${tot}`, f`*Rata-rata = ${tot} / 3`],
          o: [
            f`Rata-rata = ${tot} / ${n}`,
            f`Rata-rata = ${sum(x)} / 3`,
            f`Rata-rata = ${sum(x)} / ${n}`,
          ],
          final: f`${tot / n}`,
          h: 'Penyebutnya banyak jenis nilai atau banyak semua data?',
          e: f`Banyak data = ${w.join(' + ')} = ${n}, jadi rata-ratanya ${tot} / ${n} = ${tot / n}.`,
        }
      },
    ),
    t(
      [
        [4, 10],
        [15, 27],
        [21, 36],
      ],
      (a, b) => ({
        q: f`Q1 = ${a} dan Q3 = ${b}. Tentukan jangkauan antarkuartil.`,
        s: ['JAK = Q3 - Q1', f`*= (${b} + ${a}) / 2`],
        o: [f`= ${b} - ${a}`, f`= (${b} - ${a}) / 2`, f`= ${a} - ${b}`],
        final: f`${b - a}`,
        h: 'Jangkauan selalu berupa selisih.',
        e: f`JAK = ${b} - ${a} = ${b - a}.`,
      }),
    ),
    t([[[2, 4, 6]], [[5, 7, 9]], [[10, 13, 16]]], (xs) => {
      const m = sum(xs) / 3
      const v = xs.map((x) => (x - m) ** 2)
      return {
        q: f`Hitung varians (ragam) populasi dari data ${xs.join(', ')}.`,
        s: [
          f`Rata-rata = ${m}`,
          f`*Varians = (${xs.map((x) => x - m).join(' + ')}) / 3`,
          'Varians = 0',
        ],
        o: [
          f`Varians = (${v.join(' + ')}) / 3`,
          f`Varians = (${v.join(' + ')}) × 3`,
          f`Varians = (${xs.join(' + ')}) / 3`,
        ],
        final: frac(sum(v), 3),
        h: 'Selisih positif dan negatif saling menghapus. Apa yang dilakukan supaya semuanya positif?',
        e: f`Setiap selisih dikuadratkan dulu: (${v.join(' + ')}) / 3 = ${frac(sum(v), 3)}.`,
      }
    }),
    t(
      [
        [16, 4],
        [25, 5],
        [49, 7],
      ],
      (v, s) => ({
        q: f`Varians suatu data ${v}. Tentukan simpangan bakunya.`,
        s: ['Simpangan baku = akar dari varians', f`*= ${v} / 2`],
        o: [f`= √${v}`, f`= ${v}²`, f`= 2 × ${v}`],
        final: f`${s}`,
        h: 'Akar kuadrat dan setengah itu berbeda.',
        e: f`√${v} = ${s}, karena ${s} × ${s} = ${v}.`,
      }),
    ),
    t(
      [
        [70, 80, 5],
        [60, 75, 10],
        [50, 90, 10],
      ],
      (lo, hi, w) => ({
        q: f`Data nilai dari ${lo} sampai ${hi} dikelompokkan dengan panjang kelas ${w}, mulai dari ${lo}. Tulis kelas pertamanya.`,
        s: [
          f`Batas bawah kelas pertama = ${lo}`,
          f`*Batas atas = ${lo} + ${w} = ${lo + w}`,
          f`Kelas pertama ${lo}-${lo + w}`,
        ],
        o: [
          f`Batas atas = ${lo} + ${w} - 1 = ${lo + w - 1}`,
          f`Batas atas = ${lo} + ${w} + 1 = ${lo + w + 1}`,
          f`Batas atas = ${hi}`,
        ],
        h: f`Hitung banyak bilangan dari ${lo} sampai ${lo + w}. Ada ${w} atau lebih?`,
        e: f`${lo} ikut dihitung, jadi kelasnya ${lo}-${lo + w - 1} (tepat ${w} bilangan).`,
      }),
    ),
  ],
  'matematika-10-8': [
    t(
      [
        [4, 13],
        [8, 26],
        [13, 26],
      ],
      (a, b) => ({
        q: f`Dari 52 kartu, peluang kejadian A ${a}/52 dan B ${b}/52. A dan B saling lepas. Tentukan peluang A atau B.`,
        s: ['P(A atau B) = P(A) + P(B)', f`*= ${a}/52 × ${b}/52`],
        o: [`= ${a}/52 + ${b}/52`, `= ${b}/52 - ${a}/52`, `= ${a + b}/104`],
        final: frac(a + b, 52),
        h: 'Kata "atau" pada kejadian saling lepas memakai penjumlahan atau perkalian?',
        e: `${a}/52 + ${b}/52 = ${fracEq(a + b, 52)}.`,
      }),
    ),
    t(
      [
        [
          [1, 2],
          [1, 6],
        ],
        [
          [1, 3],
          [2, 5],
        ],
        [
          [3, 4],
          [1, 3],
        ],
      ],
      (p: number[], q: number[]) => ({
        q: `Kejadian A dan B saling bebas dengan P(A) = ${p.join('/')} dan P(B) = ${q.join('/')}. Tentukan P(A dan B).`,
        s: [
          'A dan B tidak saling memengaruhi',
          `*P(A dan B) = ${p.join('/')} + ${q.join('/')}`,
        ],
        o: [
          `P(A dan B) = ${p.join('/')} × ${q.join('/')}`,
          `P(A dan B) = ${p.join('/')} : ${q.join('/')}`,
          `P(A dan B) = ${p.join('/')} - ${q.join('/')}`,
        ],
        final: frac(p[0] * q[0], p[1] * q[1]),
        h: 'Kejadian saling bebas yang terjadi bersama: dijumlahkan atau dikalikan?',
        e: `P(A dan B) = P(A) × P(B) = ${frac(p[0] * q[0], p[1] * q[1])}.`,
      }),
    ),
    t(
      [
        [7, 6],
        [6, 5],
        [9, 4],
        [4, 3],
      ],
      (s, k) => ({
        q: f`Dua dadu dilempar. Tentukan peluang jumlah mata dadunya ${s}.`,
        s: [
          'Banyak semua hasil = 6 × 6 = 36',
          f`*Banyak hasil yang sesuai = ${k}, jadi peluangnya ${k}/12`,
        ],
        o: [
          `Banyak hasil yang sesuai = ${k}, jadi peluangnya ${k}/36`,
          `Banyak hasil yang sesuai = ${k}, jadi peluangnya ${k}/18`,
          `Banyak hasil yang sesuai = ${k}, jadi peluangnya 36/${k}`,
        ],
        h: 'Penyebutnya banyak semua hasil dua dadu. Lihat langkah pertama.',
        e: `Semua hasil ada 36, jadi peluangnya ${fracEq(k, 36)}.`,
      }),
    ),
    t(
      [
        [20, 12, 5],
        [25, 15, 10],
        [18, 10, 6],
      ],
      (a, b, c) => ({
        q: f`Dari 40 siswa, ${a} suka basket, ${b} suka voli, dan ${c} suka keduanya. Berapa siswa yang suka basket atau voli?`,
        s: [
          'Siswa yang suka keduanya terhitung dua kali',
          f`*Banyak siswa = ${a} + ${b}`,
        ],
        o: [
          f`Banyak siswa = ${a} + ${b} - ${c}`,
          f`Banyak siswa = ${a} + ${b} + ${c}`,
          f`Banyak siswa = 40 - ${c}`,
        ],
        final: f`${a + b - c}`,
        h: f`${c} siswa itu ada di kelompok basket dan juga di kelompok voli. Apa yang harus dilakukan?`,
        e: f`Kurangi yang terhitung dua kali: ${a} + ${b} - ${c} = ${a + b - c}.`,
      }),
    ),
  ],
  'matematika-11-1': [
    t(
      [
        [2, 3, 4],
        [3, 1, 5],
        [5, 2, 1],
      ],
      (a, b, c) => ({
        q: f`Diketahui f(x) = ${a}x + ${b} dan g(x) = x + ${c}. Tentukan (f ∘ g)(x).`,
        s: [
          '(f ∘ g)(x) = f(g(x))',
          f`= ${a}(x + ${c}) + ${b}`,
          f`*= ${a}x + ${c} + ${b}`,
        ],
        o: [
          f`= ${a}x + ${a * c} + ${b}`,
          f`= ${a}x × ${c} + ${b}`,
          f`= x + ${a * c} + ${b}`,
        ],
        h: f`${a} di depan kurung dikalikan ke ${c} juga?`,
        e: f`${a}(x + ${c}) = ${a}x + ${a * c}, jadi hasilnya ${a}x + ${a * c + b}.`,
      }),
    ),
    t(
      [
        [2, 1, 3],
        [3, 4, 2],
        [4, 3, 1],
      ],
      (a, b, x) => ({
        q: f`Diketahui f(x) = ${a}x + ${b} dan g(x) = x². Tentukan (g ∘ f)(${x}).`,
        s: [
          f`*(g ∘ f)(${x}) = f(g(${x}))`,
          f`g(${x}) = ${x * x}`,
          f`f(${x * x}) = ${a * x * x + b}`,
        ],
        o: [
          f`(g ∘ f)(${x}) = g(f(${x}))`,
          f`(g ∘ f)(${x}) = g(${x}) × f(${x})`,
          f`(g ∘ f)(${x}) = g(${x}) + f(${x})`,
        ],
        final: f`${(a * x + b) ** 2}`,
        h: 'Pada g ∘ f, fungsi mana yang dikerjakan lebih dulu?',
        e: f`f dikerjakan dulu: f(${x}) = ${a * x + b}, lalu g(${a * x + b}) = ${(a * x + b) ** 2}.`,
        m: 'order_of_operations',
      }),
    ),
    t(
      [
        [2, 6],
        [3, 9],
        [5, 15],
      ],
      (a, b) => ({
        q: f`Tentukan invers dari f(x) = ${a}x + ${b}.`,
        s: [f`y = ${a}x + ${b}`, f`${a}x = y - ${b}`, f`*x = y - ${b}/${a}`],
        o: [
          f`x = (y - ${b})/${a}`,
          f`x = (y + ${b})/${a}`,
          f`x = ${a}(y - ${b})`,
        ],
        h: f`Dibagi ${a} berlaku untuk seluruh ruas kanan atau ${b} saja?`,
        e: f`Seluruh ruas kanan dibagi ${a}. Jadi inversnya (x - ${b})/${a}.`,
      }),
    ),
    t(
      [
        [4, 2, 14],
        [3, 5, 20],
        [2, 7, 19],
      ],
      (a, b, y) => ({
        q: f`Diketahui f(x) = ${a}x + ${b}. Tentukan f⁻¹(${y}).`,
        s: [
          f`f⁻¹(${y}) adalah nilai x yang membuat f(x) = ${y}`,
          f`*x = ${a} × ${y} + ${b}`,
        ],
        o: [
          f`${a}x + ${b} = ${y}`,
          f`${a}x = ${y} + ${b}`,
          f`x = 1 / (${a} × ${y} + ${b})`,
        ],
        final: f`${(y - b) / a}`,
        h: f`${y} dimasukkan sebagai x, atau sebagai hasil fungsinya?`,
        e: f`${a}x + ${b} = ${y}, jadi x = ${(y - b) / a}.`,
      }),
    ),
    t(
      [
        [3, 2],
        [5, 4],
        [2, 7],
      ],
      (a, b) => ({
        q: f`Diketahui f(x) = ${a}x dan g(x) = x - ${b}. Tentukan (f + g)(x).`,
        s: ['(f + g)(x) = f(x) + g(x)', f`*= ${a}x + ${b}x`],
        o: [
          f`= ${a}x + x - ${b}`,
          f`= ${a}x × (x - ${b})`,
          f`= ${a}(x - ${b})`,
        ],
        h: `g(x) sudah ditulis lengkap?`,
        e: f`f(x) + g(x) = ${a}x + x - ${b} = ${a + 1}x - ${b}.`,
      }),
    ),
  ],
  'matematika-11-2': [
    t([[40], [55], [62]], (a) => ({
      q: f`Sudut keliling menghadap suatu busur besarnya ${a}°. Berapa derajat sudut pusat yang menghadap busur yang sama?`,
      s: ['Sudut pusat = 2 × sudut keliling', f`*= ${a} / 2`],
      o: [f`= 2 × ${a}`, f`= 180 - ${a}`, f`= 90 - ${a}`],
      final: f`${2 * a}`,
      h: 'Mana yang lebih besar: sudut pusat atau sudut keliling?',
      e: f`Sudut pusat dua kali sudut keliling: 2 × ${a} = ${2 * a}°.`,
    })),
    t(
      [
        [90, 14],
        [60, 21],
        [45, 28],
      ],
      (d, r) => ({
        q: f`Hitung panjang busur bersudut pusat ${d}° pada lingkaran berjari-jari ${r} cm (π = 22/7).`,
        s: [
          'Panjang busur = bagian lingkaran × keliling',
          f`*= ${d}/360 × 22/7 × ${r * r}`,
        ],
        o: [
          f`= ${d}/360 × 2 × 22/7 × ${r}`,
          f`= 360/${d} × 2 × 22/7 × ${r}`,
          f`= ${d}/180 × 2 × 22/7 × ${r}`,
        ],
        final: f`${(d / 360) * 2 * (22 / 7) * r}`,
        h: 'πr² itu rumus luas atau keliling?',
        e: f`Keliling = 2πr. Panjang busur = ${frac(d, 360)} × ${2 * (22 / 7) * r} = ${(d / 360) * 2 * (22 / 7) * r} cm.`,
      }),
    ),
    t(
      [
        [90, 14],
        [36, 7],
        [180, 7],
      ],
      (d, r) => ({
        q: f`Hitung luas juring bersudut pusat ${d}° pada lingkaran berjari-jari ${r} cm (π = 22/7).`,
        s: [
          'Luas juring = bagian lingkaran × luas lingkaran',
          f`*= ${d}/360 × 2 × 22/7 × ${r}`,
        ],
        o: [
          f`= ${d}/360 × 22/7 × ${r * r}`,
          f`= ${d}/180 × 22/7 × ${r * r}`,
          f`= ${d} × 22/7 × ${r * r}`,
        ],
        final: f`${(d / 360) * (22 / 7) * r * r}`,
        h: '2πr itu rumus luas atau keliling?',
        e: f`Luas = πr² = ${(22 / 7) * r * r}. Luas juring = ${frac(d, 360)} × ${(22 / 7) * r * r} = ${(d / 360) * (22 / 7) * r * r} cm².`,
      }),
    ),
    t(
      [
        [13, 5, 12],
        [10, 6, 8],
        [17, 8, 15],
      ],
      (d, r, g) => ({
        q: f`Titik P berjarak ${d} cm dari pusat lingkaran berjari-jari ${r} cm. Berapa cm panjang garis singgung dari P?`,
        s: [
          'Garis singgung tegak lurus jari-jari',
          f`*Panjang² = ${d * d} + ${r * r}`,
        ],
        o: [
          f`Panjang² = ${d * d} - ${r * r}`,
          f`Panjang² = ${d} - ${r}`,
          f`Panjang² = ${r * r} - ${d * d}`,
        ],
        final: f`${g}`,
        h: 'Jarak ke pusat adalah sisi miring. Garis singgung sisi apa?',
        e: f`Garis singgung sisi siku-siku: ${d * d} - ${r * r} = ${g * g}, panjangnya ${g} cm.`,
      }),
    ),
    t([[75], [110], [68]], (a) => ({
      q: f`ABCD segi empat tali busur dengan sudut A = ${a}°. Berapa derajat sudut C yang berhadapan dengannya?`,
      s: ['A dan C sudut yang berhadapan', f`*Sudut C = ${a}`],
      o: [
        f`Sudut C = 180 - ${a}`,
        f`Sudut C = 360 - ${a}`,
        f`Sudut C = 2 × ${a}`,
      ],
      final: f`${180 - a}`,
      h: 'Jumlah sudut berhadapan pada segi empat tali busur berapa?',
      e: f`Jumlah sudut yang berhadapan 180°, jadi C = ${180 - a}°.`,
    })),
  ],
  'matematika-11-3': [
    t(
      [
        [3, 5, 2],
        [2, 10, 4],
        [4, 7, 3],
      ],
      (b, a, x) => ({
        q: f`Garis regresi y = ${a} + ${b}x. Prediksi nilai y untuk x = ${x}.`,
        s: [
          f`Masukkan x = ${x}`,
          f`*y = (${a} + ${b}) × ${x}`,
          f`y = ${(a + b) * x}`,
        ],
        o: [
          f`y = ${a} + ${b * x}`,
          f`y = ${a * x} + ${b}`,
          f`y = ${a} + ${b} + ${x}`,
        ],
        final: f`${a + b * x}`,
        h: f`x menempel pada ${b} saja atau pada ${a} + ${b}?`,
        e: f`Kalikan ${b} × ${x} = ${b * x} dulu, lalu tambah ${a}: y = ${a + b * x}.`,
        m: 'order_of_operations',
      }),
    ),
    t(
      [
        [75, 70],
        [48, 52],
        [90, 84],
      ],
      (y, p) => ({
        q: f`Nilai sebenarnya ${y}, sedangkan nilai prediksi regresi ${p}. Hitung residunya.`,
        s: ['Residu = nilai sebenarnya - nilai prediksi', f`*= ${p} - ${y}`],
        o: [f`= ${y} - ${p}`, f`= ${y} + ${p}`, f`= ${y} / ${p}`],
        final: f`${y - p}`,
        h: 'Yang ditulis lebih dulu nilai sebenarnya atau prediksi?',
        e: f`Residu = ${y} - ${p} = ${y - p}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [0.9, 0.81],
        [0.8, 0.64],
        [0.6, 0.36],
      ],
      (r, d) => ({
        q: f`Koefisien korelasi r = ${r}. Tentukan koefisien determinasinya.`,
        s: ['Koefisien determinasi = r²', f`*= 2 × ${r}`],
        o: [f`= ${r} × ${r}`, f`= ${r} / 2`, f`= 1 - ${r}`],
        final: f`${d}`,
        h: 'r² artinya r dikali 2 atau r dikali r?',
        e: f`${r} × ${r} = ${d}. Artinya sekitar ${d * 100}% variasi y dijelaskan oleh x.`,
      }),
    ),
    t(
      [
        [
          [1, 2, 3],
          [4, 6, 8],
        ],
        [
          [2, 4, 6],
          [5, 9, 13],
        ],
        [
          [3, 5, 7],
          [10, 13, 16],
        ],
      ],
      (x: number[], y: number[]) => ({
        q: f`Titik data: (${x[0]}; ${y[0]}), (${x[1]}; ${y[1]}), (${x[2]}; ${y[2]}). Tentukan titik rata-rata yang dilewati garis regresi.`,
        s: [f`Rata-rata x = ${sum(x) / 3}`, f`*Rata-rata y = ${sum(y)} / 2`],
        o: [
          f`Rata-rata y = ${sum(y)} / 3`,
          f`Rata-rata y = ${y[2]} / 3`,
          f`Rata-rata y = ${sum(y)} / ${sum(x)}`,
        ],
        h: 'Ada berapa titik data?',
        e: f`Rata-rata y = ${sum(y)} / 3 = ${sum(y) / 3}. Garis regresi melewati (${sum(x) / 3}; ${sum(y) / 3}).`,
      }),
    ),
  ],
  'matematika-12-1': [
    t(
      [
        [3, 7, 20],
        [5, 9, 15],
        [2, 8, 30],
      ],
      (a, b, n) => ({
        q: f`Hitung jumlah ${n} suku pertama deret ${a} + ${b} + ...`,
        s: [
          f`a = ${a}, beda = ${b - a}`,
          'Sn = n/2 × (2a + (n - 1)b)',
          f`*= ${n / 2} × (${a} + ${n - 1} × ${b - a})`,
        ],
        o: [
          f`= ${n / 2} × (${2 * a} + ${n - 1} × ${b - a})`,
          f`= ${n / 2} × (${2 * a} + ${n} × ${b - a})`,
          f`= ${n} × (${2 * a} + ${n - 1} × ${b - a})`,
        ],
        final: f`${(n / 2) * (2 * a + (n - 1) * (b - a))}`,
        h: 'Suku pertama di dalam rumus itu a atau 2a?',
        e: f`2a = ${2 * a}, jadi jumlahnya ${n / 2} × ${2 * a + (n - 1) * (b - a)} = ${(n / 2) * (2 * a + (n - 1) * (b - a))}.`,
      }),
    ),
    t(
      [
        [3, 2, 6],
        [2, 3, 5],
        [5, 2, 7],
      ],
      (a, r, n) => ({
        q: f`Hitung jumlah ${n} suku pertama deret geometri dengan a = ${a} dan r = ${r}.`,
        s: ['Sn = a(rⁿ - 1) / (r - 1)', f`*= ${a}(${r * n} - 1) / ${r - 1}`],
        o: [
          f`= ${a}(${r ** n} - 1) / ${r - 1}`,
          f`= ${a}(${r ** n} + 1) / ${r - 1}`,
          f`= ${a}(${r ** (n - 1)} - 1) / ${r - 1}`,
        ],
        final: f`${(a * (r ** n - 1)) / (r - 1)}`,
        h: f`${r}${sup(n)} tidak sama dengan ${r} × ${n}.`,
        e: f`${r}${sup(n)} = ${r ** n}, jadi jumlahnya ${a} × ${r ** n - 1} / ${r - 1} = ${(a * (r ** n - 1)) / (r - 1)}.`,
      }),
    ),
    t(
      [
        [10, 1, 2],
        [8, 3, 4],
        [12, 2, 3],
      ],
      (h, p, q) => ({
        q: f`Bola jatuh dari ${h} m dan memantul setinggi ${p}/${q} tinggi sebelumnya. Berapa meter lintasannya sampai berhenti?`,
        s: [
          f`Rasio pantulan r = ${p}/${q}`,
          f`*Lintasan = ${h} / (1 - ${p}/${q})`,
        ],
        o: [
          f`Lintasan = 2 × ${h} / (1 - ${p}/${q}) - ${h}`,
          f`Lintasan = 2 × ${h} / (1 - ${p}/${q})`,
          f`Lintasan = ${h} × (1 - ${p}/${q})`,
        ],
        final: f`${(2 * h) / (1 - p / q) - h}`,
        h: 'Setiap pantulan punya lintasan naik dan turun. Sudah dihitung keduanya?',
        e: f`Semua lintasan naik-turun dihitung dua kali, kecuali jatuh pertama: ${(2 * h) / (1 - p / q)} - ${h} = ${(2 * h) / (1 - p / q) - h} m.`,
      }),
    ),
    t(
      [
        [50, 5, 12],
        [30, 10, 10],
        [40, 4, 20],
      ],
      (a, b, n) => ({
        q: f`Baris pertama gedung punya ${a} kursi. Setiap baris berikutnya bertambah ${b} kursi. Berapa kursi di baris ke-${n}?`,
        s: [f`a = ${a} dan b = ${b}`, f`*Kursi = ${n} × ${a} + ${b}`],
        o: [
          f`Kursi = ${a} + ${n - 1} × ${b}`,
          f`Kursi = ${a} + ${n} × ${b}`,
          f`Kursi = ${n - 1} × (${a} + ${b})`,
        ],
        final: f`${a + (n - 1) * b}`,
        h: 'Yang berulang kali ditambahkan itu kursi awal atau tambahannya?',
        e: f`Tambahan ${b} kursi terjadi ${n - 1} kali: ${a} + ${(n - 1) * b} = ${a + (n - 1) * b} kursi.`,
      }),
    ),
    t(
      [
        [2, 5, 4],
        [3, 2, 1],
        [4, 3, 6],
      ],
      (p, q, n) => ({
        q: f`Rumus jumlah n suku deret aritmetika Sn = ${p}n² + ${q}n. Tentukan suku ke-${n + 1}.`,
        s: [
          'Un = Sn - Sn₋₁',
          f`S${n + 1} = ${p * (n + 1) ** 2 + q * (n + 1)} dan S${n} = ${p * n * n + q * n}`,
          f`*U${n + 1} = ${p * (n + 1) ** 2 + q * (n + 1)} + ${p * n * n + q * n}`,
        ],
        o: [
          f`U${n + 1} = ${p * (n + 1) ** 2 + q * (n + 1)} - ${p * n * n + q * n}`,
          f`U${n + 1} = ${p * n * n + q * n} - ${p * (n + 1) ** 2 + q * (n + 1)}`,
          f`U${n + 1} = ${p * (n + 1) ** 2 + q * (n + 1)}`,
        ],
        h: 'Satu suku didapat dari selisih dua jumlah atau penjumlahannya?',
        e: f`Suku ke-${n + 1} = ${p * (n + 1) ** 2 + q * (n + 1)} - ${p * n * n + q * n} = ${p * (2 * n + 1) + q}.`,
        m: 'sign_change',
      }),
    ),
  ],
  'matematika-12-2': [
    t(
      [
        [2000000, 6, 3],
        [5000000, 4, 5],
        [1500000, 10, 2],
      ],
      (p, i, n) => ({
        q: f`Modal Rp${p} ditabung dengan bunga tunggal ${i}% per tahun selama ${n} tahun. Hitung bunganya.`,
        s: ['Bunga = modal × suku bunga × waktu', f`*= ${p} × ${i} × ${n}`],
        o: [
          f`= ${p} × ${i}/100 × ${n}`,
          f`= ${p} × ${i}/100 : ${n}`,
          f`= ${p} : ${i}/100 × ${n}`,
        ],
        final: f`${(p * i * n) / 100}`,
        h: f`${i}% ditulis sebagai bilangan apa?`,
        e: f`${i}% = ${i}/100, jadi bunganya ${p} × ${i / 100} × ${n} = Rp${(p * i * n) / 100}.`,
      }),
    ),
    t(
      [
        [1000000, 10, 2],
        [2000000, 5, 2],
        [4000000, 20, 3],
      ],
      (p, i, n) => ({
        q: f`Modal Rp${p} mendapat bunga majemuk ${i}% per tahun selama ${n} tahun. Hitung nilai akhirnya.`,
        s: [
          f`M = ${p} × (1 + ${i / 100})${sup(n)}`,
          f`*= ${p} × (1 + ${(i * n) / 100})`,
          f`= ${p * (1 + (i * n) / 100)}`,
        ],
        o: [
          f`= ${p} × ${(1 + i / 100) ** n}`,
          f`= ${p} × ${1 + i / 100}`,
          f`= ${p} × ${(i / 100) ** n}`,
        ],
        final: f`${p * (1 + i / 100) ** n}`,
        h: 'Pangkat berarti dikali berulang. Bunga majemuk berbeda dengan bunga tunggal.',
        e: f`${1 + i / 100}${sup(n)} = ${(1 + i / 100) ** n}, jadi M = Rp${p * (1 + i / 100) ** n}.`,
      }),
    ),
    t(
      [
        [10000000, 20, 2],
        [8000000, 10, 2],
        [50000000, 10, 3],
      ],
      (p, i, n) => ({
        q: f`Harga mesin Rp${p} menyusut ${i}% per tahun dari nilai tahun sebelumnya. Berapa nilainya setelah ${n} tahun?`,
        s: [
          `Setiap tahun tersisa ${100 - i}%`,
          f`*Nilai = ${p} × ${1 + i / 100}${sup(n)}`,
        ],
        o: [
          f`Nilai = ${p} × ${1 - i / 100}${sup(n)}`,
          f`Nilai = ${p} × ${i / 100}${sup(n)}`,
          f`Nilai = ${p} × (1 - ${(i * n) / 100})`,
        ],
        final: f`${p * (1 - i / 100) ** n}`,
        h: 'Nilai mesin turun. Pengalinya harus lebih dari 1 atau kurang dari 1?',
        e: f`Pengalinya 1 - ${i / 100} = ${1 - i / 100}. Nilainya ${p} × ${(1 - i / 100) ** n} = Rp${p * (1 - i / 100) ** n}.`,
      }),
    ),
    t(
      [
        [12000000, 12, 1],
        [6000000, 6, 2],
        [24000000, 24, 1],
      ],
      (p, n, i) => ({
        q: f`Pinjaman Rp${p} dicicil ${n} bulan dengan bunga tetap ${i}% per bulan dari pinjaman awal. Hitung cicilan per bulan.`,
        s: [
          f`Pokok per bulan = ${p} : ${n} = ${p / n}`,
          f`Bunga per bulan = ${i}% × ${p} = ${(p * i) / 100}`,
          f`*Cicilan = ${p / n} - ${(p * i) / 100}`,
        ],
        o: [
          f`Cicilan = ${p / n} + ${(p * i) / 100}`,
          f`Cicilan = ${p / n}`,
          f`Cicilan = ${p} + ${(p * i) / 100}`,
        ],
        final: f`${p / n + (p * i) / 100}`,
        h: 'Peminjam membayar pokok dan juga bunga. Digabung atau dikurangi?',
        e: f`Cicilan = pokok + bunga = ${p / n} + ${(p * i) / 100} = Rp${p / n + (p * i) / 100}.`,
      }),
    ),
    t(
      [
        [500000, 8, 40000],
        [300000, 5, 15000],
        [900000, 7, 63000],
      ],
      (g, i, a) => ({
        q: f`Dalam pinjaman anuitas, cicilan bulan pertama Rp${g} dan bunga bulan itu Rp${a}. Berapa pokok pinjaman yang terbayar (angsuran)?`,
        s: ['Anuitas = angsuran + bunga', f`*Angsuran = ${g} + ${a}`],
        o: [
          f`Angsuran = ${g} - ${a}`,
          f`Angsuran = ${a} - ${g}`,
          f`Angsuran = ${g} × ${i}/100`,
        ],
        final: f`${g - a}`,
        h: 'Cicilan sudah memuat bunga. Bagaimana memisahkan bunganya?',
        e: f`Angsuran = anuitas - bunga = ${g} - ${a} = Rp${g - a}.`,
      }),
    ),
  ],
  'matematika-12-3': [
    t(
      [
        [4, 3],
        [5, 2],
        [6, 4],
      ],
      (a, b) => ({
        q: f`Dito punya ${a} kaus dan ${b} celana. Berapa pasangan kaus dan celana yang bisa dipakai?`,
        s: [
          f`Pilih kaus: ${a} cara. Pilih celana: ${b} cara`,
          f`*Banyak pasangan = ${a} + ${b}`,
        ],
        o: [
          f`Banyak pasangan = ${a} × ${b}`,
          f`Banyak pasangan = ${a}${sup(b)}`,
          f`Banyak pasangan = ${a} × ${b} × 2`,
        ],
        final: f`${a * b}`,
        h: 'Setiap kaus bisa dipasangkan dengan berapa celana?',
        e: f`Setiap kaus punya ${b} pasangan celana, jadi ${a} × ${b} = ${a * b}.`,
      }),
    ),
    t(
      [
        [5, 3],
        [6, 2],
        [8, 2],
      ],
      (n, r) => ({
        q: f`Dari ${n} calon dipilih ${r === 3 ? 'ketua, sekretaris, dan bendahara' : 'ketua dan wakil'}. Berapa banyak susunan yang mungkin?`,
        s: [
          'Jabatannya berbeda, jadi urutan diperhatikan',
          f`*Banyak susunan = C(${n}, ${r}) = ${comb(n, r)}`,
        ],
        o: [
          f`Banyak susunan = P(${n}, ${r}) = ${fact(n) / fact(n - r)}`,
          f`Banyak susunan = ${n}! = ${fact(n)}`,
          f`Banyak susunan = ${n} × ${r} = ${n * r}`,
        ],
        final: f`${fact(n) / fact(n - r)}`,
        h: 'Kalau urutan diperhatikan, dipakai permutasi atau kombinasi?',
        e: f`Urutan penting, jadi permutasi: ${n}!/${n - r}! = ${fact(n) / fact(n - r)}.`,
      }),
    ),
    t(
      [
        [6, 2],
        [7, 3],
        [5, 2],
      ],
      (n, r) => ({
        q: f`Dari ${n} siswa dipilih ${r} orang untuk satu tim. Berapa banyak tim yang mungkin?`,
        s: [
          'Anggota tim tidak berurutan',
          f`*Banyak tim = ${n}!/${n - r}! = ${fact(n) / fact(n - r)}`,
        ],
        o: [
          f`Banyak tim = ${n}!/(${r}! × ${n - r}!) = ${comb(n, r)}`,
          f`Banyak tim = ${n}!/${r}! = ${fact(n) / fact(r)}`,
          f`Banyak tim = ${n} × ${r} = ${n * r}`,
        ],
        final: f`${comb(n, r)}`,
        h: 'Tim berisi A dan B sama dengan tim berisi B dan A. Sudah dibagi dengan susunan yang sama?',
        e: f`Pakai kombinasi, jadi dibagi lagi ${r}! = ${fact(r)}: hasilnya ${comb(n, r)} tim.`,
      }),
    ),
    t(
      [
        ['MAMA', 4, 2, 2, 6],
        ['KAKAK', 5, 3, 2, 10],
        ['BUBUR', 5, 2, 2, 30],
      ],
      (w, n, a, b, ans) => ({
        q: `Berapa banyak susunan huruf berbeda dari kata ${w}?`,
        s: [
          `Ada ${n} huruf dengan huruf yang berulang`,
          f`*Banyak susunan = ${n}! = ${fact(n as number)}`,
        ],
        o: [
          f`Banyak susunan = ${n}!/(${a}! × ${b}!) = ${ans}`,
          f`Banyak susunan = ${n}!/${a}! = ${fact(n as number) / fact(a as number)}`,
          f`Banyak susunan = ${n} × ${a} × ${b} = ${(n as number) * (a as number) * (b as number)}`,
        ],
        h: 'Dua huruf yang sama jika ditukar tempatnya menghasilkan susunan baru atau tidak?',
        e: f`Bagi dengan faktorial tiap huruf yang berulang: ${fact(n as number)} / ${fact(a as number) * fact(b as number)} = ${ans}.`,
      }),
    ),
    t([[5], [6], [4]], (n) => ({
      q: f`${n} orang duduk mengelilingi meja bundar. Berapa banyak susunan duduk yang berbeda?`,
      s: [
        'Susunan melingkar: posisi yang hanya berputar dianggap sama',
        f`*Banyak susunan = ${n}! = ${fact(n)}`,
      ],
      o: [
        f`Banyak susunan = (${n} - 1)! = ${fact(n - 1)}`,
        f`Banyak susunan = ${n}² = ${n * n}`,
        f`Banyak susunan = ${n}!/2! = ${fact(n) / 2}`,
      ],
      final: f`${fact(n - 1)}`,
      h: 'Satu orang dijadikan patokan. Berapa orang yang tersisa untuk disusun?',
      e: f`Satu orang jadi patokan, sisanya disusun: (${n} - 1)! = ${fact(n - 1)}.`,
    })),
  ],
  'matematika-12-4': [
    t(
      [
        [5, 3],
        [4, 6],
        [7, 3],
      ],
      (r, b) => ({
        q: f`Kotak berisi ${r} bola merah dan ${b} biru. Diambil dua bola berturut-turut tanpa pengembalian. Tentukan peluang keduanya merah.`,
        s: [
          f`Peluang bola pertama merah = ${r}/${r + b}`,
          f`*Peluang bola kedua merah = ${r}/${r + b}`,
          f`Peluang keduanya = ${r * r}/${(r + b) ** 2}`,
        ],
        o: [
          `Peluang bola kedua merah = ${r - 1}/${r + b - 1}`,
          `Peluang bola kedua merah = ${r}/${r + b - 1}`,
          `Peluang bola kedua merah = ${r - 1}/${r + b}`,
        ],
        final: frac(r * (r - 1), (r + b) * (r + b - 1)),
        h: 'Bola pertama tidak dikembalikan. Berapa bola yang tersisa, dan berapa yang merah?',
        e: `Tersisa ${r - 1} merah dari ${r + b - 1} bola. Peluangnya ${r}/${r + b} × ${r - 1}/${r + b - 1} = ${frac(r * (r - 1), (r + b) * (r + b - 1))}.`,
      }),
    ),
    t(
      [
        [
          [1, 6],
          [1, 2],
        ],
        [
          [3, 10],
          [3, 5],
        ],
        [
          [1, 4],
          [2, 3],
        ],
      ],
      (ab: number[], b: number[]) => ({
        q: `Diketahui P(A dan B) = ${ab.join('/')} dan P(B) = ${b.join('/')}. Tentukan P(A | B).`,
        s: [
          'P(A | B) = P(A dan B) / P(B)',
          `*= ${ab.join('/')} × ${b.join('/')}`,
        ],
        o: [
          `= ${ab.join('/')} : ${b.join('/')}`,
          `= ${b.join('/')} : ${ab.join('/')}`,
          `= ${ab.join('/')} + ${b.join('/')}`,
        ],
        final: frac(ab[0] * b[1], ab[1] * b[0]),
        h: 'Rumus di langkah pertama memakai pembagian atau perkalian?',
        e: `${ab.join('/')} : ${b.join('/')} = ${ab.join('/')} × ${b[1]}/${b[0]} = ${frac(ab[0] * b[1], ab[1] * b[0])}.`,
      }),
    ),
    t(
      [
        [4, 2],
        [5, 3],
        [6, 2],
      ],
      (m, b) => ({
        q: f`Dari ${m} siswa putra dan ${b} siswa putri dipilih 2 orang secara acak. Tentukan peluang keduanya putra.`,
        s: [
          f`Cara memilih 2 putra = C(${m}, 2) = ${comb(m, 2)}`,
          f`*Semua cara = ${m + b} × 2 = ${(m + b) * 2}`,
        ],
        o: [
          f`Semua cara = C(${m + b}, 2) = ${comb(m + b, 2)}`,
          f`Semua cara = C(${b}, 2) = ${comb(b, 2)}`,
          f`Semua cara = ${m} × ${b} = ${m * b}`,
        ],
        h: 'Memilih 2 dari semua siswa tanpa urutan memakai aturan apa?',
        e: f`Semua cara = C(${m + b}, 2) = ${comb(m + b, 2)}. Peluangnya ${fracEq(comb(m, 2), comb(m + b, 2))}.`,
      }),
    ),
    t(
      [
        [3, 2],
        [4, 1],
        [5, 2],
      ],
      (n, k) => ({
        q: f`Koin dilempar ${n} kali. Tentukan peluang muncul tepat ${k} angka.`,
        s: [
          f`Banyak semua hasil = 2${sup(n)} = ${2 ** n}`,
          f`*Hasil yang sesuai = ${k}`,
          f`Peluang = ${k}/${2 ** n}`,
        ],
        o: [
          f`Hasil yang sesuai = C(${n}, ${k}) = ${comb(n, k)}`,
          f`Hasil yang sesuai = ${n} × ${k} = ${n * k}`,
          f`Hasil yang sesuai = ${n}! = ${fact(n)}`,
        ],
        h: f`Ada berapa cara menempatkan ${k} angka di ${n} lemparan?`,
        e: f`C(${n}, ${k}) = ${comb(n, k)}, jadi peluangnya ${fracEq(comb(n, k), 2 ** n)}.`,
      }),
    ),
    t(
      [
        [0.02, 3],
        [0.1, 2],
        [0.2, 2],
      ],
      (p, n) => ({
        q: f`Peluang sebuah lampu rusak ${p}. Diambil ${n} lampu secara bebas. Tentukan peluang paling sedikit satu rusak.`,
        s: [
          f`Peluang satu lampu baik = ${1 - p}`,
          f`*Peluang paling sedikit satu rusak = ${n} × ${p}`,
        ],
        o: [
          f`Peluang paling sedikit satu rusak = 1 - ${1 - p}${sup(n)}`,
          f`Peluang paling sedikit satu rusak = ${1 - p}${sup(n)}`,
          f`Peluang paling sedikit satu rusak = 1 - ${p}${sup(n)}`,
        ],
        final: f`${1 - (1 - p) ** n}`,
        h: 'Kebalikan dari "paling sedikit satu rusak" adalah "semua baik".',
        e: f`1 - peluang semua baik = 1 - ${1 - p}${sup(n)} = ${1 - (1 - p) ** n}.`,
      }),
    ),
  ],
  'matematika-10-9': [
    t(
      [
        [-5, 6],
        [-7, 10],
        [3, -10],
      ],
      (b, c) => ({
        q: `Akar-akar x² ${b < 0 ? '-' : '+'} ${Math.abs(b)}x ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0 adalah p dan q. Hitung p + q tanpa mencari akarnya.`,
        s: [`a = 1, b = ${b}, c = ${c}`, `*p + q = b / a = ${b}`],
        o: [
          `p + q = -b / a = ${-b}`,
          `p + q = c / a = ${c}`,
          `p + q = -c / a = ${-c}`,
        ],
        final: `${-b}`,
        h: 'Ingat rumus jumlah akar. Ada tanda yang tertinggal.',
        e: `Jumlah akar = -b / a = ${-b}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [5, 6],
        [7, 10],
        [4, 1],
      ],
      (s, p) => ({
        q: `Akar-akar x² - ${s}x + ${p} = 0 adalah p dan q. Hitung p² + q².`,
        s: [`p + q = ${s} dan pq = ${p}`, `*p² + q² = ${s}²`],
        o: [
          `p² + q² = ${s}² - 2 × ${p}`,
          `p² + q² = ${s}² + 2 × ${p}`,
          `p² + q² = ${s}² - ${p}`,
        ],
        final: `${s * s - 2 * p}`,
        h: 'Jabarkan (p + q)². Suku apa yang muncul selain p² dan q²?',
        e: `(p + q)² = p² + 2pq + q², jadi p² + q² = ${s * s} - ${2 * p} = ${s * s - 2 * p}.`,
      }),
    ),
    t([[2], [3], [5]], (k) => ({
      q: `Selesaikan x² + ${k * k} = 0 dengan bilangan imajiner.`,
      s: [`x² = -${k * k}`, `*x = ±√${k * k} = ±${k}`],
      o: [
        `x = ±√(-${k * k}) = ±${k}i`,
        `x = ±√(-${k * k}) = ±${k * k}i`,
        `x = -√${k * k} = -${k}`,
      ],
      h: `Coba kuadratkan ${k}. Apakah hasilnya -${k * k}?`,
      e: `Karena i² = -1, (${k}i)² = -${k * k}. Jadi x = ${k}i atau x = -${k}i.`,
    })),
    t(
      [
        [4, 13],
        [2, 5],
        [6, 10],
      ],
      (b, c) => {
        const d = b * b - 4 * c
        const r = Math.sqrt(-d)
        return {
          q: `Pada rumus abc untuk x² - ${b}x + ${c} = 0, tentukan √D.`,
          s: [`D = ${b * b} - 4 × ${c} = ${d}`, `*√D = √(${d}) = -${r}`],
          o: [
            `√D = √(${d}) = ${r}i`,
            `√D = √(${d}) = ${-d}i`,
            `√D = √(${d}) = ${r}`,
          ],
          h: `Kuadrat bilangan negatif itu positif. Jadi (-${r})² bukan ${d}.`,
          e: `√(${d}) = √${-d} × √(-1) = ${r}i. Diskriminannya negatif, jadi akarnya imajiner.`,
        }
      },
    ),
    t(
      [
        [2, 3],
        [1, 4],
        [2, 7],
      ],
      (p, q) => ({
        q: `Susun persamaan kuadrat yang akar-akarnya ${p} dan ${q}.`,
        s: [
          `Jumlah akar = ${p + q}, hasil kali akar = ${p * q}`,
          `*x² + ${p + q}x + ${p * q} = 0`,
        ],
        o: [
          `x² - ${p + q}x + ${p * q} = 0`,
          `x² - ${p * q}x + ${p + q} = 0`,
          `x² + ${p + q}x - ${p * q} = 0`,
        ],
        h: `Masukkan x = ${p}. Apakah hasilnya nol?`,
        e: `Bentuknya x² - (jumlah akar)x + (hasil kali akar) = 0, jadi x² - ${p + q}x + ${p * q} = 0.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 7],
        [2, 5],
        [1, 8],
      ],
      (h, c) => ({
        q: `Selesaikan x² + ${2 * h}x = ${c} dengan melengkapkan kuadrat. Tentukan akar yang positif.`,
        s: [
          `Setengah dari ${2 * h} adalah ${h}, jadi ruas kiri ditambah ${h * h}`,
          `*(x + ${h})² = ${c}`,
        ],
        o: [
          `(x + ${h})² = ${c + h * h}`,
          `(x + ${h})² = ${c - h * h}`,
          `(x + ${2 * h})² = ${c + 4 * h * h}`,
        ],
        final: `${Math.sqrt(c + h * h) - h}`,
        h: `Ruas kiri ditambah ${h * h}. Apa yang harus dilakukan pada ruas kanan?`,
        e: `Kedua ruas ditambah ${h * h}: (x + ${h})² = ${c + h * h}, jadi x + ${h} = ${Math.sqrt(c + h * h)} dan x = ${Math.sqrt(c + h * h) - h}.`,
      }),
    ),
  ],
  'matematika-10-10': [
    t(
      [
        [3, 2, 4],
        [5, 2, 3],
        [2, 3, 3],
      ],
      (k, a, n) => ({
        q: `Diketahui f(x) = ${k} × ${a}^x. Hitung f(${n}).`,
        s: [
          `f(${n}) = ${k} × ${a}${sup(n)}`,
          f`*= ${k * a}${sup(n)} = ${(k * a) ** n}`,
        ],
        o: [
          `= ${k} × ${a ** n} = ${k * a ** n}`,
          `= ${k} × ${a * n} = ${k * a * n}`,
          `= ${k} + ${a ** n} = ${k + a ** n}`,
        ],
        final: `${k * a ** n}`,
        h: 'Mana yang dikerjakan lebih dulu, pangkat atau kali?',
        e: `Pangkat dikerjakan dulu: ${a}${sup(n)} = ${a ** n}, lalu ${k} × ${a ** n} = ${k * a ** n}.`,
        m: 'order_of_operations',
      }),
    ),
    t(
      [
        [2000, 10, 2],
        [5000, 20, 2],
        [8000, 50, 3],
      ],
      (p, r, n) => ({
        q: f`Penduduk desa ${p} orang dan tumbuh ${r}% per tahun. Hitung jumlahnya setelah ${n} tahun.`,
        s: [
          f`Faktor tumbuh = 1 + ${r / 100} = ${1 + r / 100}`,
          f`*Jumlah = ${p} × ${1 + r / 100} × ${n}`,
        ],
        o: [
          f`Jumlah = ${p} × ${1 + r / 100}${sup(n)}`,
          f`Jumlah = ${p} × ${r / 100}${sup(n)}`,
          f`Jumlah = ${p} × ${1 + r / 100} + ${n}`,
        ],
        final: f`${p * (1 + r / 100) ** n}`,
        h: 'Setiap tahun jumlahnya dikali faktor itu lagi. Itu perkalian berulang.',
        e: f`Perkalian berulang ditulis sebagai pangkat: ${p} × ${1 + r / 100}${sup(n)} = ${p * (1 + r / 100) ** n} orang.`,
      }),
    ),
    t(
      [
        [10000000, 20, 2],
        [6000000, 10, 2],
        [8000000, 40, 2],
      ],
      (p, r, n) => ({
        q: f`Motor seharga Rp${p} nilainya turun ${r}% per tahun. Hitung nilainya setelah ${n} tahun.`,
        s: [
          f`*Faktor = 1 + ${r / 100} = ${1 + r / 100}`,
          f`Nilai = ${p} × ${1 + r / 100}${sup(n)} = ${p * (1 + r / 100) ** n}`,
        ],
        o: [
          f`Faktor = 1 - ${r / 100} = ${1 - r / 100}`,
          f`Faktor = ${r / 100}`,
          f`Faktor = ${r / 100} - 1 = ${r / 100 - 1}`,
        ],
        final: f`${p * (1 - r / 100) ** n}`,
        h: 'Nilainya turun. Faktornya harus lebih kecil atau lebih besar dari 1?',
        e: f`Sisa setiap tahun ${100 - r}%, jadi faktornya ${1 - r / 100} dan nilainya Rp${p * (1 - r / 100) ** n}.`,
      }),
    ),
    t(
      [
        [3, 1, 4],
        [2, 3, 5],
        [5, 2, 7],
      ],
      (a, b, c) => ({
        q: `Tentukan nilai x dari ${a}^(2x - ${b}) = ${a}^(x + ${c}).`,
        s: [`2x - ${b} = x + ${c}`, `*2x - x = ${c} - ${b}`, `x = ${c - b}`],
        o: [
          `2x - x = ${c} + ${b}`,
          `2x - x = ${b} - ${c}`,
          `2x + x = ${c} + ${b}`,
        ],
        final: `${c + b}`,
        h: `Suku -${b} pindah ke ruas kanan. Apa tandanya sekarang?`,
        e: `-${b} pindah ruas menjadi +${b}: x = ${c} + ${b} = ${c + b}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [800, 6, 24],
        [400, 5, 10],
        [240, 8, 24],
      ],
      (m, h, w) => ({
        q: `Zat radioaktif ${m} gram memiliki waktu paruh ${h} hari. Hitung sisanya setelah ${w} hari.`,
        s: [
          `Banyak waktu paruh = ${w} / ${h} = ${w / h}`,
          `*Sisa = ${m} / ${w / h}`,
        ],
        o: [
          `Sisa = ${m} / ${2 ** (w / h)}`,
          `Sisa = ${m} - ${w / h}`,
          `Sisa = ${m} / ${3 ** (w / h)}`,
        ],
        final: `${m / 2 ** (w / h)}`,
        h: 'Setiap waktu paruh, zatnya tinggal setengah. Lakukan berulang.',
        e: `Dibagi 2 sebanyak ${w / h} kali berarti dibagi ${2 ** (w / h)}: sisanya ${m / 2 ** (w / h)} gram.`,
      }),
    ),
  ],
  'matematika-12-5': [
    t([[3], [5], [2]], (h) => ({
      q: `Grafik y = x² digeser ${h} satuan ke kanan. Tentukan persamaan barunya.`,
      s: ['Geser mendatar mengubah x, bukan y', `*y = (x + ${h})²`],
      o: [`y = (x - ${h})²`, `y = x² - ${h}`, `y = x² + ${h}`],
      h: `Titik puncaknya harus pindah ke x = ${h}. Masukkan x = ${h} ke persamaanmu.`,
      e: `Geser ke kanan ${h} berarti x diganti x - ${h}: y = (x - ${h})². Saat x = ${h}, y = 0.`,
      m: 'sign_change',
    })),
    t(
      [
        [2, 1, 4],
        [3, 5, 2],
        [4, 2, 3],
      ],
      (m, c, k) => ({
        q: `Garis y = ${m}x + ${c} digeser ${k} satuan ke atas. Tentukan persamaan barunya.`,
        s: ['Geser ke atas menambah nilai y', `*y = ${m}(x + ${k}) + ${c}`],
        o: [
          `y = ${m}x + ${c + k}`,
          `y = ${m}x + ${c} - ${k}`,
          `y = ${m + k}x + ${c}`,
        ],
        h: `Titik (0, ${c}) harus pindah ke (0, ${c + k}).`,
        e: `Nilai y bertambah ${k}: y = ${m}x + ${c} + ${k} = ${m}x + ${c + k}.`,
      }),
    ),
    t(
      [
        [5, 6],
        [2, 7],
        [4, 3],
      ],
      (b, c) => ({
        q: `Grafik y = x² - ${b}x + ${c} dicerminkan terhadap sumbu X. Tentukan persamaan barunya.`,
        s: [
          'Pencerminan terhadap sumbu X mengubah y menjadi -y',
          `*y = -x² - ${b}x + ${c}`,
        ],
        o: [
          `y = -x² + ${b}x - ${c}`,
          `y = x² + ${b}x + ${c}`,
          `y = -x² + ${b}x + ${c}`,
        ],
        h: 'Tanda minus berlaku untuk seluruh ruas kanan atau suku pertama saja?',
        e: `Semua suku berganti tanda: y = -(x² - ${b}x + ${c}) = -x² + ${b}x - ${c}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2],
        [6, 5],
        [8, 1],
      ],
      (b, c) => ({
        q: `Grafik y = x² + ${b}x + ${c} dicerminkan terhadap sumbu Y. Tentukan persamaan barunya.`,
        s: [
          'Pencerminan terhadap sumbu Y mengubah x menjadi -x',
          `*y = -x² - ${b}x + ${c}`,
        ],
        o: [
          `y = x² - ${b}x + ${c}`,
          `y = -x² + ${b}x + ${c}`,
          `y = x² - ${b}x - ${c}`,
        ],
        h: 'Berapa hasil (-x)²?',
        e: `(-x)² = x² dan ${b} × (-x) = -${b}x, jadi y = x² - ${b}x + ${c}.`,
      }),
    ),
    t(
      [
        [3, 2],
        [2, 5],
        [4, 1],
      ],
      (k, c) => ({
        q: `Grafik y = x² + ${c} didilatasi vertikal dengan faktor ${k}. Tentukan persamaan barunya.`,
        s: [
          `Dilatasi vertikal mengalikan nilai y dengan ${k}`,
          `*y = ${k}x² + ${c}`,
        ],
        o: [
          `y = ${k}x² + ${k * c}`,
          `y = x² + ${k * c}`,
          `y = ${k * k}x² + ${c}`,
        ],
        h: `Faktor ${k} mengalikan x² saja atau seluruh x² + ${c}?`,
        e: `y = ${k}(x² + ${c}) = ${k}x² + ${k * c}.`,
      }),
    ),
    t(
      [
        [2, 5, 3, 1],
        [4, 1, 2, 6],
        [6, 3, 1, 2],
      ],
      (a, b, p, q) => ({
        q: `Titik (${a}, ${b}) ada pada grafik y = f(x). Tentukan titik yang sesuai pada grafik y = f(x - ${p}) + ${q}.`,
        s: [
          `Grafik digeser mendatar sejauh ${p} dan ke atas sejauh ${q}`,
          `*(${a - p}, ${b + q})`,
        ],
        o: [
          `(${a + p}, ${b + q})`,
          `(${a + p}, ${b - q})`,
          `(${a - p}, ${b - q})`,
        ],
        h: `f(x - ${p}) menggeser grafik ke kanan atau ke kiri?`,
        e: `f(x - ${p}) menggeser ke kanan ${p}, dan + ${q} menggeser ke atas ${q}: (${a + p}, ${b + q}).`,
        m: 'sign_change',
      }),
    ),
  ],
  'matematika-12-6': [
    t(
      [
        [22, 60],
        [11, 45],
        [44, 90],
      ],
      (b, a) => ({
        q: `Busur sepanjang ${b} cm menghadap sudut pusat ${a} derajat. Hitung keliling lingkarannya.`,
        s: [`Busur : keliling = ${a} : 360`, `*Keliling = ${b} × ${a}/360`],
        o: [
          `Keliling = ${b} × 360/${a}`,
          `Keliling = ${b} × 180/${a}`,
          `Keliling = ${b} × ${a}`,
        ],
        final: `${(b * 360) / a}`,
        h: 'Keliling harus lebih panjang daripada busurnya.',
        e: `Keliling = ${b} × 360/${a} = ${(b * 360) / a} cm.`,
      }),
    ),
    t(
      [
        [22, 14],
        [10, 6],
        [15, 8],
      ],
      (b, r) => ({
        q: `Sebuah juring memiliki panjang busur ${b} cm dan jari-jari ${r} cm. Hitung luasnya.`,
        s: [
          'Luas juring bisa dihitung dari busur dan jari-jarinya',
          `*L = ${b} × ${r}`,
        ],
        o: [
          `L = 1/2 × ${b} × ${r}`,
          `L = 1/2 × (${b} + ${r})`,
          `L = 2 × ${b} × ${r}`,
        ],
        final: `${(b * r) / 2}`,
        h: 'Rumusnya mirip rumus luas segitiga: busur sebagai alas, jari-jari sebagai tinggi.',
        e: `L = 1/2 × busur × jari-jari = 1/2 × ${b} × ${r} = ${(b * r) / 2} cm².`,
      }),
    ),
    t([[14], [28], [42]], (r) => ({
      q: `Hitung luas tembereng dengan sudut pusat 90 derajat dan jari-jari ${r} cm. Pakai π = 22/7.`,
      s: [
        f`Luas juring = 90/360 × 22/7 × ${r * r} = ${(11 * r * r) / 14}`,
        `Luas segitiga siku-siku = 1/2 × ${r} × ${r} = ${(r * r) / 2}`,
        f`*Tembereng = ${(11 * r * r) / 14} + ${(r * r) / 2}`,
      ],
      o: [
        f`Tembereng = ${(11 * r * r) / 14} - ${(r * r) / 2}`,
        f`Tembereng = ${(11 * r * r) / 14} / 2`,
        f`Tembereng = ${(r * r) / 2}`,
      ],
      final: f`${(11 * r * r) / 14 - (r * r) / 2}`,
      h: 'Tembereng adalah juring yang segitiganya dibuang.',
      e: f`Tembereng = juring - segitiga = ${(11 * r * r) / 14 - (r * r) / 2} cm².`,
    })),
    t(
      [
        [60, 30, 120],
        [40, 20, 100],
        [90, 27, 30],
      ],
      (a, l, b) => ({
        q: `Juring bersudut ${a} derajat luasnya ${l} cm². Hitung luas juring bersudut ${b} derajat pada lingkaran yang sama.`,
        s: [
          'Luas juring sebanding dengan sudut pusatnya',
          `*L = ${l} × ${a}/${b}`,
        ],
        o: [
          `L = ${l} × ${b}/${a}`,
          `L = ${l} + ${b} - ${a}`,
          `L = ${l} × ${b}/360`,
        ],
        final: `${(l * b) / a}`,
        h:
          b > a
            ? 'Sudutnya lebih besar. Luasnya harus lebih besar juga.'
            : 'Sudutnya lebih kecil. Luasnya harus lebih kecil juga.',
        e: `L = ${l} × ${b}/${a} = ${(l * b) / a} cm².`,
      }),
    ),
    t(
      [
        [10, 6],
        [13, 5],
        [17, 8],
      ],
      (r, d) => ({
        q: `Lingkaran berjari-jari ${r} cm memiliki tali busur dengan apotema ${d} cm. Hitung panjang tali busurnya.`,
        s: [
          `Setengah tali busur kuadrat = ${r * r} - ${d * d} = ${r * r - d * d}`,
          `Setengah tali busur = ${Math.sqrt(r * r - d * d)}`,
          `*Tali busur = ${Math.sqrt(r * r - d * d)}`,
        ],
        o: [
          `Tali busur = 2 × ${Math.sqrt(r * r - d * d)}`,
          `Tali busur = ${Math.sqrt(r * r - d * d)} / 2`,
          `Tali busur = 2 × ${r}`,
        ],
        final: `${2 * Math.sqrt(r * r - d * d)}`,
        h: 'Apotema membagi tali busur menjadi dua bagian sama panjang.',
        e: `Tali busur = 2 × ${Math.sqrt(r * r - d * d)} = ${2 * Math.sqrt(r * r - d * d)} cm.`,
      }),
    ),
    t(
      [
        [60, 3],
        [45, 4],
        [30, 6],
      ],
      (a, n) => ({
        q: `Ubah ${a} derajat ke radian.`,
        s: ['180 derajat = π radian', `*${a} derajat = 2π/${n} radian`],
        o: [
          `${a} derajat = π/${n} radian`,
          `${a} derajat = ${n}π radian`,
          `${a} derajat = π/${2 * n} radian`,
        ],
        h: `${a} itu sepersekian dari 180?`,
        e: `${a} = 180 : ${n}, jadi ${a} derajat = π/${n} radian.`,
      }),
    ),
  ],
}
