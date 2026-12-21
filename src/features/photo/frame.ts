/** Caractéristiques du cadre officiel (public/assets/cadre-j-y-serai.png) */
export const FRAME_SRC = '/assets/cadre-j-y-serai.png'
export const FRAME_W = 1080
export const FRAME_H = 1350

/** Fenêtre transparente du cadre, mesurée sur le fichier (en pixels) */
export const PHOTO_WINDOW = { x: 300, y: 405, w: 480, h: 529 } as const

/** La photo déborde de quelques pixels SOUS la bordure dorée pour éviter tout liseré */
export const BLEED = 8

export const MIN_ZOOM = 1
export const MAX_ZOOM = 4

let framePromise: Promise<HTMLImageElement> | null = null

/** Charge le cadre une seule fois et le garde en mémoire */
export function loadFrame(): Promise<HTMLImageElement> {
  if (!framePromise) {
    framePromise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => {
        framePromise = null
        reject(new Error('Cadre introuvable'))
      }
      img.src = FRAME_SRC
    })
  }
  return framePromise
}