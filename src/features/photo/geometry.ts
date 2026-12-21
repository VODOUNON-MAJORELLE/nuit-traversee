import type { LoadedPhoto, Transform } from '../../types/photo'
import { MAX_ZOOM, MIN_ZOOM, PHOTO_WINDOW as W } from './frame'

type Size = Pick<LoadedPhoto, 'width' | 'height'>

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export const initialTransform = (): Transform => ({ zoom: 1, x: 0, y: 0 })

/** Échelle minimale pour que la photo recouvre toute la fenêtre (comme "cover" en CSS) */
export function baseScale(p: Size): number {
  return Math.max(W.w / p.width, W.h / p.height)
}

/** Empêche de sortir la photo de la fenêtre : jamais de vide visible */
export function clampTransform(p: Size, t: Transform): Transform {
  const zoom = clamp(t.zoom, MIN_ZOOM, MAX_ZOOM)
  const s = baseScale(p) * zoom
  const maxX = Math.max(0, (p.width * s - W.w) / 2)
  const maxY = Math.max(0, (p.height * s - W.h) / 2)
  return { zoom, x: clamp(t.x, -maxX, maxX), y: clamp(t.y, -maxY, maxY) }
}

/** Zoom en gardant fixe le point (px, py), mesuré depuis le centre de la fenêtre */
export function zoomAt(p: Size, t: Transform, newZoom: number, px: number, py: number): Transform {
  const zoom = clamp(newZoom, MIN_ZOOM, MAX_ZOOM)
  const k = zoom / t.zoom
  return clampTransform(p, { zoom, x: px - (px - t.x) * k, y: py - (py - t.y) * k })
}