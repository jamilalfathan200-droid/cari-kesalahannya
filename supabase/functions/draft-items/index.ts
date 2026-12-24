import { checkMethodsFor, validateItem } from '../../../src/lib/schemas/item.ts'
import { mathEqual } from '../../../src/lib/check/math.ts'
import type { ItemType } from '../../../src/types/domain.ts'
import { callAi } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { badRequest, handler, HttpError } from '../_shared/cors.ts'
import { aiConfig, assertAiAllowed, usageStore } from '../_shared/limits.ts'
import { toDraft } from '../_shared/drafts.ts'
import { draftPrompt, draftReply } from '../_shared/prompts.ts'

// F-09: "Buat draf dengan AI". Drafts pass the same rules as the admin form
// (validateItem) and land as status 'draft' for a human to review.

Deno.serve(
  handler(async (body, req) => {
    const db = serviceClient()
    const user = await requireUser(req, db)
    if (user.role !== 'admin') {
      throw new HttpError(403, 'forbidden', 'Khusus admin.')
    }
    const { chapter_id, item_type, n } = (body ?? {}) as Record<string, unknown>
    const count = Number(n)
    if (
      typeof chapter_id !== 'string' ||
      typeof item_type !== 'string' ||
      !(item_type in checkMethodsFor) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 10
    ) {
      throw badRequest()
    }
    const itemType = item_type as ItemType

    const { data: chapter } = await db
      .from('chapters')
      .select('id, title, level, grade, subject_id, subjects(name)')
      .eq('id', chapter_id)
      .maybeSingle()
    if (!chapter) throw badRequest()
    const { data: types } = await db
      .from('mistake_types')
      .select('id, code')
      .eq('subject_id', chapter.subject_id)

    await assertAiAllowed(usageStore(db), user.id, 'draft-items', aiConfig())
    const reply = await callAi({
      system: draftPrompt({
        n: count,
        itemType,
        checkMethods: checkMethodsFor[itemType],
        subject: (chapter.subjects as unknown as { name: string }).name,
        level: chapter.level,
        grade: chapter.grade,
        chapter: chapter.title,
        codes: (types ?? []).map((t) => t.code),
      }),
      parts: [{ type: 'text', text: `Buat ${count} soal.` }],
      schema: draftReply,
    })

    const rows = reply.items.flatMap((raw) => {
      const result = validateItem(
        toDraft(raw, { chapterId: chapter.id, itemType, types: types ?? [] }),
      )
      if (!result.ok) return []
      const final = result.data.final_answer
      // A math answer mathjs cannot read would never be marked right.
      if (
        result.data.check_method === 'math' &&
        final &&
        !mathEqual(final, final)
      ) {
        return []
      }
      return [{ ...result.data, status: 'draft', created_by: 'ai' }]
    })
    if (rows.length > 0) {
      const { error } = await db.from('items').insert(rows)
      if (error) throw error
    }
    return { created: rows.length, dropped: reply.items.length - rows.length }
  }),
)
