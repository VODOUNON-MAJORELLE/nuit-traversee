/** Photo importée, déjà redressée (orientation EXIF appliquée) et allégée si besoin. */
export type LoadedPhoto = {
  source: HTMLCanvasElement
  width: number
  height: number
  name: string
}

/**
 * Cadrage choisi par la personne.
 * zoom : 1 = la photo remplit juste la fenêtre du cadre
 * x, y : décalage du centre de la photo par rapport au centre de la fenêtre (en px, repère 1080 × 1350)
 */
export type Transform = {
  zoom: number
  x: number
  y: number
}

export type Composed = {
  png: Blob
  jpeg: Blob
  url: string // adresse temporaire du PNG, pour l'afficher
}