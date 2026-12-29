/**
 * "Rangkum halaman buku" and "Tanya tutor" (T-66, T-67) stay with the admin until
 * Cloudflare answers whether its AI may serve students under 18. Set this to
 * true to open both for everyone; the pages and the Edge Functions read it.
 */
export const STUDY_AI_OPEN: boolean = false

export const mayUseStudyAi = (role: string) => STUDY_AI_OPEN || role === 'admin'
