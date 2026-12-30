type Account = { role: string; study_ai_notice_at?: string | null }

/**
 * "Rangkum materi" and "Tanya tutor" (T-68) open for an account once its parent
 * was told about them, as Privasi promises. The pages and the Edge Functions
 * both ask here.
 */
export const mayUseStudyAi = (account: Account) =>
  account.role === 'admin' || Boolean(account.study_ai_notice_at)
