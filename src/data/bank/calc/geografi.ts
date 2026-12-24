import { f, t } from '../build'
import type { Template } from '../build'

export const geografi: Record<string, Template[]> = {
  'geografi-10-2': [
    t(
      [
        [4, 50000],
        [6, 25000],
        [8, 100000],
      ],
      (cm, scale) => ({
        q: f`Jarak dua kota pada peta ${cm} cm. Skala peta 1 : ${scale}. Berapa kilometer jarak sebenarnya?`,
        s: [
          f`Jarak sebenarnya = ${cm} × ${scale} = ${cm * scale} cm`,
          f`*Dalam km = ${cm * scale} / 1.000`,
        ],
        o: [
          f`Dalam km = ${cm * scale} / 100.000`,
          f`Dalam km = ${cm * scale} / 100`,
          f`Dalam km = ${cm * scale} × 100.000`,
        ],
        final: f`${(cm * scale) / 100000}`,
        h: '1 km sama dengan berapa cm?',
        e: f`1 km = 100.000 cm, jadi ${cm * scale} / 100.000 = ${(cm * scale) / 100000} km.`,
        m: 'scale_calc',
      }),
    ),
    t(
      [
        [10, 5],
        [12, 4],
        [30, 6],
      ],
      (km, cm) => ({
        q: f`Jarak sebenarnya dua desa ${km} km. Pada peta jaraknya ${cm} cm. Berapa penyebut skala petanya?`,
        s: [
          f`Jarak sebenarnya = ${km} × 100.000 = ${km * 100000} cm`,
          f`*Penyebut skala = ${km * 100000} × ${cm}`,
        ],
        o: [
          f`Penyebut skala = ${km * 100000} / ${cm}`,
          f`Penyebut skala = ${cm} / ${km * 100000}`,
          f`Penyebut skala = ${km * 100000} - ${cm}`,
        ],
        final: f`${(km * 100000) / cm}`,
        h: '1 cm di peta mewakili berapa cm sebenarnya?',
        e: f`${km * 100000} / ${cm} = ${(km * 100000) / cm}, jadi skalanya 1 : ${(km * 100000) / cm}.`,
        m: 'scale_calc',
      }),
    ),
    t(
      [
        [50000, 100000, 8],
        [25000, 75000, 9],
        [100000, 200000, 6],
      ],
      (a, b, cm) => ({
        q: f`Pada peta berskala 1 : ${a}, jarak dua tempat ${cm} cm. Berapa cm jaraknya pada peta berskala 1 : ${b}?`,
        s: [
          f`Jarak sebenarnya = ${cm} × ${a} = ${cm * a} cm`,
          f`*Jarak pada peta baru = ${cm * a} / ${a}`,
        ],
        o: [
          f`Jarak pada peta baru = ${cm * a} / ${b}`,
          f`Jarak pada peta baru = ${b} / ${cm * a}`,
          f`Jarak pada peta baru = ${cm * a} × ${b}`,
        ],
        final: f`${(cm * a) / b}`,
        h: 'Bagi dengan penyebut skala peta yang mana?',
        e: f`Peta baru berskala 1 : ${b}, jadi ${cm * a} / ${b} = ${(cm * a) / b} cm.`,
        m: 'scale_calc',
      }),
    ),
    t([[50000], [25000], [100000]], (scale) => ({
      q: f`Peta topografi berskala 1 : ${scale}. Berapa meter interval konturnya?`,
      s: ['Interval kontur = 1/2.000 × penyebut skala', f`*= 1/200 × ${scale}`],
      o: [
        f`= 1/2.000 × ${scale}`,
        f`= 1/20.000 × ${scale}`,
        f`= 2.000 × ${scale}`,
      ],
      final: f`${scale / 2000}`,
      h: 'Periksa lagi penyebut pada rumusnya.',
      e: f`${scale} / 2.000 = ${scale / 2000} meter.`,
      m: 'scale_calc',
    })),
  ],
  'geografi-10-6': [
    t(
      [
        [26, 1000],
        [27, 500],
        [26, 1500],
      ],
      (t0, h) => ({
        q: f`Suhu di permukaan laut ${t0}°C. Berapa °C suhu rata-rata di tempat dengan ketinggian ${h} meter?`,
        s: [
          f`Penurunan suhu = 0,6 × ${h} / 100 = ${(0.6 * h) / 100}`,
          f`*T = ${t0} + ${(0.6 * h) / 100}`,
        ],
        o: [
          f`T = ${t0} - ${(0.6 * h) / 100}`,
          f`T = ${(0.6 * h) / 100} - ${t0}`,
          f`T = ${t0} × ${(0.6 * h) / 100}`,
        ],
        final: f`${t0 - (0.6 * h) / 100}`,
        h: 'Di gunung lebih dingin atau lebih panas?',
        e: f`Suhu turun 0,6°C setiap naik 100 m: ${t0} - ${(0.6 * h) / 100} = ${t0 - (0.6 * h) / 100}°C.`,
      }),
    ),
    t(
      [
        [15, 20],
        [12, 24],
        [18, 30],
      ],
      (a, m) => ({
        q: f`Udara mengandung uap air ${a} gram/m³. Pada suhu itu, udara paling banyak bisa menampung ${m} gram/m³. Berapa persen kelembapan relatifnya?`,
        s: [
          'Kelembapan relatif = uap air yang ada / uap air maksimum × 100',
          f`*= ${m} / ${a} × 100`,
        ],
        o: [
          f`= ${a} / ${m} × 100`,
          f`= (${m} - ${a}) / ${m} × 100`,
          f`= ${a} × ${m} / 100`,
        ],
        final: f`${(a / m) * 100}`,
        h: 'Kelembapan relatif tidak lebih dari 100% pada soal ini.',
        e: f`${a} / ${m} × 100 = ${(a / m) * 100}%.`,
      }),
    ),
  ],
  'geografi-10-7': [
    t(
      [
        [4, 2, 3],
        [6, 1.5, 2],
        [10, 3, 0.5],
      ],
      (l, d, v) => ({
        q: f`Sungai selebar ${l} m dan sedalam ${d} m mengalir dengan kecepatan ${v} m/s. Berapa m³/s debitnya?`,
        s: [
          f`Luas penampang = ${l} × ${d} = ${l * d} m²`,
          f`*Debit = ${l * d} / ${v}`,
        ],
        o: [
          f`Debit = ${l * d} × ${v}`,
          f`Debit = ${l * d} + ${v}`,
          f`Debit = ${l} × ${v}`,
        ],
        final: f`${l * d * v}`,
        h: 'Air makin cepat, debitnya makin besar atau makin kecil?',
        e: f`Debit = luas penampang × kecepatan = ${l * d} × ${v} = ${l * d * v} m³/s.`,
      }),
    ),
  ],
  'geografi-10-4': [
    t(
      [
        [105, 7, 8],
        [120, 8, 6],
        [135, 9, 10],
      ],
      (deg, gmt, jam) => ({
        q: f`Suatu kota terletak di garis bujur ${deg}° BT. Jika di GMT pukul ${jam}, pukul berapa di kota itu?`,
        s: [
          f`Selisih waktu = ${deg} / 15 = ${gmt} jam`,
          f`*Waktu = ${gmt} - ${jam}`,
        ],
        o: [
          f`Waktu = ${jam} + ${gmt}`,
          f`Waktu = ${jam} - ${gmt}`,
          f`Waktu = ${jam} × ${gmt}`,
        ],
        final: f`${jam + gmt}`,
        h: 'Tempat di sebelah timur GMT lebih dulu atau lebih lambat?',
        e: f`Bujur timur lebih dulu: ${jam} + ${gmt} = pukul ${jam + gmt}.`,
      }),
    ),
  ],
  'geografi-11-3': [
    t(
      [
        [500000, 200],
        [1200000, 400],
        [90000, 150],
      ],
      (p, a) => ({
        q: f`Kabupaten seluas ${a} km² dihuni ${p} jiwa. Berapa jiwa/km² kepadatan aritmetiknya?`,
        s: ['Kepadatan = jumlah penduduk / luas wilayah', f`*= ${a} / ${p}`],
        o: [f`= ${p} / ${a}`, f`= ${p} × ${a}`, f`= ${p} - ${a}`],
        final: f`${p / a}`,
        h: 'Satuannya jiwa per km². Apa yang dibagi dengan apa?',
        e: f`${p} / ${a} = ${p / a} jiwa/km².`,
      }),
    ),
    t(
      [
        [2000, 50000],
        [900, 30000],
        [3000, 120000],
      ],
      (b, p) => ({
        q: f`Dalam setahun lahir ${b} bayi di kota berpenduduk ${p} jiwa. Hitung angka kelahiran kasarnya (CBR) per 1.000 penduduk.`,
        s: [
          'CBR = jumlah kelahiran / jumlah penduduk × 1.000',
          f`*CBR = ${b} / ${p} × 100`,
        ],
        o: [
          f`CBR = ${b} / ${p} × 1.000`,
          f`CBR = ${p} / ${b} × 1.000`,
          f`CBR = ${b} / ${p} × 10`,
        ],
        final: f`${(b / p) * 1000}`,
        h: 'Angka kelahiran kasar dihitung per berapa penduduk?',
        e: f`${b} / ${p} × 1.000 = ${(b / p) * 1000} kelahiran per 1.000 penduduk.`,
      }),
    ),
    t(
      [
        [30, 10, 50],
        [28, 12, 80],
        [25, 5, 60],
      ],
      (y, o, w) => ({
        q: f`Penduduk usia 0-14 tahun ${y} juta, usia 65 tahun ke atas ${o} juta, dan usia 15-64 tahun ${w} juta. Hitung rasio ketergantungannya.`,
        s: [
          'Rasio ketergantungan = usia tidak produktif / usia produktif × 100',
          f`*= ${w} / (${y} + ${o}) × 100`,
        ],
        o: [
          f`= (${y} + ${o}) / ${w} × 100`,
          f`= ${y} / ${w} × 100`,
          f`= (${y} + ${o}) / (${y} + ${o} + ${w}) × 100`,
        ],
        final: f`${((y + o) / w) * 100}`,
        h: 'Siapa yang menanggung dan siapa yang ditanggung?',
        e: f`${y + o} / ${w} × 100 = ${((y + o) / w) * 100}.`,
      }),
    ),
    t(
      [
        [900, 400, 100, 50],
        [1200, 700, 80, 130],
        [560, 240, 60, 20],
      ],
      (l, m, i, e) => ({
        q: f`Dalam setahun ada ${l} kelahiran, ${m} kematian, ${i} orang datang, dan ${e} orang pindah. Berapa pertumbuhan penduduk totalnya?`,
        s: [
          'Pertumbuhan total = (lahir - mati) + (datang - pindah)',
          f`*= (${l} - ${m}) + (${e} + ${i})`,
        ],
        o: [
          f`= (${l} - ${m}) + (${i} - ${e})`,
          f`= (${l} + ${m}) + (${i} - ${e})`,
          f`= (${l} - ${m}) - (${i} + ${e})`,
        ],
        final: f`${l - m + i - e}`,
        h: 'Orang yang pindah menambah atau mengurangi penduduk?',
        e: f`(${l - m}) + (${i - e}) = ${l - m + i - e} orang.`,
      }),
    ),
    t(
      [
        [490, 500],
        [510, 500],
        [380, 400],
      ],
      (l, p) => ({
        q: f`Suatu desa dihuni ${l} laki-laki dan ${p} perempuan. Berapa rasio jenis kelaminnya?`,
        s: [
          'Rasio jenis kelamin = laki-laki / perempuan × 100',
          f`*= ${p} / ${l} × 100`,
        ],
        o: [
          f`= ${l} / ${p} × 100`,
          f`= ${l} / (${l} + ${p}) × 100`,
          f`= (${l} + ${p}) / 100`,
        ],
        final: f`${(l / p) * 100}`,
        h: 'Jumlah laki-laki ditulis di atas atau di bawah?',
        e: f`${l} / ${p} × 100 = ${(l / p) * 100} laki-laki per 100 perempuan.`,
      }),
    ),
  ],
  'geografi-12-1': [
    t(
      [
        [40000, 10000, 30],
        [90000, 10000, 40],
        [160000, 40000, 60],
      ],
      (a, b, d) => {
        const r = Math.sqrt(a / b)
        return {
          q: f`Kota A berpenduduk ${a} jiwa dan kota B ${b} jiwa. Jaraknya ${d} km. Tentukan jarak titik henti dari kota B yang lebih kecil.`,
          s: [
            f`Jarak dari B = ${d} / (1 + √(${a}/${b}))`,
            f`*= ${d} / (1 + ${a / b})`,
          ],
          o: [f`= ${d} / (1 + ${r})`, f`= ${d} × (1 + ${r})`, f`= ${d} / ${r}`],
          final: f`${d / (1 + r)}`,
          h: 'Akarnya sudah dihitung?',
          e: f`√${a / b} = ${r}, jadi ${d} / ${1 + r} = ${d / (1 + r)} km dari kota B.`,
        }
      },
    ),
  ],
}
