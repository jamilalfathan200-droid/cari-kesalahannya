import { encodeBase64 } from '@std/encoding/base64'
import type { Part } from './ai.ts'
import { badRequest } from './cors.ts'

const MAX_BYTES = 2 * 1024 * 1024 // as the homework-photos bucket

/** The uploaded photo, refused when it is too large or not a JPEG. */
export async function jpegBytes(file: File) {
  if (file.size > MAX_BYTES) throw badRequest()
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw badRequest()
  return bytes
}

export const toPart = (bytes: Uint8Array): Part => ({
  type: 'image_url',
  image_url: { url: `data:image/jpeg;base64,${encodeBase64(bytes)}` },
})
