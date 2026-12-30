import type { MascotLine } from '@/lib/mascot'
import type { PlayerState } from './machine'

/** What the letter C says about the student's last answer; null while there is none. It never gives an answer away. */
export function coachLine(s: PlayerState, withFix: boolean): MascotLine | null {
  if (s.phase === 'find') {
    if (s.wrongTaps === 0) return null
    return s.wrongTaps === 1
      ? {
          text: 'Belum tepat, tidak apa-apa. Baca petunjuknya, yuk.',
          pose: 'think',
        }
      : {
          text: 'Ada satu petunjuk lagi di bawah. Pelan-pelan saja.',
          pose: 'point',
        }
  }
  if (s.phase === 'fix' && !s.fix) {
    if (!s.found)
      return {
        text: 'Tidak apa-apa. Baca dulu, lalu betulkan bagian itu.',
        pose: 'point',
      }
    return {
      text:
        s.wrongTaps === 0
          ? 'Langsung dapat! Sekarang betulkan bagian itu.'
          : 'Nah, itu dia! Sekarang betulkan bagian itu.',
      pose: 'cheer',
    }
  }
  if (s.phase === 'fix' || s.phase === 'review') {
    if (withFix ? s.fix?.correct : s.found)
      return { text: 'Mantap, begitu caranya!', pose: 'cheer' }
    return withFix
      ? { text: 'Bandingkan jawabanmu dengan yang benar.', pose: 'think' }
      : {
          text: 'Tidak apa-apa. Dari yang keliru kita jadi tahu.',
          pose: 'think',
        }
  }
  if (s.phase === 'final' && s.final)
    return s.final.correct
      ? { text: 'Selesai sampai akhir. Keren!', pose: 'cheer' }
      : { text: 'Belum pas. Cek lagi caranya di ringkasan, ya.', pose: 'think' }
  return null
}
