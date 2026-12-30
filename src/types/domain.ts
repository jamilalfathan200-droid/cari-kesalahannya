// Frontend shapes of the tables in docs/TECH-PLAN.md §3. Ids are uuid strings
// in the database; the prototype data in src/data uses readable ids instead.

export type Level = 'SMP' | 'SMA'
export type SmpGroup = 'IPA' | 'IPS'

export type SubjectSlug =
  | 'matematika'
  | 'fisika'
  | 'kimia'
  | 'biologi'
  | 'ekonomi'
  | 'geografi'
  | 'sosiologi'
  | 'bahasa-indonesia'
  | 'bahasa-inggris'
  | 'informatika'
  | 'matematika-lanjut'

export type Subject = {
  id: string
  slug: SubjectSlug
  name: string
  levels: Level[]
  smp_group: SmpGroup | null
  is_sma_elective: boolean
  /** Name of a CSS color token, e.g. "subject-matematika". */
  color: string
  /** Key of a Phosphor icon in SubjectIcon. */
  icon: string
  sort_order: number
}

export type Chapter = {
  id: string
  subject_id: string
  level: Level
  grade: number
  title: string
  sort_order: number
}

export type MistakeType = {
  id: string
  subject_id: string
  code: string
  label_id: string
  hint_rule: string
}

export type ItemType =
  | 'step_error'
  | 'sentence_error'
  | 'order_error'
  | 'code_error'
  | 'multiple_choice'

export type CheckMethod = 'math' | 'choice' | 'accepted_list' | 'order'

export type Item = {
  id: string
  chapter_id: string
  item_type: ItemType
  check_method: CheckMethod
  difficulty: 1 | 2 | 3
  prompt: string
  segments: string[]
  wrong_index: number | null
  correct_segment: string | null
  accepted_answers: string[]
  fix_options: string[] | null
  correct_order: number[] | null
  final_answer: string | null
  mistake_type_id: string
  hint_1: string
  hint_2: string
  explanation: string
  status: 'draft' | 'approved' | 'rejected'
  created_by: 'human' | 'ai'
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  updated_at: string
}

/** What the student's ItemPlayer needs; also built from stepping-stone JSON, which has no id. */
export type PlayableItem = Pick<
  Item,
  | 'item_type'
  | 'check_method'
  | 'prompt'
  | 'segments'
  | 'wrong_index'
  | 'correct_segment'
  | 'accepted_answers'
  | 'fix_options'
  | 'correct_order'
  | 'final_answer'
  | 'hint_1'
  | 'hint_2'
  | 'explanation'
> & { id: string | null; mistake_type_id: string | null }

export type Attempt = {
  id: string
  user_id: string
  item_id: string | null
  source: 'bank' | 'photo' | 'stepping_stone'
  subject_id: string
  chapter_id: string | null
  photo_session_id: string | null
  stepping_stone_set_id: string | null
  found_mistake: boolean
  wrong_taps: number
  fix_correct: boolean
  final_correct: boolean | null
  mistake_type_id: string | null
  created_at: string
}

export type Profile = {
  id: string
  nickname: string
  level: Level
  grade: number
  elective_subject_ids: string[]
  role: 'student' | 'admin'
  parent_email: string
  parent_token: string
  consent_at: string
  parent_notified_at: string | null
  /** When the parent was told about the study tools; without it they stay closed. */
  study_ai_notice_at: string | null
  created_at: string
}
