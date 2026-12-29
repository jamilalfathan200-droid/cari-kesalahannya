// Photos are shrunk in the browser before upload (TECH-PLAN §3 Storage: JPEG,
// max 2 MB). Drawing onto a canvas and encoding again also drops EXIF data
// such as the location (PRD 10, UU PDP).

export const MAX_SIDE = 1600
export const JPEG_QUALITY = 0.7

/** Size that fits inside max x max, keeping the aspect ratio; never enlarges. */
export function fitSize(width: number, height: number, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height, 1))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export async function compressImage(file: Blob): Promise<Blob> {
  // 'from-image' turns phone photos upright using their EXIF orientation.
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  })
  const { width, height } = fitSize(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return canvasToJpeg(canvas)
}

export const canvasToJpeg = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('JPEG encode failed')),
      'image/jpeg',
      JPEG_QUALITY,
    ),
  )
