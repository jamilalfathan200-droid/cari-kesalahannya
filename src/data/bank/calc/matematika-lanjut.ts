import { f, frac, sup, t, type Template } from '../build'

const abs = Math.abs
const par = (x: number) => (x < 0 ? `(${x})` : `${x}`)
/** Complex number: cx(3, -2) -> 3 - 2i. */
const cx = (a: number, b: number) =>
  `${a} ${b < 0 ? '-' : '+'} ${abs(b) === 1 ? '' : abs(b)}i`
/** Polynomial from its coefficients: poly(1, -2, 3) -> x² - 2x + 3. */
const poly = (...cs: number[]) =>
  cs
    .map((c, i) => {
      const p = cs.length - 1 - i
      if (c === 0) return ''
      const x = p === 0 ? '' : p === 1 ? 'x' : `x${sup(p)}`
      return `${c < 0 ? ' - ' : ' + '}${abs(c) === 1 && x ? '' : abs(c)}${x}`
    })
    .join('')
    .replace(/^ \+ /, '')
    .replace(/^ - /, '-')

export const matematikaLanjut: Record<string, Template[]> = {
  'matematika-lanjut-11-1': [
    t(
      [
        [5, 7, 2, 3],
        [8, 6, 3, 4],
        [9, 5, 4, 1],
      ],
      (a, b, c, d) => ({
        q: `Hitung (${cx(a, b)}) - (${cx(c, d)}).`,
        s: [
          'Bagian real dan bagian imajiner dihitung sendiri-sendiri',
          `*= ${cx(a - c, b + d)}`,
        ],
        o: [
          `= ${cx(a - c, b - d)}`,
          `= ${cx(a + c, b - d)}`,
          `= ${cx(a + c, b + d)}`,
        ],
        final: cx(a - c, b - d),
        h: 'Tanda minus di depan kurung berlaku untuk kedua suku di dalamnya.',
        e: `Bagian real ${a} - ${c} = ${a - c}, bagian imajiner ${b} - ${d} = ${b - d}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 3, 1, 4],
        [3, 1, 2, 5],
        [4, 2, 3, 1],
      ],
      (a, b, c, d) => ({
        q: `Hitung (${cx(a, b)})(${cx(c, d)}).`,
        s: [
          `= ${a * c} + ${a * d + b * c}i + ${b * d}i²`,
          `*= ${cx(a * c + b * d, a * d + b * c)}`,
        ],
        o: [
          `= ${cx(a * c - b * d, a * d + b * c)}`,
          `= ${cx(a * c - b * d, -(a * d + b * c))}`,
          `= ${cx(a * c, a * d + b * c + b * d)}`,
        ],
        final: cx(a * c - b * d, a * d + b * c),
        h: 'Berapa nilai i²?',
        e: `i² = -1, jadi ${b * d}i² = -${b * d}. Bagian realnya ${a * c} - ${b * d} = ${a * c - b * d}.`,
      }),
    ),
    t(
      [
        [3, 4],
        [6, 8],
        [5, 12],
      ],
      (a, b) => ({
        q: `Tentukan modulus z = ${cx(a, b)}.`,
        s: [`|z| = √(${a}² + ${b}²)`, `*= ${a} + ${b} = ${a + b}`],
        o: [
          `= √${a * a + b * b} = ${Math.hypot(a, b)}`,
          `= √${a + b}`,
          `= ${a * a + b * b}`,
        ],
        final: `${Math.hypot(a, b)}`,
        h: 'Akar dari jumlah tidak sama dengan jumlah akarnya.',
        e: `Kuadratkan, jumlahkan, lalu tarik akarnya: √${a * a + b * b} = ${Math.hypot(a, b)}.`,
      }),
    ),
    t(
      [
        [3, 2],
        [5, 2],
        [4, 3],
      ],
      (a, b) => ({
        q: `Kalikan z = ${cx(a, b)} dengan konjugatnya.`,
        s: [`Konjugat z = ${cx(a, -b)}`, `*Hasil kali = ${a * a} - ${b * b}`],
        o: [
          `Hasil kali = ${a * a} + ${b * b}`,
          `Hasil kali = ${a * a} + ${b}`,
          `Hasil kali = ${(a + b) ** 2}`,
        ],
        final: `${a * a + b * b}`,
        h: `Kalikan ${par(b)}i dengan ${par(-b)}i. Ingat i² = -1.`,
        e: `(${cx(a, b)})(${cx(a, -b)}) = ${a * a} - ${b * b}i² = ${a * a} + ${b * b} = ${a * a + b * b}.`,
        m: 'sign_change',
      }),
    ),
    t([[18], [23], [29]], (n) => {
      const v = ['1', 'i', '-1', '-i']
      const r = n % 4
      const [x, y] = v.filter((_, i) => i !== 0 && i !== r)
      return {
        q: `Sederhanakan i${sup(n)}.`,
        s: [`${n} = 4 × ${Math.floor(n / 4)} + ${r}`, `*i${sup(n)} = 1`],
        o: [`i${sup(n)} = ${v[r]}`, `i${sup(n)} = ${x}`, `i${sup(n)} = ${y}`],
        final: v[r],
        h: `i⁴ = 1. Sisa pangkatnya ${r}, belum nol.`,
        e: `Karena i⁴ = 1, i${sup(n)} = i${sup(r)} = ${v[r]}.`,
      }
    }),
  ],
  'matematika-lanjut-11-2': [
    t(
      [
        [2, -3, 1, 2],
        [-1, 4, -2, 3],
        [1, -5, 6, 2],
      ],
      (b, c, d, k) => {
        const p = (x: number) => x ** 3 + b * x * x + c * x + d
        return {
          q: `Tentukan sisa pembagian P(x) = ${poly(1, b, c, d)} oleh (x - ${k}).`,
          s: [
            'Pakai teorema sisa, tanpa membagi bersusun',
            `*Sisa = P(-${k}) = ${p(-k)}`,
          ],
          o: [
            `Sisa = P(${k}) = ${p(k)}`,
            `Sisa = P(0) = ${d}`,
            `Sisa = P(1) = ${p(1)}`,
          ],
          final: `${p(k)}`,
          h: `Nilai x berapa yang membuat x - ${k} = 0?`,
          e: `x - ${k} = 0 saat x = ${k}, jadi sisanya P(${k}) = ${p(k)}.`,
          m: 'sign_change',
        }
      },
    ),
    t(
      [
        [4, 3],
        [5, 2],
        [6, 3],
      ],
      (m, n) => ({
        q: `P(x) berderajat ${m} dan Q(x) berderajat ${n}. Tentukan derajat P(x) × Q(x).`,
        s: [
          `Suku tertinggi hasil kali berasal dari x${sup(m)} × x${sup(n)}`,
          `*Derajat = ${m} × ${n}`,
        ],
        o: [`Derajat = ${m} + ${n}`, `Derajat = ${m} - ${n}`, `Derajat = ${m}`],
        final: `${m + n}`,
        h: `Kalau x${sup(m)} dikali x${sup(n)}, pangkatnya diapakan?`,
        e: `Pangkat dijumlahkan saat bilangan pokok sama dikalikan: ${m} + ${n} = ${m + n}.`,
      }),
    ),
    t(
      [
        [2, 3, 5],
        [4, 1, 7],
        [3, 5, 2],
      ],
      (a, b, c) => ({
        q: `Tentukan koefisien x² pada hasil (x + ${a})(${poly(1, b, c)}).`,
        s: [
          `Suku x² berasal dari x × ${b === 1 ? '' : b}x dan ${a} × x²`,
          `*Koefisien x² = ${a} × ${b}`,
        ],
        o: [
          `Koefisien x² = ${b} + ${a}`,
          `Koefisien x² = ${a} + ${c}`,
          `Koefisien x² = ${b} × ${c + 1}`,
        ],
        final: `${a + b}`,
        h: 'Dua suku sejenis digabung dengan operasi apa?',
        e: `${b}x² + ${a}x² = ${a + b}x², jadi koefisiennya ${a + b}.`,
      }),
    ),
    t([[2], [3], [4]], (k) => ({
      q: `Faktorkan x³ - ${k ** 3}.`,
      s: [
        `${k ** 3} = ${k}³, jadi ini selisih dua kubik`,
        `*= (x - ${k})(x² - ${k}x + ${k * k})`,
      ],
      o: [
        `= (x - ${k})(x² + ${k}x + ${k * k})`,
        `= (x - ${k})(x² + ${k * k})`,
        `= (x - ${k})³`,
      ],
      h: 'Jabarkan kembali. Suku x² dan suku x harus habis.',
      e: `a³ - b³ = (a - b)(a² + ab + b²), jadi x³ - ${k ** 3} = (x - ${k})(x² + ${k}x + ${k * k}).`,
      m: 'sign_change',
    })),
    t(
      [
        [2, -2],
        [3, -12],
        [2, 6],
      ],
      (k, c) => ({
        q: `P(x) = x³ + ax ${c < 0 ? '-' : '+'} ${abs(c)} habis dibagi (x - ${k}). Tentukan a.`,
        s: [
          `P(${k}) = 0, jadi ${k ** 3 + c} + ${k}a = 0`,
          `*${k}a = ${k ** 3 + c}`,
          `a = ${(k ** 3 + c) / k}`,
        ],
        o: [
          `${k}a = -${k ** 3 + c}`,
          `${k}a = ${k ** 3 - c}`,
          `${k}a = ${k ** 3}`,
        ],
        final: `${-(k ** 3 + c) / k}`,
        h: `Angka ${k ** 3 + c} pindah ruas. Bagaimana tandanya?`,
        e: `${k}a = -${k ** 3 + c}, jadi a = ${-(k ** 3 + c) / k}.`,
        m: 'sign_change',
      }),
    ),
  ],
  'matematika-lanjut-11-3': [
    t(
      [
        [1, 2, 3, 4, 5, 6, 7, 8],
        [2, 3, 1, 5, 4, 1, 2, 6],
        [3, 1, 2, 2, 5, 4, 6, 1],
      ],
      (a, b, c, d, e, g, h, i) => ({
        q: `A = [${a} ${b}; ${c} ${d}] dan B = [${e} ${g}; ${h} ${i}]. Tanda titik koma memisahkan baris. Hitung elemen baris 1 kolom 1 dari AB.`,
        s: ['Ambil baris 1 dari A dan kolom 1 dari B', `*Elemen = ${a} × ${e}`],
        o: [
          `Elemen = ${a} × ${e} + ${b} × ${h}`,
          `Elemen = ${a} × ${e} + ${b} × ${g}`,
          `Elemen = ${a} × ${e} + ${c} × ${h}`,
        ],
        final: `${a * e + b * h}`,
        h: 'Baris 1 punya dua bilangan. Keduanya harus dipakai.',
        e: `Kalikan pasangannya lalu jumlahkan: ${a} × ${e} + ${b} × ${h} = ${a * e + b * h}.`,
      }),
    ),
    t(
      [
        [4, 3, 2, 5],
        [6, 1, 4, 3],
        [7, 2, 5, 4],
      ],
      (a, b, c, d) => ({
        q: `Hitung determinan A = [${a} ${b}; ${c} ${d}]. Tanda titik koma memisahkan baris.`,
        s: [
          'Kalikan diagonal utama dan diagonal samping',
          `*det A = ${a} × ${d} + ${b} × ${c}`,
        ],
        o: [
          `det A = ${a} × ${d} - ${b} × ${c}`,
          `det A = ${a} × ${b} - ${c} × ${d}`,
          `det A = ${b} × ${c} - ${a} × ${d}`,
        ],
        final: `${a * d - b * c}`,
        h: 'Kedua hasil kali diagonal itu dijumlahkan atau dikurangkan?',
        e: `det A = ad - bc = ${a * d} - ${b * c} = ${a * d - b * c}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 1, 5, 3],
        [7, 3, 2, 1],
        [5, 3, 3, 2],
      ],
      (a, b, c, d) => ({
        q: `Tentukan invers A = [${a} ${b}; ${c} ${d}]. Tanda titik koma memisahkan baris.`,
        s: [
          `det A = ${a * d} - ${b * c} = 1`,
          `*Invers A = [${a} -${b}; -${c} ${d}]`,
        ],
        o: [
          `Invers A = [${d} -${b}; -${c} ${a}]`,
          `Invers A = [${d} ${b}; ${c} ${a}]`,
          `Invers A = [-${d} ${b}; ${c} -${a}]`,
        ],
        h: 'Tanda elemen b dan c sudah diubah. Apa yang belum dilakukan pada a dan d?',
        e: `Elemen a dan d ditukar, tanda b dan c diubah: [${d} -${b}; -${c} ${a}].`,
      }),
    ),
    t(
      [
        [1, 2, 3, 4, 5, 6],
        [7, 0, 2, 3, 8, 1],
        [5, 9, 4, 6, 2, 8],
      ],
      (a, b, c, d, e, g) => ({
        q: `Tentukan transpos A = [${a} ${b} ${c}; ${d} ${e} ${g}]. Tanda titik koma memisahkan baris.`,
        s: [
          'A berordo 2 × 3, jadi transposnya berordo 3 × 2',
          `*Transpos A = [${a} ${b}; ${c} ${d}; ${e} ${g}]`,
        ],
        o: [
          `Transpos A = [${a} ${d}; ${b} ${e}; ${c} ${g}]`,
          `Transpos A = [${d} ${a}; ${e} ${b}; ${g} ${c}]`,
          `Transpos A = [${c} ${g}; ${b} ${e}; ${a} ${d}]`,
        ],
        h: `Baris pertama A, yaitu ${a} ${b} ${c}, harus menjadi kolom pertama.`,
        e: `Baris menjadi kolom: [${a} ${d}; ${b} ${e}; ${c} ${g}].`,
      }),
    ),
    t(
      [
        [2, 3, 4],
        [3, 2, 5],
        [4, 3, 1],
      ],
      (m, n, p) => ({
        q: `Matriks A berordo ${m} × ${n} dan matriks B berordo ${n} × ${p}. Tentukan ordo AB.`,
        s: [
          `Banyak kolom A sama dengan banyak baris B, jadi AB bisa dihitung`,
          `*Ordo AB adalah ${n} × ${n}`,
        ],
        o: [
          `Ordo AB adalah ${m} × ${p}`,
          `Ordo AB adalah ${p} × ${m}`,
          `Ordo AB adalah ${m} × ${n}`,
        ],
        h: 'Angka yang di tengah hilang. Angka mana yang tersisa?',
        e: `Barisnya mengikuti A dan kolomnya mengikuti B: ${m} × ${p}.`,
      }),
    ),
    t(
      [
        [3, 4],
        [5, 2],
        [4, 7],
      ],
      (k, d) => ({
        q: `Matriks A berordo 2 × 2 dan det A = ${d}. Hitung determinan matriks ${k}A.`,
        s: [`Semua elemen A dikali ${k}`, `*det(${k}A) = ${k} × ${d}`],
        o: [
          `det(${k}A) = ${k * k} × ${d}`,
          `det(${k}A) = ${k} + ${d}`,
          `det(${k}A) = ${2 * k} × ${d}`,
        ],
        final: `${k * k * d}`,
        h: `Setiap hasil kali diagonal memuat dua elemen. Jadi berapa kali faktor ${k} muncul?`,
        e: `Untuk ordo 2 × 2, det(kA) = k² det A = ${k * k} × ${d} = ${k * k * d}.`,
      }),
    ),
  ],
  'matematika-lanjut-11-4': [
    t(
      [
        [3, 2],
        [5, 1],
        [4, 7],
      ],
      (a, b) => ({
        q: `Titik (${a}, ${b}) dirotasi 90 derajat berlawanan arah jarum jam dengan pusat O. Tentukan bayangannya.`,
        s: ['Matriks rotasinya [0 -1; 1 0]', `*Bayangan = (${b}, -${a})`],
        o: [
          `Bayangan = (-${b}, ${a})`,
          `Bayangan = (-${a}, -${b})`,
          `Bayangan = (${b}, ${a})`,
        ],
        h: 'Gambar titiknya. Setelah diputar, titik itu ada di kuadran berapa?',
        e: `(x, y) menjadi (-y, x), jadi (${a}, ${b}) menjadi (-${b}, ${a}).`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 5, 1, 3],
        [4, 1, 2, 6],
        [3, 7, 4, 2],
      ],
      (a, b, p, q) => ({
        q: `Titik (${a}, ${b}) dicerminkan terhadap garis y = x, lalu digeser (${p}, ${q}). Tentukan bayangannya.`,
        s: [
          'Kerjakan pencerminan dulu, baru pergeseran',
          `*Bayangan = (${a + p}, ${b + q})`,
        ],
        o: [
          `Bayangan = (${b + p}, ${a + q})`,
          `Bayangan = (${b - p}, ${a - q})`,
          `Bayangan = (${a + q}, ${b + p})`,
        ],
        h: 'Apa yang terjadi pada x dan y saat dicerminkan terhadap y = x?',
        e: `Pencerminan menukar x dan y: (${b}, ${a}). Setelah digeser menjadi (${b + p}, ${a + q}).`,
      }),
    ),
    t(
      [
        [5, 2, 3],
        [7, 3, 2],
        [6, 1, 4],
      ],
      (a, p, k) => ({
        q: `Titik (${a}, 0) didilatasi dengan pusat (${p}, 0) dan faktor ${k}. Tentukan absis bayangannya.`,
        s: [
          `Jarak ke pusat = ${a} - ${p} = ${a - p}`,
          `*Absis = ${k} × ${a - p}`,
        ],
        o: [
          `Absis = ${p} + ${k} × ${a - p}`,
          `Absis = ${k} × ${a}`,
          `Absis = ${k} × ${a - p} - ${p}`,
        ],
        final: `${p + k * (a - p)}`,
        h: 'Jaraknya dihitung dari pusat dilatasi, bukan dari titik O.',
        e: `Mulai dari pusat ${p}, lalu tambah ${k} × ${a - p}: ${p + k * (a - p)}.`,
      }),
    ),
    t(
      [
        [3, 1, 2, 4, 6],
        [2, 1, 1, 3, 8],
        [4, 2, 1, 2, 5],
      ],
      (a, b, c, d, l) => ({
        q: `Segitiga dengan luas ${l} ditransformasi oleh matriks [${a} ${b}; ${c} ${d}]. Hitung luas bayangannya.`,
        s: [
          `Determinan = ${a * d} - ${b * c} = ${a * d - b * c}`,
          `*Luas bayangan = ${l} + ${a * d - b * c}`,
        ],
        o: [
          `Luas bayangan = ${l} × ${a * d - b * c}`,
          `Luas bayangan = ${l} / ${a * d - b * c}`,
          `Luas bayangan = ${l} × ${(a * d - b * c) ** 2}`,
        ],
        final: `${l * (a * d - b * c)}`,
        h: 'Determinan menunjukkan luas menjadi berapa kali lipat.',
        e: `Luas bayangan = luas semula × determinan = ${l} × ${a * d - b * c} = ${l * (a * d - b * c)}.`,
      }),
    ),
    t(
      [
        [2, 1, 3, 4, 5, 2],
        [1, 3, 2, 1, 5, 2],
        [3, 2, 1, 5, 2, 4],
      ],
      (a, b, c, d, x, y) => ({
        q: `Tentukan bayangan titik (${x}, ${y}) oleh matriks [${a} ${b}; ${c} ${d}].`,
        s: [
          'Kalikan setiap baris matriks dengan titik itu',
          `*Bayangan = (${a * x + c * y}, ${b * x + d * y})`,
        ],
        o: [
          `Bayangan = (${a * x + b * y}, ${c * x + d * y})`,
          `Bayangan = (${a * x}, ${d * y})`,
          `Bayangan = (${c * x + d * y}, ${a * x + b * y})`,
        ],
        h: `Baris pertama matriks adalah ${a} ${b}, bukan ${a} ${c}.`,
        e: `(${a} × ${x} + ${b} × ${y}, ${c} × ${x} + ${d} × ${y}) = (${a * x + b * y}, ${c * x + d * y}).`,
      }),
    ),
    t(
      [
        [2, 3, 5],
        [1, 4, 7],
        [4, 2, 6],
      ],
      (a, b, h) => ({
        q: `Titik (${a}, ${b}) dicerminkan terhadap garis x = ${h}. Tentukan bayangannya.`,
        s: [
          `Jarak titik ke garis = ${h} - ${a} = ${h - a}`,
          `*Bayangan = (${h - a}, ${b})`,
        ],
        o: [
          `Bayangan = (${2 * h - a}, ${b})`,
          `Bayangan = (${a}, ${2 * h - b})`,
          `Bayangan = (${h + a}, ${b})`,
        ],
        h: `Bayangan ada di seberang garis x = ${h}, dengan jarak yang sama.`,
        e: `Absisnya ${h} + ${h - a} = ${2 * h - a}. Ordinatnya tetap ${b}.`,
      }),
    ),
  ],
  'matematika-lanjut-11-5': [
    t(
      [
        [3, 5],
        [2, 6],
        [4, 9],
      ],
      (a, b) => ({
        q: `Tentukan semua penyelesaian |x - ${a}| = ${b}.`,
        s: [
          `|x - ${a}| = ${b} berarti jarak x ke ${a} adalah ${b}`,
          `*Penyelesaiannya hanya x = ${a + b}`,
        ],
        o: [
          `Penyelesaiannya x = ${a + b} atau x = ${a - b}`,
          `Penyelesaiannya x = ${a + b} atau x = ${b - a}`,
          `Penyelesaiannya x = -${a + b} atau x = ${b - a}`,
        ],
        h: `Pada garis bilangan, ada berapa titik yang berjarak ${b} dari ${a}?`,
        e: `x - ${a} = ${b} memberi x = ${a + b}, dan x - ${a} = -${b} memberi x = ${a - b}.`,
      }),
    ),
    t(
      [
        [2, 3],
        [5, 4],
        [7, 2],
      ],
      (k, a) => ({
        q: `Tentukan asimtot tegak fungsi f(x) = ${k}/(x - ${a}).`,
        s: [
          'Asimtot tegak ada di nilai x yang membuat penyebut nol',
          `*Asimtotnya x = -${a}`,
        ],
        o: [
          `Asimtotnya x = ${a}`,
          `Asimtotnya x = ${k}`,
          `Asimtotnya y = ${a}`,
        ],
        h: `Masukkan x = -${a} ke penyebut. Apakah hasilnya nol?`,
        e: `x - ${a} = 0 saat x = ${a}, jadi asimtot tegaknya garis x = ${a}.`,
        m: 'sign_change',
      }),
    ),
    t([[4], [7], [2]], (a) => ({
      q: `Tentukan domain fungsi f(x) = √(x - ${a}).`,
      s: ['Yang di dalam akar tidak boleh negatif', `*Domainnya x ≥ -${a}`],
      o: [
        `Domainnya x ≥ ${a}`,
        `Domainnya x ≤ ${a}`,
        'Domainnya semua bilangan real',
      ],
      h: `Coba x = 0. Apakah √(0 - ${a}) bernilai real?`,
      e: `x - ${a} ≥ 0, jadi x ≥ ${a}.`,
      m: 'sign_change',
    })),
    t(
      [
        [5000, 2000, 4],
        [4000, 3000, 6],
        [10000, 5000, 3],
      ],
      (a, b, n) => ({
        q: f`Tarif parkir Rp${a} untuk jam pertama, lalu Rp${b} untuk setiap jam berikutnya. Hitung biaya parkir ${n} jam.`,
        s: [
          'Jam pertama dan jam berikutnya memakai aturan yang berbeda',
          f`*Biaya = ${a} × ${n}`,
        ],
        o: [
          f`Biaya = ${a} + ${n - 1} × ${b}`,
          f`Biaya = ${a} + ${n} × ${b}`,
          f`Biaya = ${a + b} × ${n}`,
        ],
        final: f`${a + (n - 1) * b}`,
        h: f`Berapa jam yang memakai tarif Rp${b}?`,
        e: f`Satu jam pertama Rp${a}, lalu ${n - 1} jam × Rp${b}: total Rp${a + (n - 1) * b}.`,
      }),
    ),
    t(
      [
        [2.3, 9000],
        [4.1, 12000],
        [1.6, 15000],
      ],
      (w, p) => ({
        q: f`Ongkos kirim Rp${p} per kg dan berat dibulatkan ke atas. Hitung ongkos paket ${w} kg.`,
        s: [
          f`*Berat ${w} kg dihitung ${Math.floor(w)} kg`,
          f`Ongkos = ${Math.floor(w)} × ${p} = ${Math.floor(w) * p}`,
        ],
        o: [
          f`Berat ${w} kg dihitung ${Math.ceil(w)} kg`,
          f`Berat ${w} kg dihitung ${Math.ceil(w) + 1} kg`,
          f`Berat ${w} kg dihitung ${w} kg`,
        ],
        final: f`${Math.ceil(w) * p}`,
        h: 'Dibulatkan ke atas berarti ke bilangan bulat berikutnya.',
        e: f`${w} kg dibulatkan ke atas menjadi ${Math.ceil(w)} kg. Ongkosnya ${Math.ceil(w)} × ${p} = Rp${Math.ceil(w) * p}. Ini contoh fungsi tangga.`,
      }),
    ),
    t(
      [
        [2, 10, 3],
        [1, 17, 4],
        [4, 36, 5],
      ],
      (a, v, k) => ({
        q: `Diketahui f(x) = ²log (x - ${a}). Hitung f(${v}).`,
        s: [`f(${v}) = ²log ${v - a}`, `*= ${v - a} / 2 = ${(v - a) / 2}`],
        o: [
          `= ${k}, karena 2${sup(k)} = ${v - a}`,
          `= ${k - 1}, karena 2${sup(k - 1)} = ${v - a}`,
          `= ${v - a}², yaitu ${(v - a) ** 2}`,
        ],
        h: `Logaritma bertanya: 2 pangkat berapa hasilnya ${v - a}?`,
        e: `2${sup(k)} = ${v - a}, jadi ²log ${v - a} = ${k}.`,
      }),
    ),
  ],
  'matematika-lanjut-11-6': [
    t(
      [
        [10, 0.5, 0.8],
        [12, 0.6, 0.9],
        [8, 0.4, 0.7],
      ],
      (a, x, y) => ({
        q: f`Pada segitiga ABC, a = ${a} cm, sin A = ${x}, dan sin B = ${y}. Hitung sisi b.`,
        s: ['Aturan sinus: a / sin A = b / sin B', f`*b = ${a} × ${x} / ${y}`],
        o: [f`b = ${a} × ${y} / ${x}`, f`b = ${a} × ${y}`, f`b = ${a} / ${y}`],
        final: f`${(a * y) / x}`,
        h: 'sin B lebih besar dari sin A. Sisi b harus lebih panjang atau lebih pendek dari a?',
        e: f`b = a × sin B / sin A = ${a} × ${y} / ${x} = ${(a * y) / x} cm.`,
      }),
    ),
    t(
      [
        [5, 8, 7],
        [7, 15, 13],
        [3, 8, 7],
      ],
      (a, b, c) => ({
        q: `Pada segitiga ABC, a = ${a} cm, b = ${b} cm, dan sudut C = 60 derajat. Hitung sisi c. (cos 60 derajat = 1/2)`,
        s: [
          'Pakai aturan cosinus',
          `*c² = ${a * a} + ${b * b} + 2 × ${a} × ${b} × 1/2`,
        ],
        o: [
          `c² = ${a * a} + ${b * b} - 2 × ${a} × ${b} × 1/2`,
          `c² = ${a * a} + ${b * b}`,
          `c² = ${a * a} + ${b * b} - 2 × ${a} × ${b}`,
        ],
        final: `${c}`,
        h: 'Suku terakhir pada aturan cosinus itu ditambah atau dikurangi?',
        e: `c² = a² + b² - 2ab cos C = ${a * a + b * b} - ${a * b} = ${c * c}, jadi c = ${c} cm.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [8, 10],
        [6, 12],
        [5, 16],
      ],
      (a, b) => ({
        q: `Dua sisi segitiga panjangnya ${a} cm dan ${b} cm, mengapit sudut 30 derajat. Hitung luasnya. (sin 30 derajat = 1/2)`,
        s: [
          'Luas dihitung dari dua sisi dan sudut apitnya',
          `*L = ${a} × ${b} × 1/2`,
        ],
        o: [
          `L = 1/2 × ${a} × ${b} × 1/2`,
          `L = 1/2 × (${a} + ${b}) × 1/2`,
          `L = 2 × ${a} × ${b} × 1/2`,
        ],
        final: `${(a * b) / 4}`,
        h: 'Angka 1/2 di situ berasal dari sin 30. Rumus luas segitiga juga punya 1/2.',
        e: `L = 1/2 × a × b × sin C = 1/2 × ${a} × ${b} × 1/2 = ${(a * b) / 4} cm².`,
      }),
    ),
    t(
      [
        [3, 5, 4],
        [5, 13, 12],
        [8, 17, 15],
      ],
      (a, c, b) => ({
        q: `Sudut A lancip dan sin A = ${a}/${c}. Hitung cos A.`,
        s: [
          'Pakai identitas sin² A + cos² A = 1',
          `*(cos A)² = 1 + ${a * a}/${c * c}`,
        ],
        o: [
          `(cos A)² = 1 - ${a * a}/${c * c}`,
          `(cos A)² = 1 - ${a}/${c}`,
          `(cos A)² = ${a * a}/${c * c} - 1`,
        ],
        final: `${b}/${c}`,
        h: `Nilai cosinus tidak boleh lebih dari 1.`,
        e: `cos² A = 1 - ${a * a}/${c * c} = ${b * b}/${c * c}, jadi cos A = ${b}/${c}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [
          'sin 150',
          'II',
          'sinus positif',
          '-sin 30 = -1/2',
          'sin 30 = 1/2',
          'cos 30 = 1/2 √3',
          '-cos 30 = -1/2 √3',
        ],
        [
          'cos 120',
          'II',
          'cosinus negatif',
          'cos 60 = 1/2',
          '-cos 60 = -1/2',
          'sin 60 = 1/2 √3',
          '-sin 60 = -1/2 √3',
        ],
        [
          'tan 225',
          'III',
          'tangen positif',
          '-tan 45 = -1',
          'tan 45 = 1',
          'sin 45 = 1/2 √2',
          '-sin 45 = -1/2 √2',
        ],
      ],
      (x, kw, sign, bad, ok, a, b) => ({
        q: `Tentukan nilai ${x} derajat dengan sudut berelasi.`,
        s: [`Sudutnya ada di kuadran ${kw}`, `*${x} = ${bad}`],
        o: [`${x} = ${ok}`, `${x} = ${a}`, `${x} = ${b}`],
        h: `Periksa tandanya di kuadran ${kw}.`,
        e: `Di kuadran ${kw}, ${sign}. Jadi ${x} = ${ok}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 2],
        [2, 4],
        [5, 3],
      ],
      (a, k) => ({
        q: `Tentukan periode fungsi y = ${a} sin ${k}x dalam derajat.`,
        s: ['Periode sin x adalah 360 derajat', `*Periode = 360 × ${k}`],
        o: [
          `Periode = 360 / ${k}`,
          `Periode = 180 / ${k}`,
          `Periode = 360 × ${a}`,
        ],
        final: `${360 / k}`,
        h: `Angka ${k} membuat gelombangnya lebih rapat atau lebih renggang?`,
        e: `Gelombang ${k} kali lebih rapat, jadi periodenya 360 / ${k} = ${360 / k} derajat.`,
      }),
    ),
  ],
  'matematika-lanjut-11-7': [
    t(
      [
        [1, 2, 4, 6],
        [2, 1, 5, 3],
        [3, 4, 9, 6],
      ],
      (a, b, c, d) => ({
        q: `Diketahui A(${a}, ${b}) dan B(${c}, ${d}). Tentukan vektor AB.`,
        s: [
          'Vektor AB berawal di A dan berakhir di B',
          `*AB = (${a + c}, ${b + d})`,
        ],
        o: [
          `AB = (${c - a}, ${d - b})`,
          `AB = (${a - c}, ${b - d})`,
          `AB = (${d - b}, ${c - a})`,
        ],
        h: 'Vektor menunjukkan perpindahan. Berapa langkah dari A ke B?',
        e: `AB = B - A = (${c} - ${a}, ${d} - ${b}) = (${c - a}, ${d - b}).`,
      }),
    ),
    t(
      [
        [2, 3, 4, 5],
        [1, 6, 3, 2],
        [5, 2, 3, 4],
      ],
      (a, b, c, d) => ({
        q: `Hitung hasil kali titik u = (${a}, ${b}) dan v = (${c}, ${d}).`,
        s: ['Kalikan komponen yang seletak', `*u · v = ${a * c} - ${b * d}`],
        o: [
          `u · v = ${a * c} + ${b * d}`,
          `u · v = ${a * d} + ${b * c}`,
          `u · v = ${a + c} × ${b + d}`,
        ],
        final: `${a * c + b * d}`,
        h: 'Kedua hasil perkalian itu digabung dengan operasi apa?',
        e: `u · v = ${a} × ${c} + ${b} × ${d} = ${a * c + b * d}. Hasilnya bilangan, bukan vektor.`,
      }),
    ),
    t(
      [
        [6, 2, 3],
        [4, 5, 2],
        [3, 4, 6],
      ],
      (a, c, d) => ({
        q: `Vektor u = (${a}, m) tegak lurus dengan v = (${c}, ${d}). Tentukan m.`,
        s: [
          `u · v = 0, jadi ${a * c} + ${d}m = 0`,
          `*${d}m = ${a * c}`,
          `m = ${(a * c) / d}`,
        ],
        o: [`${d}m = -${a * c}`, `${d}m = ${a + c}`, `${d}m = 0`],
        final: `${-(a * c) / d}`,
        h: `Angka ${a * c} pindah ruas. Bagaimana tandanya?`,
        e: `${d}m = -${a * c}, jadi m = ${-(a * c) / d}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [5, 4, 1, 3],
        [6, 2, 4, 1],
        [3, 7, 2, 5],
      ],
      (a, b, c, d) => ({
        q: `Diketahui u = (${a}, ${b}) dan v = (${c}, ${d}). Tentukan 2u - v.`,
        s: [
          `2u = (${2 * a}, ${2 * b})`,
          `*2u - v = (${2 * a - c}, ${2 * b + d})`,
        ],
        o: [
          `2u - v = (${2 * a - c}, ${2 * b - d})`,
          `2u - v = (${2 * a + c}, ${2 * b + d})`,
          `2u - v = (${a - c}, ${b - d})`,
        ],
        h: 'Kedua komponen harus dikurangi, bukan yang pertama saja.',
        e: `(${2 * a} - ${c}, ${2 * b} - ${d}) = (${2 * a - c}, ${2 * b - d}).`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [5, 0],
        [2, 6],
        [10, 5],
      ],
      (a, b) => ({
        q: `Hitung panjang proyeksi u = (${a}, ${b}) pada v = (3, 4).`,
        s: [
          `u · v = ${3 * a + 4 * b} dan |v| = 5`,
          `*Panjang proyeksi = ${3 * a + 4 * b} × 5`,
        ],
        o: [
          `Panjang proyeksi = ${3 * a + 4 * b} / 5`,
          `Panjang proyeksi = ${3 * a + 4 * b} / 25`,
          `Panjang proyeksi = ${3 * a + 4 * b} / 7`,
        ],
        final: `${(3 * a + 4 * b) / 5}`,
        h: 'Proyeksi tidak mungkin lebih panjang dari vektor u.',
        e: `Panjang proyeksi = u · v / |v| = ${3 * a + 4 * b} / 5 = ${(3 * a + 4 * b) / 5}.`,
      }),
    ),
    t(
      [
        [1, 11, 2, 3],
        [2, 10, 1, 3],
        [3, 9, 2, 1],
      ],
      (a, b, m, n) => ({
        q: `Pada garis bilangan, A di ${a} dan B di ${b}. Titik P di antara A dan B dengan AP : PB = ${m} : ${n}. Tentukan letak P.`,
        s: [
          'Pakai rumus perbandingan titik',
          `*P = (${m} × ${a} + ${n} × ${b}) / ${m + n}`,
        ],
        o: [
          `P = (${n} × ${a} + ${m} × ${b}) / ${m + n}`,
          `P = (${a} + ${b}) / 2`,
          `P = (${n} × ${a} + ${m} × ${b}) / 2`,
        ],
        final: `${(n * a + m * b) / (m + n)}`,
        h:
          m < n
            ? 'AP lebih pendek dari PB. Jadi P lebih dekat ke mana?'
            : 'AP lebih panjang dari PB. Jadi P lebih dekat ke mana?',
        e: `Bobotnya disilang: P = (${n} × ${a} + ${m} × ${b}) / ${m + n} = ${(n * a + m * b) / (m + n)}.`,
      }),
    ),
  ],
  'matematika-lanjut-12-1': [
    t(
      [
        [3, 2, 16],
        [5, 1, 9],
        [4, 6, 25],
      ],
      (a, b, r) => ({
        q: `Tentukan pusat lingkaran (x - ${a})² + (y + ${b})² = ${r}.`,
        s: [
          'Bentuk umumnya (x - a)² + (y - b)² = r²',
          `*Pusat = (-${a}, ${b})`,
        ],
        o: [
          `Pusat = (${a}, -${b})`,
          `Pusat = (${a}, ${b})`,
          `Pusat = (-${a}, -${b})`,
        ],
        h: 'Nilai x dan y berapa yang membuat kedua kurung bernilai nol?',
        e: `x - ${a} = 0 memberi x = ${a}, y + ${b} = 0 memberi y = -${b}. Pusatnya (${a}, -${b}).`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [7, 1],
        [5, 3],
        [9, 2],
      ],
      (r, a) => ({
        q: `Tentukan jari-jari lingkaran (x - ${a})² + y² = ${r * r}.`,
        s: ['Ruas kanan persamaan lingkaran adalah r²', `*r = ${r * r}`],
        o: [`r = ${r}`, `r = ${2 * r}`, f`r = ${(r * r) / 2}`],
        final: `${r}`,
        h: 'Ruas kanan itu r atau r²?',
        e: `r² = ${r * r}, jadi r = √${r * r} = ${r}.`,
      }),
    ),
    t(
      [
        [6, 4, 3],
        [8, 2, 1],
        [10, 6, 9],
      ],
      (p, q, c) => ({
        q: `Tentukan pusat lingkaran x² + y² - ${p}x + ${q}y + ${c} = 0.`,
        s: [
          `Koefisien x adalah -${p} dan koefisien y adalah ${q}`,
          `*Pusat = (-${p / 2}, ${q / 2})`,
        ],
        o: [
          `Pusat = (${p / 2}, -${q / 2})`,
          `Pusat = (${p}, -${q})`,
          `Pusat = (-${p}, ${q})`,
        ],
        h: 'Pusat = (-A/2, -B/2). Perhatikan tandanya.',
        e: `Pusat = (${p}/2, -${q}/2) = (${p / 2}, -${q / 2}).`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 4, 9],
        [2, 3, -12],
        [1, 2, -4],
      ],
      (a, b, c) => ({
        q: `Hitung jari-jari lingkaran x² + y² - ${2 * a}x - ${2 * b}y ${c < 0 ? '-' : '+'} ${abs(c)} = 0.`,
        s: [`Pusatnya (${a}, ${b})`, `*r² = ${a * a} + ${b * b} + ${par(c)}`],
        o: [
          `r² = ${a * a} + ${b * b} - ${par(c)}`,
          `r² = ${a * a} + ${b * b}`,
          `r² = ${a + b} - ${par(c)}`,
        ],
        final: `${Math.sqrt(a * a + b * b - c)}`,
        h: 'C pindah ke ruas kanan. Bagaimana tandanya?',
        e: `r² = a² + b² - C = ${a * a + b * b - c}, jadi r = ${Math.sqrt(a * a + b * b - c)}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
      ],
      (a, b, r) => ({
        q: `Tentukan garis singgung lingkaran x² + y² = ${r * r} di titik (${a}, ${b}).`,
        s: ['Ganti x² dengan ax dan y² dengan by', `*${a}x - ${b}y = ${r * r}`],
        o: [
          `${a}x + ${b}y = ${r * r}`,
          `${b}x + ${a}y = ${r * r}`,
          `${a}x + ${b}y = ${r}`,
        ],
        h: `Masukkan (${a}, ${b}) ke persamaanmu. Apakah hasilnya ${r * r}?`,
        e: `Garis singgung di (a, b) adalah ax + by = r²: ${a}x + ${b}y = ${r * r}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [5, 3],
        [13, 5],
        [10, 6],
      ],
      (a, b) => ({
        q: `Elips x²/${a * a} + y²/${b * b} = 1 memiliki fokus (c, 0) dan (-c, 0). Tentukan c.`,
        s: [`a² = ${a * a} dan b² = ${b * b}`, `*c² = ${a * a} + ${b * b}`],
        o: [
          `c² = ${a * a} - ${b * b}`,
          `c² = ${a * a} × ${b * b}`,
          `c² = ${a} - ${b}`,
        ],
        final: `${Math.sqrt(a * a - b * b)}`,
        h: 'Fokus elips ada di dalam elips, jadi c harus lebih kecil dari a.',
        e: `Pada elips c² = a² - b² = ${a * a - b * b}, jadi c = ${Math.sqrt(a * a - b * b)}.`,
        m: 'sign_change',
      }),
    ),
    t([[12], [8], [20]], (k) => ({
      q: `Tentukan titik fokus parabola y² = ${k}x.`,
      s: ['Bentuk umumnya y² = 4px', `*Fokus = (${k}, 0)`],
      o: [
        `Fokus = (${k / 4}, 0)`,
        `Fokus = (0, ${k / 4})`,
        `Fokus = (-${k / 4}, 0)`,
      ],
      h: `4p = ${k}. Berapa p?`,
      e: `p = ${k} : 4 = ${k / 4}, jadi fokusnya (${k / 4}, 0).`,
    })),
  ],
  'matematika-lanjut-12-2': [
    t([[3], [5], [7]], (a) => ({
      q: `Hitung limit (x² - ${a * a}) / (x - ${a}) untuk x mendekati ${a}.`,
      s: [
        `= limit (x - ${a})(x + ${a}) / (x - ${a}) = limit (x + ${a})`,
        `*= ${a} - ${a} = 0`,
      ],
      o: [`= ${a} + ${a} = ${2 * a}`, `= ${a} × ${a} = ${a * a}`, `= ${a}`],
      final: `${2 * a}`,
      h: `Setelah dicoret, yang tersisa x + ${a}. Masukkan x = ${a}.`,
      e: `Bentuk 0/0 harus disederhanakan dulu. Sisanya x + ${a}, jadi limitnya ${2 * a}.`,
    })),
    t(
      [
        [5, 2],
        [7, 3],
        [6, 1],
      ],
      (p, q) => ({
        q: `Hitung limit (x² - ${p + q}x + ${p * q}) / (x - ${p}) untuk x mendekati ${p}.`,
        s: [`Pembilang = (x - ${p})(x - ${q})`, `*Limit = ${p} + ${q}`],
        o: [
          `Limit = ${p} - ${q}`,
          `Limit = ${q} - ${p}`,
          `Limit = ${p} × ${q}`,
        ],
        final: `${p - q}`,
        h: `Faktor yang tersisa x - ${q}, bukan x + ${q}.`,
        e: `Setelah x - ${p} dicoret, tersisa x - ${q}. Untuk x = ${p} nilainya ${p - q}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [6, 5, 2, 1],
        [8, 3, 4, 7],
        [10, 1, 5, 3],
      ],
      (a, b, c, d) => ({
        q: `Hitung limit (${a}x² + ${b}x) / (${c}x² + ${d}) untuk x menuju tak hingga.`,
        s: ['Bagi pembilang dan penyebut dengan x²', `*Limit = ${b}/${d}`],
        o: [`Limit = ${a}/${c}`, 'Limit = 0', 'Limit = tak hingga'],
        final: `${a / c}`,
        h: `Kalau x sangat besar, berapa nilai ${b}/x dan ${d}/x²?`,
        e: `Suku ${b}/x dan ${d}/x² menuju 0, jadi tersisa ${a}/${c} = ${a / c}.`,
      }),
    ),
    t(
      [
        [6, 2],
        [8, 4],
        [15, 3],
      ],
      (a, b) => ({
        q: `Hitung limit sin ${a}x / (${b}x) untuk x mendekati 0 (x dalam radian).`,
        s: [`Ingat: limit sin ${a}x / (${a}x) = 1`, `*Limit = 1`],
        o: [`Limit = ${a}/${b}`, `Limit = ${b}/${a}`, `Limit = ${a} × ${b}`],
        final: `${a / b}`,
        h: `Penyebutnya ${b}x, bukan ${a}x. Jadi harus disesuaikan.`,
        e: `sin ${a}x / (${b}x) = sin ${a}x / (${a}x) × ${a}/${b}, jadi limitnya ${a / b}.`,
      }),
    ),
    t(
      [
        [4, 1, 2, 5],
        [6, 5, 3, 2],
        [9, 2, 3, 4],
      ],
      (a, b, c, d) => ({
        q: `Hitung limit (${a}x + ${b}) / (${c}x² + ${d}) untuk x menuju tak hingga.`,
        s: [
          'Bandingkan pangkat tertinggi pembilang dan penyebut',
          `*Limit = ${a}/${c}`,
        ],
        o: ['Limit = 0', 'Limit = tak hingga', `Limit = ${b}/${d}`],
        final: '0',
        h: 'Penyebut memuat x², pembilang hanya x. Mana yang membesar lebih cepat?',
        e: 'Penyebut membesar jauh lebih cepat, jadi pecahannya menuju 0.',
      }),
    ),
    t(
      [
        [2, 5],
        [3, 4],
        [4, 3],
      ],
      (a, c) => ({
        q: `Fungsi f(x) = x + k untuk x < ${a} dan f(x) = ${c}x untuk x ≥ ${a}. Tentukan k supaya f kontinu di x = ${a}.`,
        s: [
          `Limit kiri = limit kanan: ${a} + k = ${a * c}`,
          `*k = ${a * c} + ${a}`,
        ],
        o: [
          `k = ${a * c} - ${a}`,
          `k = ${a} - ${a * c}`,
          `k = ${a * c} / ${a}`,
        ],
        final: `${a * c - a}`,
        h: `Bagaimana tanda ${a} setelah pindah ke ruas kanan?`,
        e: `k = ${a * c} - ${a} = ${a * c - a}, supaya kedua potongan grafiknya bertemu.`,
        m: 'sign_change',
      }),
    ),
  ],
  'matematika-lanjut-12-3': [
    t(
      [
        [3, 4],
        [5, 3],
        [2, 6],
      ],
      (a, n) => ({
        q: `Tentukan turunan f(x) = ${a}x${sup(n)}.`,
        s: [
          'Kalikan dengan pangkatnya, lalu pangkat dikurangi 1',
          `*f'(x) = ${a}x${sup(n - 1)}`,
        ],
        o: [
          `f'(x) = ${a * n}x${sup(n - 1)}`,
          `f'(x) = ${a * n}x${sup(n)}`,
          `f'(x) = ${a + n}x${sup(n - 1)}`,
        ],
        h: `Pangkat ${n} harus turun menjadi pengali.`,
        e: `f'(x) = ${a} × ${n} x^(${n} - 1) = ${a * n}x${sup(n - 1)}.`,
      }),
    ),
    t(
      [
        [2, 3],
        [3, 1],
        [4, -5],
      ],
      (a, b) => ({
        q: `Hitung gradien garis singgung kurva y = ${poly(1, b, 0)} di x = ${a}.`,
        s: [
          `Turunannya y' = 2x ${b < 0 ? '-' : '+'} ${abs(b)}`,
          `*m = ${a * a} + ${a} × ${par(b)}`,
        ],
        o: [`m = 2 × ${a} + ${par(b)}`, `m = 2 + ${par(b)}`, `m = 2 × ${a}`],
        final: `${2 * a + b}`,
        h: `x = ${a} dimasukkan ke y atau ke y'?`,
        e: `Gradien adalah nilai turunan: 2 × ${a} + ${par(b)} = ${2 * a + b}.`,
      }),
    ),
    t(
      [
        [2, 1, 5],
        [3, -2, 4],
        [5, 4, 3],
      ],
      (a, b, n) => ({
        q: `Tentukan turunan y = (${poly(a, b)})${sup(n)}.`,
        s: ['Pakai aturan rantai', `*y' = ${n}(${poly(a, b)})${sup(n - 1)}`],
        o: [
          `y' = ${a * n}(${poly(a, b)})${sup(n - 1)}`,
          `y' = ${a * n}(${poly(a, b)})${sup(n)}`,
          `y' = ${a}(${poly(a, b)})${sup(n - 1)}`,
        ],
        h: `Turunan bagian dalam, ${poly(a, b)}, belum dikalikan.`,
        e: `Turunan bagian dalam ${a}, jadi y' = ${n} × ${a} × (${poly(a, b)})${sup(n - 1)} = ${a * n}(${poly(a, b)})${sup(n - 1)}.`,
      }),
    ),
    t(
      [
        [2, 5],
        [3, 2],
        [4, 1],
      ],
      (w, b) => ({
        q: `Posisi benda s = t³ + ${b === 1 ? '' : b}t meter. Hitung kecepatannya saat t = ${w} detik.`,
        s: [`v = 3t² + ${b}`, `*v = 3 × ${w} + ${b}`],
        o: [
          `v = 3 × ${w * w} + ${b}`,
          `v = ${w * w} + ${b}`,
          `v = 3 × ${w * w}`,
        ],
        final: `${3 * w * w + b}`,
        h: `t² saat t = ${w} itu berapa?`,
        e: `t² = ${w * w}, jadi v = 3 × ${w * w} + ${b} = ${3 * w * w + b} m/s.`,
      }),
    ),
    t([[40], [60], [80]], (k) => ({
      q: `Hitung luas terbesar persegi panjang yang kelilingnya ${k} cm.`,
      s: [
        `L = x(${k / 2} - x) = ${k / 2}x - x²`,
        `Luas terbesar saat L' = ${k / 2} - 2x = 0`,
        `*x = ${k / 2} × 2`,
      ],
      o: [`x = ${k / 2} / 2`, `x = ${k / 2} - 2`, `x = 2 / ${k / 2}`],
      final: `${(k / 4) ** 2}`,
      h: `2x = ${k / 2}. Untuk mendapat x, kalikan atau bagi?`,
      e: `x = ${k / 4}, jadi bentuknya persegi dan luasnya ${k / 4} × ${k / 4} = ${(k / 4) ** 2} cm².`,
    })),
    t(
      [
        [4, 3],
        [5, 2],
        [2, 7],
      ],
      (a, b) => ({
        q: `Tentukan turunan y = ${a} sin ${b}x.`,
        s: [
          'Turunan sin adalah cos, lalu kalikan turunan bagian dalam',
          `*y' = ${a} cos ${b}x`,
        ],
        o: [
          `y' = ${a * b} cos ${b}x`,
          `y' = -${a * b} cos ${b}x`,
          `y' = ${a * b} sin ${b}x`,
        ],
        h: `Berapa turunan ${b}x?`,
        e: `y' = ${a} × ${b} cos ${b}x = ${a * b} cos ${b}x.`,
      }),
    ),
  ],
  'matematika-lanjut-12-4': [
    t(
      [
        [12, 2],
        [8, 3],
        [15, 4],
      ],
      (a, n) => ({
        q: `Tentukan integral ${a}x${sup(n)} dx.`,
        s: [
          'Integral adalah kebalikan dari turunan',
          `*= ${a * n}x${sup(n - 1)} + C`,
        ],
        o: [
          `= ${a / (n + 1)}x${sup(n + 1)} + C`,
          `= ${a}x${sup(n + 1)} + C`,
          `= ${a * (n + 1)}x${sup(n + 1)} + C`,
        ],
        h: 'Turunkan kembali jawabanmu. Apakah hasilnya sama dengan soal?',
        e: `Pangkat naik 1 lalu dibagi pangkat baru: ${a} : ${n + 1} = ${a / (n + 1)}, jadi ${a / (n + 1)}x${sup(n + 1)} + C.`,
      }),
    ),
    t(
      [
        [1, 3],
        [2, 5],
        [1, 4],
      ],
      (a, b) => ({
        q: `Hitung integral 2x dx dari x = ${a} sampai x = ${b}.`,
        s: ['Antiturunan 2x adalah x²', `*Hasil = ${a * a} - ${b * b}`],
        o: [
          `Hasil = ${b * b} - ${a * a}`,
          `Hasil = ${b * b} + ${a * a}`,
          `Hasil = (${b} - ${a})²`,
        ],
        final: `${b * b - a * a}`,
        h: 'Batas atas dikurangi batas bawah, atau sebaliknya?',
        e: `F(${b}) - F(${a}) = ${b * b} - ${a * a} = ${b * b - a * a}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [2, 1],
        [3, 1],
        [2, 5],
      ],
      (b, c) => ({
        q: `Hitung luas daerah di bawah kurva y = 3x² + ${c} dari x = 0 sampai x = ${b}.`,
        s: [
          `Antiturunannya x³ + ${c === 1 ? '' : c}x`,
          `*Luas = 3 × ${b * b} + ${c}`,
        ],
        o: [
          `Luas = ${b ** 3} + ${c} × ${b}`,
          `Luas = ${b ** 3} + ${c}`,
          `Luas = ${b ** 3}`,
        ],
        final: `${b ** 3 + c * b}`,
        h: `x = ${b} dimasukkan ke antiturunannya, bukan ke y.`,
        e: `Luas = ${b}³ + ${c} × ${b} = ${b ** 3 + c * b} satuan luas.`,
      }),
    ),
    t(
      [
        [3, 10],
        [2, 8],
        [5, 4],
      ],
      (b, k) => ({
        q: `Diketahui f'(x) = 2x + ${b} dan f(1) = ${k}. Tentukan konstanta C pada f(x) = x² + ${b}x + C.`,
        s: [`f(1) = 1 + ${b} + C = ${k}`, `*C = ${k} + ${1 + b}`],
        o: [`C = ${k} - ${1 + b}`, `C = ${k} - ${b}`, `C = ${1 + b} - ${k}`],
        final: `${k - 1 - b}`,
        h: `Bagaimana tanda ${1 + b} setelah pindah ruas?`,
        e: `C = ${k} - ${1 + b} = ${k - 1 - b}.`,
        m: 'sign_change',
      }),
    ),
    t([[3], [6], [2]], (k) => ({
      q: `Hitung luas daerah antara garis y = ${k}x dan kurva y = x².`,
      s: [
        `Keduanya berpotongan di x = 0 dan x = ${k}`,
        `Luas = integral (${k}x - x²) dx dari 0 sampai ${k}`,
        `*= ${k ** 3}/2 + ${k ** 3}/3`,
      ],
      o: [
        `= ${k ** 3}/2 - ${k ** 3}/3`,
        `= ${k ** 3}/3 - ${k ** 3}/2`,
        `= ${k ** 3}/3`,
      ],
      final: frac(k ** 3, 6),
      h: 'Garis dikurangi kurva. Tandanya tetap minus setelah diintegralkan.',
      e: `${k ** 3}/2 - ${k ** 3}/3 = ${k ** 3}/6 satuan luas.`,
      m: 'sign_change',
    })),
    t(
      [
        [4, 3, 5],
        [2, 5, 4],
        [6, 1, 3],
      ],
      (a, b, w) => ({
        q: `Kecepatan benda v = ${a}t + ${b} m/s. Hitung jarak yang ditempuh dari t = 0 sampai t = ${w} detik.`,
        s: [
          `Jarak = integral v dt = ${a / 2}t² + ${b}t`,
          `*Jarak = ${a} × ${w} + ${b}`,
        ],
        o: [
          `Jarak = ${a / 2} × ${w * w} + ${b} × ${w}`,
          `Jarak = ${a} × ${w * w} + ${b} × ${w}`,
          `Jarak = ${a / 2} × ${w * w}`,
        ],
        final: `${(a / 2) * w * w + b * w}`,
        h: `t = ${w} dimasukkan ke rumus jarak atau rumus kecepatan?`,
        e: `Jarak = ${a / 2} × ${w * w} + ${b} × ${w} = ${(a / 2) * w * w + b * w} m.`,
      }),
    ),
  ],
  'matematika-lanjut-12-5': [
    t(
      [
        [3, 2, 3],
        [4, 2, 6],
        [5, 2, 10],
      ],
      (n, k, c) => ({
        q: `Sebuah koin dilempar ${n} kali. Hitung peluang muncul tepat ${k} gambar.`,
        s: [
          `Banyak hasil yang mungkin = 2${sup(n)} = ${2 ** n}`,
          `*P = 1/${2 ** n}`,
        ],
        o: [`P = ${c}/${2 ** n}`, `P = ${k}/${n}`, `P = ${c}/${2 * n + 1}`],
        final: `${c}/${2 ** n}`,
        h: `Ada berapa cara menyusun ${k} gambar dalam ${n} lemparan?`,
        e: `Ada C(${n}, ${k}) = ${c} susunan, jadi peluangnya ${c}/${2 ** n}.`,
      }),
    ),
    t(
      [
        [40, 0.2],
        [100, 0.3],
        [50, 0.1],
      ],
      (n, p) => ({
        q: f`Peluang sebuah lampu rusak ${p}. Dari ${n} lampu, hitung nilai harapan banyak lampu rusak.`,
        s: [
          f`Ini distribusi binomial dengan n = ${n} dan p = ${p}`,
          f`*Harapan = ${n} × ${1 - p}`,
        ],
        o: [
          f`Harapan = ${n} × ${p}`,
          f`Harapan = ${n} / ${p}`,
          f`Harapan = ${n} × ${p} × ${1 - p}`,
        ],
        final: f`${n * p}`,
        h: f`Yang ditanya lampu rusak. ${1 - p} itu peluang apa?`,
        e: f`Nilai harapan = np = ${n} × ${p} = ${n * p} lampu.`,
      }),
    ),
    t(
      [
        [100, 0.2],
        [200, 0.5],
        [50, 0.4],
      ],
      (n, p) => ({
        q: f`Distribusi binomial memiliki n = ${n} dan p = ${p}. Hitung variansinya.`,
        s: [f`Peluang gagal = 1 - ${p} = ${1 - p}`, f`*Variansi = ${n} × ${p}`],
        o: [
          f`Variansi = ${n} × ${p} × ${1 - p}`,
          f`Variansi = ${n} × ${p} × ${n}`,
          f`Variansi = ${n} × ${p} + ${1 - p}`,
        ],
        final: f`${n * p * (1 - p)}`,
        h: 'n × p itu nilai harapan. Masih ada satu faktor lagi.',
        e: f`Variansi = np(1 - p) = ${n * p * (1 - p)}.`,
      }),
    ),
    t(
      [
        [80, 70, 5],
        [165, 159, 4],
        [90, 75, 10],
      ],
      (x, m, s) => ({
        q: `Nilai ujian berdistribusi normal dengan rata-rata ${m} dan simpangan baku ${s}. Hitung skor z untuk nilai ${x}.`,
        s: [
          'Skor z menunjukkan jarak dari rata-rata dalam satuan simpangan baku',
          `*z = (${m} - ${x}) / ${s}`,
        ],
        o: [
          `z = (${x} - ${m}) / ${s}`,
          `z = (${x} + ${m}) / ${s}`,
          `z = (${x} - ${m}) × ${s}`,
        ],
        final: f`${(x - m) / s}`,
        h: `Nilai ${x} ada di atas rata-rata. Skor z-nya harus positif atau negatif?`,
        e: f`z = (${x} - ${m}) / ${s} = ${(x - m) / s}.`,
        m: 'sign_change',
      }),
    ),
    t(
      [
        [0.2, 0.5, 0.3],
        [0.1, 0.4, 0.5],
        [0.3, 0.3, 0.4],
      ],
      (a, b, c) => ({
        q: f`Variabel acak X bernilai 0, 1, dan 2 dengan peluang ${a}, ${b}, dan ${c}. Hitung nilai harapan X.`,
        s: [
          'Setiap nilai dikali peluangnya, lalu dijumlahkan',
          '*E = (0 + 1 + 2) / 3',
        ],
        o: [
          f`E = 0 × ${a} + 1 × ${b} + 2 × ${c}`,
          f`E = ${a} + ${b} + ${c}`,
          f`E = 0 × ${c} + 1 × ${b} + 2 × ${a}`,
        ],
        final: f`${b + 2 * c}`,
        h: 'Rata-rata biasa hanya cocok kalau semua peluangnya sama.',
        e: f`E = ${b} + ${2 * c} = ${b + 2 * c}.`,
      }),
    ),
    t([[200], [500], [1000]], (n) => ({
      q: f`Tinggi ${n} siswa berdistribusi normal. Kira-kira berapa siswa yang tingginya dalam 1 simpangan baku dari rata-rata?`,
      s: ['Pakai aturan 68 - 95 - 99,7', f`*Banyak siswa = 95/100 × ${n}`],
      o: [
        f`Banyak siswa = 68/100 × ${n}`,
        f`Banyak siswa = 50/100 × ${n}`,
        f`Banyak siswa = 34/100 × ${n}`,
      ],
      final: f`${0.68 * n}`,
      h: 'Angka 95 berlaku untuk berapa simpangan baku?',
      e: f`Dalam 1 simpangan baku ada sekitar 68% data: ${0.68 * n} siswa. Angka 95% untuk 2 simpangan baku.`,
    })),
  ],
}
