import { canvasToJpeg, fitSize } from './image'

// PDFs are opened on the phone; only the page the student picks is sent, as a JPEG.
// pdf.js is large, so this file loads its parts when the first PDF is opened. The
// legacy build also runs on older phones.

/** pdf.js asks for these by file name: decoders for scanned pages, and fonts a PDF leaves out. */
const assets = import.meta.glob<string>(
  [
    '/node_modules/pdfjs-dist/wasm/{jbig2,openjpeg,qcms_bg}.wasm',
    '/node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}',
  ],
  { query: '?url', import: 'default' },
)

class Assets {
  async fetch({ filename }: { filename: string }) {
    const path = Object.keys(assets).find((p) => p.endsWith(`/${filename}`))
    if (!path) throw new Error(`No pdf.js file ${filename}`)
    const res = await fetch(await assets[path]())
    if (!res.ok) throw new Error(`pdf.js file ${filename}: ${res.status}`)
    return new Uint8Array(await res.arrayBuffer())
  }
}

export type Pdf = {
  pages: number
  /** One page (from 1) as a JPEG that fits the upload limit. */
  image: (page: number) => Promise<Blob>
  close: () => void
}

export const isPdf = (file: File) =>
  file.type === 'application/pdf' || /\.pdf$/i.test(file.name)

/** Throws when the file is damaged or has a password. */
export async function openPdf(file: File): Promise<Pdf> {
  const [{ getDocument, GlobalWorkerOptions }, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ])
  GlobalWorkerOptions.workerSrc = worker.default
  const task = getDocument({
    data: await file.arrayBuffer(),
    BinaryDataFactory: Assets,
    useWorkerFetch: false,
  })
  const doc = await task.promise
  return {
    pages: doc.numPages,
    async image(n) {
      const page = await doc.getPage(n)
      const full = page.getViewport({ scale: 1 })
      // PDF pages have no pixels of their own, so small ones are drawn larger too.
      const { width, height } = fitSize(full.width * 100, full.height * 100)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      await page.render({
        canvas,
        viewport: page.getViewport({ scale: width / full.width }),
      }).promise
      page.cleanup()
      return canvasToJpeg(canvas)
    },
    close: () => void task.destroy(),
  }
}
