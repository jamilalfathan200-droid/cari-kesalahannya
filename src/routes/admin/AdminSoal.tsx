import {
  CheckIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  TrashIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AiBadge } from '@/components/patterns/ai'
import { ChoiceGroup, FieldError } from '@/components/patterns/form'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { ItemPlayer } from '@/components/player/ItemPlayer'
import { OrderCards } from '@/components/player/OrderCards'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dots } from '@/components/ui/dots'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { chapters } from '@/data/chapters'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'
import { AiError, draftWithAi } from '@/lib/ai'
import { reviewItem, saveItem, useAdminItem } from '@/lib/queries'
import { useProfile } from '@/lib/session'
import { live } from '@/lib/supabase'
import {
  difficultyLabels,
  itemStatusLabels,
  itemTypeLabels,
  segmentUnitLabels,
} from '@/lib/labels'
import {
  checkMethodsFor,
  emptyDraft,
  isTapType,
  itemToDraft,
  MAX_SEGMENTS,
  validateItem,
  type ItemDraft,
  type ItemField,
} from '@/lib/schemas/item'
import { cn } from '@/lib/utils'
import type { CheckMethod, Item, ItemType } from '@/types/domain'

// PRD F-09: the admin writes or fixes an item and sees it exactly as a student
// would before approving it. Rules live in src/lib/schemas/item.ts.

const typeOptions: { value: ItemType; label: string }[] = [
  { value: 'step_error', label: 'Langkah salah' },
  { value: 'sentence_error', label: 'Kalimat salah' },
  { value: 'code_error', label: 'Kode salah' },
  { value: 'order_error', label: 'Urutan salah' },
  { value: 'multiple_choice', label: 'Pilihan ganda' },
]

const methodLabels: Record<CheckMethod, string> = {
  math: 'Hitungan',
  accepted_list: 'Daftar jawaban',
  choice: 'Persis sama',
  order: 'Urutan',
}

const methodHints: Record<CheckMethod, string> = {
  math: 'Jawaban dengan nilai sama diterima, misalnya 13 - 5 dan 8, atau 72 km/jam dan 20 m/s.',
  accepted_list:
    'Cocok dengan jawaban benar atau daftar jawaban lain. Huruf besar-kecil dan spasi diabaikan.',
  choice: 'Harus persis sama dengan jawaban benar, termasuk huruf besar.',
  order: 'Urutan kartu harus sama persis dengan urutan benar.',
}

const fieldLabels: Record<ItemField, string> = {
  chapter_id: 'Bab',
  item_type: 'Jenis soal',
  check_method: 'Cara periksa',
  difficulty: 'Tingkat',
  prompt: 'Soal',
  segments: 'Kartu',
  wrong_index: 'Bagian yang salah',
  correct_segment: 'Jawaban benar',
  wrong_options: 'Pilihan salah',
  accepted_answers: 'Jawaban lain',
  correct_order: 'Urutan benar',
  final_answer: 'Jawaban akhir',
  mistake_type_id: 'Jenis kesalahan',
  hint_1: 'Petunjuk 1',
  hint_2: 'Petunjuk 2',
  explanation: 'Pembahasan',
}

// Same order as the form, so the first error gets focus.
const order = Object.keys(fieldLabels) as ItemField[]

const fieldId = (f: ItemField) =>
  f === 'wrong_options' ? 'field-wrong_options-0' : `field-${f}`

const textareaClass =
  'border-input bg-field placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring aria-invalid:border-destructive mt-2 w-full rounded-[14px] border px-4 py-3 text-base outline-none focus-visible:ring-[3px]'

type Errors = Partial<Record<ItemField, string>>

export function AdminSoalBaru() {
  return (
    <>
      <h2 className="text-lg font-semibold">Soal baru</h2>
      <ItemForm initial={emptyDraft()} />
    </>
  )
}

export default function AdminSoal() {
  const { id } = useParams()
  const data = useAdminItem(id ?? '')
  if (data.state === 'loading') return <LoadingState />
  if (data.state === 'error')
    return <LoadFailed title="Soal belum bisa dimuat" onRetry={data.retry} />
  const item = data.data
  if (!item) {
    return (
      <EmptyState
        title="Soal tidak ditemukan"
        icon={MagnifyingGlassIcon}
        action={
          <Button asChild variant="outline">
            <Link to="/admin">Ke antrean</Link>
          </Button>
        }
      >
        Alamat ini tidak cocok dengan soal mana pun.
      </EmptyState>
    )
  }
  const status = item.status
  return (
    <>
      <h2 className="text-lg font-semibold">
        {status === 'draft' ? 'Periksa soal' : 'Ubah soal'}
      </h2>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Badge variant={status === 'draft' ? 'default' : 'muted'}>
          {itemStatusLabels[status]}
        </Badge>
        {item.created_by === 'ai' ? (
          <AiBadge />
        ) : (
          <Badge variant="muted">Dibuat admin</Badge>
        )}
      </div>
      {status === 'draft' && item.created_by === 'ai' && (
        <p className="text-muted-foreground mt-2 text-sm">
          Buka Pratinjau dan kerjakan soalnya dulu. Setujui hanya kalau
          kesalahan, perbaikan, dan petunjuknya benar.
        </p>
      )}
      <ItemForm key={item.id} initial={itemToDraft(item)} item={item} />
    </>
  )
}

function ItemForm({ initial, item }: { initial: ItemDraft; item?: Item }) {
  const navigate = useNavigate()
  const profile = useProfile()
  const [draft, setDraft] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [subjectId, setSubjectId] = useState(
    () => chapters.find((c) => c.id === initial.chapter_id)?.subject_id ?? '',
  )
  const [errors, setErrors] = useState<Errors>({})
  const [tab, setTab] = useState('isian')
  const [saved, setSaved] = useState('')

  const set = (patch: Partial<ItemDraft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setSaved('')
    setFailed(false)
    setErrors((e) => {
      const next = { ...e }
      for (const k of Object.keys(patch)) delete next[k as ItemField]
      return next
    })
  }

  /** Shows the errors on the form tab and focuses the first one. */
  function check() {
    const r = validateItem(draft)
    if (r.ok) return r
    setErrors(r.errors)
    setTab('isian')
    const first = order.find((f) => r.errors[f])
    // Bab and jenis kesalahan stay disabled until a subject is picked.
    const target =
      !subjectId && (first === 'chapter_id' || first === 'mistake_type_id')
        ? 'field-subject'
        : first && fieldId(first)
    // The form tab mounts on the next frame when coming from the preview.
    requestAnimationFrame(
      () => target && document.getElementById(target)?.focus(),
    )
    return null
  }

  /** Runs a database write; on failure the form says so and keeps the draft. */
  async function run(write: () => Promise<void>) {
    setBusy(true)
    setFailed(false)
    try {
      await write()
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  function save(e: FormEvent) {
    e.preventDefault()
    const r = check()
    if (!r) return
    void run(async () => {
      await saveItem(r.data, item?.id)
      if (!live) {
        setSaved(
          item
            ? 'Perubahan tersimpan. Prototipe: belum benar-benar disimpan.'
            : 'Tersimpan sebagai draf. Prototipe: belum benar-benar disimpan.',
        )
      } else if (item) {
        setSaved('Perubahan tersimpan.')
      } else {
        // A new draft leaves the form, so a second tap cannot save it twice.
        navigate('/admin', {
          state: { message: 'Soal baru tersimpan sebagai draf.' },
        })
      }
    })
  }

  function review(next: 'approved' | 'rejected') {
    // A rejected item may stay broken; an approved one must pass every rule.
    const r = next === 'approved' ? check() : null
    if (next === 'approved' && !r) return
    if (!item) return
    void run(async () => {
      // Approving also keeps the edits made on this page.
      if (r) await saveItem(r.data, item.id)
      await reviewItem(item, next, profile)
      navigate('/admin', {
        state: {
          message: `Soal ${next === 'approved' ? 'disetujui' : 'ditolak'}.${live ? '' : ' Prototipe: belum tersimpan.'}`,
        },
      })
    })
  }

  const subjectMistakes = mistakeTypes.filter((m) => m.subject_id === subjectId)
  const subjectChapters = chapters.filter((c) => c.subject_id === subjectId)

  return (
    <Tabs value={tab} onValueChange={setTab} className="mt-5">
      <TabsList aria-label="Bagian formulir">
        <TabsTrigger value="isian">Isian</TabsTrigger>
        <TabsTrigger value="pratinjau">Pratinjau</TabsTrigger>
      </TabsList>

      <TabsContent value="isian">
        <form noValidate onSubmit={save} className="mt-2 space-y-7">
          <Group title="Tempat soal">
            <FormSelect
              id="field-subject"
              label="Mapel"
              value={subjectId}
              placeholder="Pilih mapel"
              options={subjects.map((s) => ({ value: s.id, label: s.name }))}
              onChange={(v) => {
                setSubjectId(v)
                // Chapter and mistake type belong to one subject.
                set({ chapter_id: '', mistake_type_id: '' })
              }}
            />
            <FormSelect
              id="field-chapter_id"
              label="Bab"
              value={draft.chapter_id}
              placeholder={subjectId ? 'Pilih bab' : 'Pilih mapel dulu'}
              disabled={!subjectId}
              options={subjectChapters.map((c) => ({
                value: c.id,
                label: `${c.level} ${c.grade} · ${c.title}`,
              }))}
              onChange={(chapter_id) => set({ chapter_id })}
              error={errors.chapter_id}
            />
            <FormSelect
              id="field-mistake_type_id"
              label="Jenis kesalahan"
              value={draft.mistake_type_id}
              placeholder={
                subjectId ? 'Pilih jenis kesalahan' : 'Pilih mapel dulu'
              }
              disabled={!subjectId}
              options={subjectMistakes.map((m) => ({
                value: m.id,
                label: m.label_id,
              }))}
              onChange={(mistake_type_id) => set({ mistake_type_id })}
              error={errors.mistake_type_id}
            />
          </Group>

          <Group title="Bentuk soal">
            <ChoiceGroup<ItemType>
              name="item_type"
              legend="Jenis soal"
              type="radio"
              options={typeOptions}
              value={[draft.item_type]}
              onChange={([t]) => set(changeType(draft, t))}
            />
            <ChoiceGroup<CheckMethod>
              name="check_method"
              legend="Cara periksa perbaikan"
              hint={methodHints[draft.check_method]}
              type="radio"
              options={checkMethodsFor[draft.item_type].map((m) => ({
                value: m,
                label: methodLabels[m],
              }))}
              value={[draft.check_method]}
              onChange={([check_method]) => set({ check_method })}
              error={errors.check_method}
            />
            <ChoiceGroup<number>
              name="difficulty"
              legend="Tingkat"
              type="radio"
              options={([1, 2, 3] as const).map((d) => ({
                value: d,
                label: difficultyLabels[d],
              }))}
              value={[draft.difficulty]}
              onChange={([d]) => set({ difficulty: d as Item['difficulty'] })}
            />
          </Group>

          {!item && (
            <AiDraft chapterId={draft.chapter_id} itemType={draft.item_type} />
          )}

          <Group title="Isi soal">
            <TextField
              name="prompt"
              label="Soal"
              hint="Pertanyaan atau perintah di atas kartu."
              multiline
              value={draft.prompt}
              onChange={(prompt) => set({ prompt })}
              error={errors.prompt}
            />
            <SegmentsEditor draft={draft} set={set} errors={errors} />
            <AnswerFields draft={draft} set={set} errors={errors} />
          </Group>

          <Group title="Bantuan untuk siswa">
            <TextField
              name="hint_1"
              label="Petunjuk 1"
              hint="Menunjuk letaknya, misalnya: Coba cek lagi langkah ke-2."
              value={draft.hint_1}
              onChange={(hint_1) => set({ hint_1 })}
              error={errors.hint_1}
            />
            <TextField
              name="hint_2"
              label="Petunjuk 2"
              hint="Pertanyaan yang menuntun, tanpa memberi jawabannya."
              multiline
              value={draft.hint_2}
              onChange={(hint_2) => set({ hint_2 })}
              error={errors.hint_2}
            />
            <TextField
              name="explanation"
              label="Pembahasan"
              hint="Muncul di ringkasan setelah soal selesai."
              multiline
              value={draft.explanation}
              onChange={(explanation) => set({ explanation })}
              error={errors.explanation}
            />
          </Group>

          <div className="border-t pt-5">
            <p role="status" className="min-h-6 text-sm">
              {saved ? (
                <span className="text-success flex items-center gap-1.5 font-medium">
                  <CheckIcon
                    aria-hidden="true"
                    className="size-4"
                    weight="bold"
                  />
                  {saved}
                </span>
              ) : failed ? (
                <span className="text-destructive flex items-center gap-1.5">
                  <WarningCircleIcon aria-hidden="true" className="size-4" />
                  Belum tersimpan. Periksa internetmu, lalu coba lagi.
                </span>
              ) : Object.keys(errors).length > 0 ? (
                <span className="text-destructive flex items-center gap-1.5">
                  <WarningCircleIcon aria-hidden="true" className="size-4" />
                  Ada {Object.keys(errors).length} isian yang perlu diperbaiki.
                </span>
              ) : null}
            </p>
            <div className="mt-2 flex flex-col gap-2">
              <Button
                type="submit"
                variant={item ? 'outline' : 'default'}
                disabled={busy}
              >
                {item ? 'Simpan perubahan' : 'Simpan sebagai draf'}
              </Button>
              {item && item.status === 'draft' && (
                <>
                  <Button
                    type="button"
                    onClick={() => review('approved')}
                    disabled={busy}
                  >
                    Setujui
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => review('rejected')}
                    disabled={busy}
                  >
                    Tolak
                  </Button>
                </>
              )}
            </div>
          </div>
        </form>
      </TabsContent>

      <TabsContent value="pratinjau">
        <Preview draft={draft} onFix={check} />
      </TabsContent>
    </Tabs>
  )
}

/** Switching type keeps what still fits and resets what does not. */
function changeType(d: ItemDraft, t: ItemType): Partial<ItemDraft> {
  const methods = checkMethodsFor[t]
  const segments =
    t === 'multiple_choice'
      ? [d.segments[0] ?? '']
      : d.segments.length >= 3
        ? d.segments
        : [...d.segments, '', ''].slice(0, 3)
  return {
    item_type: t,
    check_method: methods.includes(d.check_method)
      ? d.check_method
      : methods[0],
    segments,
    wrong_index:
      isTapType(t) && d.wrong_index !== null && d.wrong_index < segments.length
        ? d.wrong_index
        : null,
    correct_order: segments.map((_, i) => i),
  }
}

type PartProps = {
  draft: ItemDraft
  set: (patch: Partial<ItemDraft>) => void
  errors: Errors
}

function SegmentsEditor({ draft, set, errors }: PartProps) {
  const t = draft.item_type
  if (t === 'multiple_choice') {
    return (
      <TextField
        name="segments"
        label="Pernyataan siswa yang salah"
        hint="Kalimat keliru yang dibahas soal ini. Tidak tampil sebagai pilihan."
        multiline
        value={draft.segments[0] ?? ''}
        onChange={(s) => set({ segments: [s] })}
        error={errors.segments}
      />
    )
  }
  const unit = segmentUnitLabels[t] ?? 'Bagian'
  const min = t === 'order_error' ? 3 : 2
  const code = t === 'code_error'
  const hintId = 'segments-hint'

  function update(i: number, text: string) {
    set({ segments: draft.segments.map((s, n) => (n === i ? text : s)) })
  }
  function remove(i: number) {
    const segments = draft.segments.filter((_, n) => n !== i)
    const w = draft.wrong_index
    set({
      segments,
      wrong_index: w === null || w === i ? null : w > i ? w - 1 : w,
      correct_order: segments.map((_, n) => n),
    })
  }
  function add() {
    set({
      segments: [...draft.segments, ''],
      correct_order: [...draft.correct_order, draft.segments.length],
    })
  }

  return (
    <fieldset
      aria-describedby={[hintId, errors.segments && 'segments-error']
        .filter(Boolean)
        .join(' ')}
    >
      <legend className="font-medium">
        {t === 'order_error' ? 'Kartu' : `${unit} jawaban`}
      </legend>
      <p id={hintId} className="text-muted-foreground text-sm">
        {t === 'order_error'
          ? 'Tulis dalam urutan yang dilihat siswa (urutan yang salah).'
          : `Tulis jawaban lengkap dengan satu ${unit.toLowerCase()} yang salah.`}
      </p>
      <ol className="mt-2 flex flex-col gap-2">
        {draft.segments.map((s, i) => {
          const id = i === 0 ? 'field-segments' : `segment-${i}`
          const label = `${t === 'order_error' ? 'Kartu' : unit} ${i + 1}`
          return (
            <li key={i} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="bg-muted mt-2.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold"
              >
                {i + 1}
              </span>
              <Label htmlFor={id} className="sr-only">
                {label}
              </Label>
              {t === 'sentence_error' ? (
                <textarea
                  id={id}
                  rows={2}
                  value={s}
                  onChange={(e) => update(i, e.target.value)}
                  aria-invalid={errors.segments && !s.trim() ? true : undefined}
                  className={cn(textareaClass, 'mt-0 min-w-0 flex-1')}
                />
              ) : (
                <Input
                  id={id}
                  value={s}
                  spellCheck={!code}
                  autoCapitalize={code ? 'off' : undefined}
                  onChange={(e) => update(i, e.target.value)}
                  aria-invalid={errors.segments && !s.trim() ? true : undefined}
                  className={cn('min-w-0 flex-1', code && 'font-mono')}
                />
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Hapus ${label.toLowerCase()}`}
                disabled={draft.segments.length <= min}
                onClick={() => remove(i)}
              >
                <TrashIcon />
              </Button>
            </li>
          )
        })}
      </ol>
      {errors.segments && (
        <FieldError id="segments-error">{errors.segments}</FieldError>
      )}
      {draft.segments.length < MAX_SEGMENTS && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={add}
        >
          <PlusIcon />
          Tambah {t === 'order_error' ? 'kartu' : unit.toLowerCase()}
        </Button>
      )}

      {isTapType(t) && (
        <div className="mt-5">
          <ChoiceGroup<number>
            name="wrong_index"
            legend={`${unit} yang salah`}
            type="radio"
            options={draft.segments.map((_, i) => ({
              value: i,
              label: `${unit} ${i + 1}`,
            }))}
            value={draft.wrong_index === null ? [] : [draft.wrong_index]}
            onChange={([wrong_index]) => set({ wrong_index })}
            error={errors.wrong_index}
          />
        </div>
      )}
    </fieldset>
  )
}

function AnswerFields({ draft, set, errors }: PartProps) {
  const t = draft.item_type
  if (t === 'order_error') {
    const filled = draft.segments.every((s) => s.trim())
    return (
      <div>
        <p className="font-medium">Urutan benar</p>
        <p id="correct_order-hint" className="text-muted-foreground text-sm">
          Geser kartu atau pakai tombol panah sampai urutannya benar.
        </p>
        <div
          id="field-correct_order"
          tabIndex={-1}
          aria-describedby={
            errors.correct_order ? 'correct_order-error' : undefined
          }
          className="mt-2 rounded-[20px] outline-none"
        >
          {filled ? (
            <OrderCards
              segments={draft.segments}
              order={draft.correct_order}
              onChange={(correct_order) => set({ correct_order })}
            />
          ) : (
            <p className="bg-muted rounded-[14px] p-3 text-sm">
              Isi semua kartu dulu, lalu susun urutannya di sini.
            </p>
          )}
        </div>
        {errors.correct_order && (
          <FieldError id="correct_order-error">
            {errors.correct_order}
          </FieldError>
        )}
      </div>
    )
  }
  const choice = t === 'multiple_choice'
  const optionsId = 'wrong_options-hint'
  return (
    <>
      <TextField
        name="correct_segment"
        label={choice ? 'Pernyataan yang benar' : 'Perbaikan yang benar'}
        hint={
          choice
            ? 'Jawaban yang harus dipilih siswa.'
            : 'Pengganti bagian yang salah. Juga jadi salah satu pilihan perbaikan.'
        }
        mono={t === 'code_error'}
        value={draft.correct_segment}
        onChange={(correct_segment) => set({ correct_segment })}
        error={errors.correct_segment}
      />
      <fieldset
        aria-describedby={[
          optionsId,
          errors.wrong_options && 'wrong_options-error',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <legend className="font-medium">Pilihan salah</legend>
        <p id={optionsId} className="text-muted-foreground text-sm">
          {choice
            ? 'Dua pilihan lain yang keliru tapi masuk akal.'
            : 'Muncul bersama perbaikan yang benar kalau siswa memilih, bukan mengetik.'}
        </p>
        {[0, 1].map((n) => (
          <div key={n} className="mt-2">
            <Label htmlFor={`field-wrong_options-${n}`} className="sr-only">
              Pilihan salah {n + 1}
            </Label>
            <Input
              id={`field-wrong_options-${n}`}
              placeholder={`Pilihan salah ${n + 1}`}
              value={draft.wrong_options[n]}
              className={cn(t === 'code_error' && 'font-mono')}
              aria-invalid={errors.wrong_options ? true : undefined}
              onChange={(e) => {
                const wrong_options: [string, string] = [...draft.wrong_options]
                wrong_options[n] = e.target.value
                set({ wrong_options })
              }}
            />
          </div>
        ))}
        {errors.wrong_options && (
          <FieldError id="wrong_options-error">
            {errors.wrong_options}
          </FieldError>
        )}
      </fieldset>
      {isTapType(t) && draft.check_method !== 'choice' && (
        <TextField
          name="accepted_answers"
          label="Jawaban lain yang diterima (boleh kosong)"
          hint="Satu jawaban per baris. Dipakai saat siswa mengetik perbaikannya sendiri."
          multiline
          mono={t === 'code_error'}
          value={draft.accepted_answers}
          onChange={(accepted_answers) => set({ accepted_answers })}
        />
      )}
      <TextField
        name="final_answer"
        label="Jawaban akhir (boleh kosong)"
        hint="Ditanyakan setelah perbaikan benar, misalnya nilai x atau hasil hitungan."
        value={draft.final_answer}
        onChange={(final_answer) => set({ final_answer })}
        error={errors.final_answer}
      />
    </>
  )
}

function Preview({ draft, onFix }: { draft: ItemDraft; onFix: () => void }) {
  const [run, setRun] = useState(0)
  const r = validateItem(draft)
  if (!r.ok) {
    const missing = order.filter((f) => r.errors[f]).map((f) => fieldLabels[f])
    return (
      <EmptyState
        title="Pratinjau belum bisa ditampilkan"
        icon={WarningCircleIcon}
        action={<Button onClick={onFix}>Lengkapi isian</Button>}
      >
        Masih perlu diisi atau diperbaiki: {missing.join(', ')}.
      </EmptyState>
    )
  }
  const chapter = chapters.find((c) => c.id === r.data.chapter_id)
  const subject = subjects.find((s) => s.id === chapter?.subject_id)
  const mistake = mistakeTypes.find((m) => m.id === r.data.mistake_type_id)
  if (!subject) return null
  return (
    <div className="pb-32">
      <p className="text-muted-foreground text-sm">
        Seperti yang dilihat siswa. Coba kerjakan sampai ringkasan.
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="muted">{itemTypeLabels[r.data.item_type]}</Badge>
        <Badge variant="muted">{difficultyLabels[r.data.difficulty]}</Badge>
      </div>
      <div className="bg-background mt-3 rounded-[20px] border border-dashed p-4">
        <ItemPlayer
          // A new run whenever the content changes or "Ulangi" is pressed.
          key={`${run}:${JSON.stringify(r.data)}`}
          item={{ ...r.data, id: null }}
          subject={subject.slug}
          mistake={mistake}
          nextLabel="Ulangi pratinjau"
          onDone={() => {}}
          onNext={() => setRun((n) => n + 1)}
        />
      </div>
    </div>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-6">
      <h3 className="border-b pb-2 text-base font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function TextField({
  name,
  label,
  hint,
  value,
  onChange,
  error,
  multiline,
  mono,
}: {
  name: ItemField
  label: string
  hint?: string
  value: string
  onChange: (v: string) => void
  error?: string
  multiline?: boolean
  mono?: boolean
}) {
  const id = `field-${name}`
  const describedBy =
    [hint && `${name}-hint`, error && `${name}-error`]
      .filter(Boolean)
      .join(' ') || undefined
  const shared = {
    id,
    value,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  }
  return (
    <div>
      <Label htmlFor={id} className="text-base">
        {label}
      </Label>
      {hint && (
        <p id={`${name}-hint`} className="text-muted-foreground text-sm">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea
          {...shared}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
          className={cn(textareaClass, mono && 'font-mono')}
        />
      ) : (
        <Input
          {...shared}
          onChange={(e) => onChange(e.target.value)}
          className={cn('mt-2', mono && 'font-mono')}
        />
      )}
      {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
    </div>
  )
}

function FormSelect({
  id,
  label,
  value,
  placeholder,
  options,
  onChange,
  error,
  disabled,
}: {
  id: string
  label: string
  value: string
  placeholder: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
  error?: string
  disabled?: boolean
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-base">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          id={id}
          className="mt-2 w-full"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  )
}

/** F-09: the AI writes 3 drafts for the chosen chapter and item type; they wait in the queue for review. */
function AiDraft({
  chapterId,
  itemType,
}: {
  chapterId: string
  itemType: ItemType
}) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function draft() {
    if (!chapterId) {
      setError('Pilih mapel, bab, dan jenis soal di atas dulu.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const { created } = await draftWithAi(chapterId, itemType)
      navigate('/admin', {
        state: {
          message:
            created > 0
              ? `${created} draf dari AI tersimpan. Periksa sebelum disetujui.`
              : 'AI belum menghasilkan draf yang lolos aturan. Coba lagi.',
        },
      })
    } catch (e) {
      setError(
        e instanceof AiError ? e.message : 'Ada gangguan. Coba lagi, ya.',
      )
      setBusy(false)
    }
  }

  return (
    <div className="bg-muted rounded-[20px] p-4">
      <Button
        type="button"
        variant="outline"
        disabled={!live || busy}
        aria-describedby="ai-note"
        onClick={() => void draft()}
      >
        {busy ? <Dots>AI sedang menulis</Dots> : 'Buat draf dengan AI'}
      </Button>
      <p id="ai-note" className="text-muted-foreground mt-2 text-sm">
        {live
          ? 'AI menulis 3 draf untuk bab dan jenis soal di atas. Draf tidak tampil ke siswa sebelum disetujui. Atau tulis soalnya sendiri di bawah.'
          : 'Prototipe: AI belum tersambung. Tulis soalnya sendiri di bawah.'}
      </p>
      {error && (
        <div role="alert">
          <FieldError id="ai-error">{error}</FieldError>
        </div>
      )}
    </div>
  )
}
