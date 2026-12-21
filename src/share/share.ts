export const SHARE_TEXT = 'Je participe à la Nuit de la Traversée 2026-2027 de ICC Calavi. Et toi, es-tu prêt(e) ?'
export const FILE_BASE = 'nuit-de-la-traversee-2027'

export type Platform = 'whatsapp' | 'facebook' | 'instagram' | 'tiktok'

export function siteUrl(): string {
  return window.location.origin
}

export function platformUrl(p: Platform): string {
  const url = siteUrl()
  switch (p) {
    case 'whatsapp':
      return `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${url}`)}`
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    case 'instagram':
      return 'https://www.instagram.com/'
    case 'tiktok':
      return 'https://www.tiktok.com/'
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function canShareFile(file: File): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

export type ShareResult = 'shared' | 'cancelled' | 'unsupported'

/** Partage natif (feuille de partage du téléphone) avec le fichier image */
export async function nativeShare(file: File): Promise<ShareResult> {
  if (!canShareFile(file)) return 'unsupported'
  try {
    await navigator.share({
      files: [file],
      title: 'Nuit de la Traversée 2027',
      text: `${SHARE_TEXT} ${siteUrl()}`,
    })
    return 'shared'
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    return 'unsupported'
  }
}