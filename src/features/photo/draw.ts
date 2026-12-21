import type { LoadedPhoto, Transform } from '../../types/photo'
import { BLEED, FRAME_H, FRAME_W, PHOTO_WINDOW as W } from './frame'
import { baseScale } from './geometry'

/** Dessine la photo, limitée à la fenêtre du cadre (repère 1080 × 1350) */
export function drawPhoto(ctx: CanvasRenderingContext2D, photo: LoadedPhoto, t: Transform) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(W.x - BLEED, W.y - BLEED, W.w + BLEED * 2, W.h + BLEED * 2)
  ctx.clip()

  ctx.fillStyle = '#ffffff' // fond si la photo est un PNG transparent
  ctx.fillRect(W.x - BLEED, W.y - BLEED, W.w + BLEED * 2, W.h + BLEED * 2)

  const s = baseScale(photo) * t.zoom
  const dw = photo.width * s
  const dh = photo.height * s
  const cx = W.x + W.w / 2 + t.x
  const cy = W.y + W.h / 2 + t.y
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(photo.source, cx - dw / 2, cy - dh / 2, dw, dh)
  ctx.restore()
}

/** Pose le cadre officiel par-dessus la photo, sans le modifier */
export function drawFrame(ctx: CanvasRenderingContext2D, frame: CanvasImageSource) {
  ctx.drawImage(frame, 0, 0, FRAME_W, FRAME_H)
}