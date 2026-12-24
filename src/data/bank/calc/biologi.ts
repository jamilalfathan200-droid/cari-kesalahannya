import { f, t, type Template } from '../build'

const monohibrid: Template = t(
  [
    [
      'Bb',
      'Bb',
      '1 BB : 2 Bb : 1 bb',
      '1 BB : 1 Bb',
      '2 Bb : 2 bb',
      '1 BB : 1 Bb : 1 bb',
    ],
    ['Bb', 'bb', '1 Bb : 1 bb', '3 Bb : 1 bb', '1 BB : 1 bb', '4 Bb'],
    ['BB', 'Bb', '1 BB : 1 Bb', '3 BB : 1 bb', '1 BB : 2 Bb : 1 bb', '4 Bb'],
  ],
  (a, b, ok, w, o1, o2) => ({
    q: `Tentukan perbandingan genotipe keturunan dari persilangan ${a} × ${b}.`,
    s: [
      'Pasangkan setiap gamet induk pertama dengan gamet induk kedua',
      `*Perbandingan genotipe = ${w}`,
    ],
    o: [
      `Perbandingan genotipe = ${ok}`,
      `Perbandingan genotipe = ${o1}`,
      `Perbandingan genotipe = ${o2}`,
    ],
    h: 'Buat kotak Punnett 2 × 2, lalu hitung isinya.',
    e: `Isi kotak Punnett ${a} × ${b} adalah ${ok}.`,
  }),
)

export const biologi: Record<string, Template[]> = {
  'biologi-9-3': [
    monohibrid,
    t(
      [
        [40, 'tinggi', 'pendek'],
        [80, 'bulat', 'keriput'],
        [200, 'merah', 'putih'],
      ],
      (n, d, r) => ({
        q: f`Ercis ${d} (dominan) heterozigot disilangkan sesamanya dan menghasilkan ${n} tanaman. Berapa kira-kira yang bersifat ${r}?`,
        s: [
          f`Perbandingan fenotipe ${d} : ${r} = 3 : 1`,
          f`*Jumlah ${r} = 3/4 × ${n}`,
        ],
        o: [
          f`Jumlah ${r} = 1/4 × ${n}`,
          f`Jumlah ${r} = 1/2 × ${n}`,
          f`Jumlah ${r} = 1/3 × ${n}`,
        ],
        h: f`Bagian ${r} adalah 1 dari berapa bagian seluruhnya?`,
        e: f`Seluruhnya 3 + 1 = 4 bagian, jadi 1/4 × ${n} = ${n / 4} tanaman.`,
      }),
    ),
    t([[46], [48], [24]], (n) => ({
      q: f`Sel tubuh suatu makhluk hidup punya ${n} kromosom. Berapa kromosom sel kelaminnya?`,
      s: [
        'Sel kelamin dibentuk lewat pembelahan meiosis',
        f`*Kromosom sel kelamin = 2 × ${n}`,
      ],
      o: [
        f`Kromosom sel kelamin = ${n} / 2`,
        f`Kromosom sel kelamin = ${n}`,
        f`Kromosom sel kelamin = ${n} / 4`,
      ],
      final: f`${n / 2}`,
      h: 'Dua sel kelamin bergabung menjadi satu sel tubuh.',
      e: f`Meiosis membagi dua jumlah kromosom: ${n} / 2 = ${n / 2}.`,
    })),
  ],
  'biologi-12-2': [
    monohibrid,
    t(
      [
        [160, 9, 'bulat kuning'],
        [320, 3, 'bulat hijau'],
        [480, 1, 'keriput hijau'],
      ],
      (n, k, x) => ({
        q: f`Persilangan BbKk × BbKk menghasilkan ${n} biji (bulat dan kuning dominan). Berapa kira-kira biji ${x}?`,
        s: [
          'Perbandingan fenotipe 9 : 3 : 3 : 1, jumlahnya 16',
          f`*Jumlah = ${k}/4 × ${n}`,
        ],
        o: [
          f`Jumlah = ${k}/16 × ${n}`,
          f`Jumlah = ${k}/${16 - k} × ${n}`,
          f`Jumlah = ${k}/12 × ${n}`,
        ],
        h: '9 + 3 + 3 + 1 hasilnya berapa?',
        e: f`Bagiannya ${k} dari 16: ${k}/16 × ${n} = ${(k / 16) * n} biji.`,
      }),
    ),
    t(
      [
        ['AGT', 'UCA', 'TCA', 'AGU', 'GCA'],
        ['GCA', 'CGU', 'CGT', 'GCU', 'UGC'],
        ['TAC', 'AUG', 'ATG', 'UAC', 'GUA'],
      ],
      (d, ok, w, o1, o2) => ({
        q: `Tentukan mRNA hasil transkripsi dari DNA cetakan ${d}.`,
        s: ['A berpasangan dengan U, T dengan A, G dengan C', `*mRNA = ${w}`],
        o: [`mRNA = ${ok}`, `mRNA = ${o1}`, `mRNA = ${o2}`],
        h: 'RNA tidak punya basa timin (T). Penggantinya apa?',
        e: `Pada RNA, T diganti U, jadi mRNA-nya ${ok}.`,
      }),
    ),
    t(
      [
        ['normal', 'pembawa', 'laki-laki', '1/2'],
        ['buta warna', 'pembawa', 'perempuan', '1/2'],
        ['normal', 'buta warna', 'laki-laki', 'semua'],
      ],
      (ay, ib, jk, ok) => ({
        q: `Ayah ${ay} dan ibu ${ib} (buta warna terpaut kromosom X). Berapa bagian anak ${jk}nya yang buta warna?`,
        s: [
          'Gen buta warna berada di kromosom X',
          `*Bagian anak ${jk} yang buta warna = tidak ada`,
        ],
        o: [
          `Bagian anak ${jk} yang buta warna = ${ok}`,
          `Bagian anak ${jk} yang buta warna = 1/3`,
          `Bagian anak ${jk} yang buta warna = 3/4`,
        ],
        h:
          jk === 'laki-laki'
            ? 'Anak laki-laki mendapat kromosom X dari siapa?'
            : 'Anak perempuan mendapat satu X dari ayah dan satu X dari ibu.',
        e:
          ok === 'semua'
            ? 'Anak laki-laki mendapat X dari ibu, dan kedua X ibu membawa gen buta warna.'
            : 'Ibu pembawa mewariskan X buta warna kepada setengah anaknya.',
      }),
    ),
  ],
}
