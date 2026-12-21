import type { LoadedPhoto } from '../../types/photo'

const MAX_BYTES = 25 * 1024 * 1024 // 25 Mo
const MAX_SIDE = 3000 // on réduit les très grandes photos pour les téléphones modestes
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export class PhotoError extends Error {}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)))

function decode(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file)
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new PhotoError('Impossible de lire cette photo. Essaie avec une autre image (JPG ou PNG).'))
    }
    img.src = url
  })
}

export async function loadPhoto(file: File): Promise<LoadedPhoto> {
  const name = file.name.toLowerCase()

  if (file.type === 'image/heic' || file.type === 'image/heif' || /\.(heic|heif)$/.test(name)) {
    throw new PhotoError(
      'Le format HEIC n’est pas pris en charge. Choisis une photo JPG ou PNG (ou fais une capture d’écran de ta photo).',
    )
  }
  const typeOk = file.type ? OK_TYPES.includes(file.type) : /\.(jpe?g|png|webp)$/.test(name)
  if (!typeOk) {
    throw new PhotoError('Ce fichier n’est pas une photo compatible. Utilise une image JPG, PNG ou WEBP.')
  }
  if (file.size > MAX_BYTES) {
    throw new PhotoError('Cette photo est trop lourde (maximum 25 Mo). Choisis une version plus légère.')
  }

  await nextFrame() // laisse le temps d'afficher l'écran de chargement

  // Une balise <img> applique automatiquement l'orientation EXIF des photos de téléphone
  const img = await decode(file)
  const iw = img.naturalWidth
  const ih = img.naturalHeight
  if (!iw || !ih) throw new PhotoError('Cette image semble vide ou abîmée. Essaie avec une autre photo.')

  const k = Math.min(1, MAX_SIDE / Math.max(iw, ih))
  const width = Math.round(iw * k)
  const height = Math.round(ih * k)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new PhotoError('Ton navigateur ne peut pas traiter cette photo. Essaie avec un autre navigateur.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)

  return { source: canvas, width, height, name: file.name }
}