/** Précharge une liste d'images. Ne bloque jamais : une erreur compte comme "terminé". */
function preloadImages(srcs: string[]): Promise<void[]> {
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.onload = () => resolve()
          img.onerror = () => resolve()
          img.src = src
        }),
    ),
  )
}

/**
 * Attend que images + polices soient prêtes.
 * minMs : durée minimale d'affichage du tourbillon
 * maxMs : durée maximale (on ne bloque jamais l'utilisateur)
 */
export async function waitForAssets(srcs: string[], minMs: number, maxMs: number): Promise<void> {
  const start = performance.now()
  const loading = Promise.all([preloadImages(srcs), document.fonts?.ready])
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, maxMs))
  await Promise.race([loading, timeout])

  const remaining = minMs - (performance.now() - start)
  if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining))
}