import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Download, Pencil, RotateCcw } from 'lucide-react'
import GoldButton from '../components/GoldButton'
import { FILE_BASE, downloadBlob } from '../share/share'
import type { Composed } from '../types/photo'

type Props = { composed: Composed; onEdit: () => void; onRestart: () => void }

export default function Result({ composed, onEdit, onRestart }: Props) {
  const [toast, setToast] = useState('')
  const [savedOpen, setSavedOpen] = useState(false)

  const savePng = () => downloadBlob(composed.png, `${FILE_BASE}.png`)

  const handleDownload = async () => {
    savePng()
    // Laisse le temps au navigateur de finir le téléchargement avant la confirmation
    await new Promise((r) => setTimeout(r, 900))
    setSavedOpen(true)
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

      {/* Popup de confirmation après téléchargement */}
      <AnimatePresence>
        {savedOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSavedOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Visuel téléchargé"
              className="w-full max-w-xs rounded-2xl bg-bordeaux-950 p-6 text-center shadow-[0_20px_60px_rgba(0,0,0,0.6)] ring-1 ring-gold-400/40"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gold-400/15 ring-1 ring-gold-400/50">
                <Check className="h-7 w-7 text-gold-300" />
              </span>
              <h3 className="font-serif text-2xl text-ivory">Ton visuel est téléchargé !</h3>
              <p className="mt-2 text-sm text-ivory/80">
                Partage-le à tes proches pour inviter tout le monde à la Nuit de la Traversée.
              </p>
              <button
                type="button"
                onClick={() => setSavedOpen(false)}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 font-title text-sm font-bold tracking-wider text-bordeaux-950"
              >
                COMPRIS
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
