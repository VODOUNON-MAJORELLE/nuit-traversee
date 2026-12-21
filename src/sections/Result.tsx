import { useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Download, Pencil, RotateCcw, Share2 } from 'lucide-react'
import GoldButton from '../components/GoldButton'
import { FacebookIcon } from '../components/ShareIcons'
import {
  FILE_BASE,
  downloadBlob,
  platformUrl,
  type Platform,
} from '../share/share'
import type { Composed } from '../types/photo'

type Props = { composed: Composed; onEdit: () => void; onRestart: () => void }

const SHARE_OPTIONS: {
  id: Platform
  label: string
  hint: string
  icon: ReactNode
}[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    hint: 'Visuel enregistré. Dans WhatsApp, touche la pièce jointe et choisis-le dans ta galerie.',
    icon: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.2-.7l.5-.6c.1-.2.2-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.5-.3z"/></svg>,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    hint: 'Visuel enregistré. Ajoute-le à ta publication Facebook depuis ta galerie.',
    icon: <FacebookIcon className="h-5 w-5" />,
  },
]

export default function Result({ composed, onEdit, onRestart }: Props) {
  const [toast, setToast] = useState('')
  const [shareOpen, setShareOpen] = useState(false)
  const saved = useRef(false)

  const savePng = () => downloadBlob(composed.png, `${FILE_BASE}.png`)

  /** Télécharge le PNG une seule fois pour les boutons de partage */
  const saveOnce = () => {
    if (saved.current) return
    saved.current = true
    savePng()
  }

  const handleDownload = () => {
    savePng()
    saved.current = true
    setToast('Ton visuel est téléchargé ✅ Tu le retrouves dans tes téléchargements ou ta galerie.')
  }

  const handleJpeg = () => {
    downloadBlob(composed.jpeg, `${FILE_BASE}.jpg`)
    setToast('Ton visuel JPEG est téléchargé ✅')
  }

  // Appels synchrones : le navigateur autorise l'ouverture de l'onglet
  const handleOption = (p: (typeof SHARE_OPTIONS)[number]) => {
    saveOnce()
    window.open(platformUrl(p.id), '_blank', 'noopener')
    setToast(p.hint)
    setShareOpen(false)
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
        className="mx-auto flex w-full max-w-sm flex-col gap-5 lg:max-w-md"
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

        <GoldButton onClick={() => setShareOpen(true)} className="!from-bordeaux-600 !via-bordeaux-600 !to-bordeaux-800 !text-ivory ring-2 ring-gold-400/70">
          <Share2 className="h-5 w-5" /> PARTAGER
        </GoldButton>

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

      {/* Popup de partage */}
      <AnimatePresence>
        {shareOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShareOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Choisir où partager"
              className="w-full max-w-xs rounded-2xl bg-bordeaux-950 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] ring-1 ring-gold-400/40"
              initial={{ y: 32, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 32, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <p className="mb-4 text-center font-title text-sm font-bold tracking-widest text-gold-300">
                PARTAGER SUR
              </p>
              <div className="flex flex-col gap-3">
                {SHARE_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleOption(p)}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gold-400/40 bg-bordeaux-900/60 px-3 text-sm font-semibold text-ivory transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-300"
                  >
                    {p.icon}
                    {p.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
