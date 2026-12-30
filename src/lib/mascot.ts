// What the letter C on Beranda says, and how it moves while saying it. Every
// number comes from the student's own attempts.

export type Pose = 'wave' | 'point' | 'cheer' | 'think'
export type MascotLine = { text: string; pose: Pose }

export function mascotLines({
  nickname,
  done,
  target,
  due,
  streak,
  hour = new Date().getHours(),
}: {
  nickname: string
  done: number
  target: number
  /** Questions waiting in Ulangan Pintar. */
  due: number
  streak: number
  hour?: number
}): MascotLine[] {
  const late = hour >= 21 || hour < 4
  const review: MascotLine[] =
    due > 0
      ? [
          {
            text: `Masih ingat ${due} soal yang dulu keliru? Coba ulang, yuk.`,
            pose: 'think',
          },
        ]
      : []

  if (done >= target)
    return [
      { text: `Target hari ini tercapai. Hebat, ${nickname}!`, pose: 'cheer' },
      ...review,
      late
        ? { text: 'Sudah malam. Tidur dulu, sampai besok!', pose: 'wave' }
        : { text: 'Boleh istirahat. Besok kita lanjut, ya!', pose: 'wave' },
    ]
  if (done > 0)
    return [
      {
        text: `${done} soal beres. Tinggal ${target - done} lagi, ayo capai targetnya!`,
        pose: 'cheer',
      },
      ...review,
      { text: 'Lanjut, yuk. Mapelnya ada di bawah.', pose: 'point' },
      {
        text: 'Keliru itu biasa. Yang penting kamu tahu sebabnya.',
        pose: 'think',
      },
    ]
  return [
    late
      ? {
          text: `Hai, ${nickname}! Sudah malam. Satu soal saja, lalu tidur.`,
          pose: 'wave',
        }
      : {
          text: `Hai, ${nickname}! Ayo kerjakan tugas hari ini.`,
          pose: 'wave',
        },
    ...(streak > 0
      ? [
          {
            text: `Sudah ${streak} hari beruntun. Jangan sampai putus, ya!`,
            pose: 'cheer' as const,
          },
        ]
      : []),
    ...review,
    { text: 'Pilih satu mapel di bawah. Aku temani.', pose: 'point' },
    { text: `Targetnya ${target} soal. Kamu pasti bisa!`, pose: 'cheer' },
  ]
}
