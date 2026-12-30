/** One part of an explanation: a chapter's own (src/data/materi) or a photographed page's. */
export type Section = {
  title: string
  text: string[]
  /** With a name it is a term and what it means. */
  points: { name?: string; text: string }[]
}
