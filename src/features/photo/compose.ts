import type { Composed, LoadedPhoto, Transform } from '../../types/photo'
import { drawFrame, drawPhoto } from './draw'
import { FRAME_H, FRAME_W, loadFrame } from './frame'

const tick = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)))

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Encodage impossible'))), type, quality)
  })
}

/**
 * Compose le visuel final en 1080 × 1350.
 * La progression correspond aux vraies étapes du travail (pas de simulation)
 * et la barre s'anime en fondu vers chaque jalon pour rester lisible.
 */
export async function composeVisual(
  photo: LoadedPhoto,
  t: Transform,
  onProgress: (percent: number) => void,
): Promise<Composed> {
  let current = 0
  const animateTo = (target: number, ms = 380) =>
    new Promise<void>((resolve) => {
      const from = current
      const start = performance.now()
      const stepFn = (now: number) => {
        const k = Math.min(1, (now - start) / ms)
        const eased = 1 - Math.pow(1 - k, 3)
        current = from + (target - from) * eased
        onProgress(current)
        if (k < 1) requestAnimationFrame(stepFn)
        else resolve()
      }
      requestAnimationFrame(stepFn)
    })

  await animateTo(3)
  await tick()

  const frame = await loadFrame()
  await animateTo(12)
  await tick()

  const canvas = document.createElement('canvas')
  canvas.width = FRAME_W
  canvas.height = FRAME_H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponible')

  drawPhoto(ctx, photo, t)
  await animateTo(40)
  await tick()

  drawFrame(ctx, frame)
  await animateTo(60)
  await tick()

  const png = await toBlob(canvas, 'image/png')
  await animateTo(85)
  await tick()

  const jpeg = await toBlob(canvas, 'image/jpeg', 0.95)
  await animateTo(100)

  return { png, jpeg, url: URL.createObjectURL(png) }
}
