import { deleteAccount } from '../_shared/account.ts'
import { requireAuthId, serviceClient } from '../_shared/auth.ts'
import { handler } from '../_shared/cors.ts'

// F-10 "Hapus semua dataku" in Pengaturan: the signed-in student deletes themself.

Deno.serve(
  handler(async (_body, req) => {
    const db = serviceClient()
    await deleteAccount(db, await requireAuthId(req, db))
    return { ok: true }
  }),
)
