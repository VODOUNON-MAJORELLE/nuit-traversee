import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Download, Pencil, RotateCcw } from 'lucide-react'
import GoldButton from '../components/GoldButton'
import { FILE_BASE, downloadBlob } from '../share/share'
import type { Composed } from '../types/photo'

type Props = { composed: Composed; onEdit: () => void; onRestart: () => void }

export default function Result({ composed, onEdit, onRestart }: Props) {
  const [toast, setToast] = useState('')
  const saved = useRef(false)

  const savePng = () => downloadBlob(composed.png, `${FILE_BASE}.png`)

  const handleDownload = () => {
    savePng()
    saved.current = true
    setToast('Ton visuel est téléchargé ✅ Tu le retrouves dans tes téléchargements ou ta galerie.')
  }

  const handleJpeg = () => {
    downloadBlob(composed.jpeg, `${FILE_BASE}.jpg`)
    setToast('Ton visuel JPEG est téléchargé ✅')
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 pb-16 pt-28 lg:grid-cols-2 lg:items-center lg:gap-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="mx-auto w-full max-w-sm lg:max-w-md"
      >
        <img
          src={composed.url}
          alt="Ton visuel personnalisé pour la Nuit de la Traversée"
          width={1080}
          height={1350}
          className="w-full rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] ring-1 ring-gold-400/30"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
        className="mx-auto flex w-full max-w-sm flex-col justify-center gap-5 lg:max-w-md"
      >
        <div className="text-center lg:text-left">
          <h2 className="inline-flex items-center gap-2 font-serif text-3xl text-ivory sm:text-4xl">
            <Check className="h-7 w-7 text-gold-300" /> Ton visuel est prêt !
          </h2>
          <p className="mt-2 text-ivory/80">Télécharge-le et partage-le pour inviter tes proches.</p>
        </div>

        <GoldButton onClick={handleDownload}>
          <Download className="h-5 w-5" /> TÉLÉCHARGER MON VISUEL
        </GoldButton>
        <button type="button" onClick={handleJpeg} className="-mt-3 self-center text-xs text-gold-300 underline underline-offset-4 hover:text-ivory lg:self-start">
          Télécharger en JPEG
        </button>

        <p role="status" aria-live="polite" className="min-h-5 text-sm text-gold-300">
          {toast}
        </p>

        <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
          <button type="button" onClick={onEdit} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold-400/50 px-5 text-sm text-gold-300 hover:bg-white/10">
            <Pencil className="h-4 w-4" /> Modifier le cadrage
          </button>
          <button type="button" onClick={onRestart} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold-400/50 px-5 text-sm text-gold-300 hover:bg-white/10">
            <RotateCcw className="h-4 w-4" /> RECOMMENCER
          </button>
        </div>
      </motion.div>
    </section>
  )
}
