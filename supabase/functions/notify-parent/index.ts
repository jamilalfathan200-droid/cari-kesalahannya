import { requireAuthId, serviceClient } from '../_shared/auth.ts'
import { handler } from '../_shared/cors.ts'
import { emailOff, parentNotice, sendEmail } from '../_shared/email.ts'

// F-02: one email to the parent after onboarding. Sent once per profile;
// a failed send leaves parent_notified_at empty so the app can retry.

Deno.serve(
  handler(async (_body, req) => {
    const db = serviceClient()
    const id = await requireAuthId(req, db)
    const { data: profile } = await db
      .from('profiles')
      .select('nickname, parent_email, parent_token, parent_notified_at')
      .eq('id', id)
      .maybeSingle()
    if (!profile) return { ok: false }
    if (profile.parent_notified_at) return { ok: true }
    const siteUrl = Deno.env.get('SITE_URL')
    if (!siteUrl) throw emailOff()

    await sendEmail(
      profile.parent_email,
      parentNotice({
        nickname: profile.nickname,
        siteUrl,
        token: profile.parent_token,
      }),
    )
    const now = new Date().toISOString()
    const { error } = await db
      .from('profiles')
      // This email also names the study tools, so it opens them (T-68).
      .update({ parent_notified_at: now, study_ai_notice_at: now })
      .eq('id', id)
    if (error) throw error
    return { ok: true }
  }),
)
