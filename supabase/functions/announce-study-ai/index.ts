import { requireUser, serviceClient } from '../_shared/auth.ts'
import { handler, HttpError } from '../_shared/cors.ts'
import { emailOff, sendEmail, studyAiNotice } from '../_shared/email.ts'

// T-68: tells the parents of existing students about "Rangkum materi" and
// "Tanya tutor", which opens both for that student. The admin starts it, and
// presses again while some are left.

/** Per press: stays inside Resend's free 100 emails a day and the function's time limit. */
const BATCH = 40
/** Resend allows two requests a second. */
const PAUSE_MS = 600

Deno.serve(
  handler(async (_body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    if (user.role !== 'admin') {
      throw new HttpError(403, 'forbidden', 'Khusus admin.')
    }
    const siteUrl = Deno.env.get('SITE_URL')
    if (!siteUrl) throw emailOff()

    // Parents who never got the first email get the new text with it (notify-parent).
    const waiting = () =>
      db
        .from('profiles')
        .select('id, nickname, parent_email, parent_token', { count: 'exact' })
        .is('study_ai_notice_at', null)
        .not('parent_notified_at', 'is', null)
        .order('created_at')
        .limit(BATCH)
    const { data, error } = await waiting()
    if (error) throw error

    let sent = 0
    for (const p of data) {
      if (sent > 0) await new Promise((r) => setTimeout(r, PAUSE_MS))
      try {
        await sendEmail(
          p.parent_email,
          studyAiNotice({
            nickname: p.nickname,
            siteUrl,
            token: p.parent_token,
          }),
        )
      } catch {
        // One bad address must not stop the others; it stays on the list.
        continue
      }
      const { error } = await db
        .from('profiles')
        .update({ study_ai_notice_at: new Date().toISOString() })
        .eq('id', p.id)
      if (error) throw error
      sent++
    }
    const { count } = await waiting()
    return { sent, left: count ?? 0 }
  }),
)
