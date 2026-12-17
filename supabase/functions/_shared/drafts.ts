import type { ItemDraft } from '../../../src/lib/schemas/item.ts'
import type { ItemType } from '../../../src/types/domain.ts'
import type { DraftReply } from './prompts.ts'
import { mistakeIdFor } from './tutor.ts'

/** The AI's item as the admin form's draft; null-safe so validateItem reports what is missing. */
export function toDraft(
  raw: DraftReply['items'][number],
  p: {
    chapterId: string
    itemType: ItemType
    types: { id: string; code: string }[]
  },
): ItemDraft {
  return {
    chapter_id: p.chapterId,
    item_type: p.itemType,
    check_method: raw.check_method as ItemDraft['check_method'],
    difficulty: raw.difficulty as ItemDraft['difficulty'],
    prompt: raw.prompt,
    segments: raw.segments,
    wrong_index: raw.wrong_index,
    correct_segment: raw.correct_segment,
    wrong_options: [raw.wrong_options[0] ?? '', raw.wrong_options[1] ?? ''],
    accepted_answers: raw.accepted_answers.join('\n'),
    correct_order: raw.correct_order,
    final_answer: raw.final_answer ?? '',
    mistake_type_id: mistakeIdFor(raw.mistake_type, p.types) ?? '',
    hint_1: raw.hint_1,
    hint_2: raw.hint_2,
    explanation: raw.explanation,
  }
}
