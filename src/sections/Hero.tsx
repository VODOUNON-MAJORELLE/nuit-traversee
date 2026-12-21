import { useRef, type ChangeEvent } from 'react'
import { motion } from 'framer-motion'
import { Camera, ImagePlus, ShieldCheck } from 'lucide-react'
import GoldButton from '../components/GoldButton'

type Props = { onPhotoSelected: (file: File) => void }

const ACCEPT = 'image/jpeg,image/png,image/webp'

// Position de la fenêtre du cadre (en % des 1080 × 1350 px du fichier)
const WINDOW = { left: '27.78%', top: '30%', width: '44.44%', height: '39.19%' }

export default function Hero({ onPhotoSelected }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const selfieRef = useRef<HTMLInputElement>(null)
  const openPicker = () => fileRef.current?.click()

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onPhotoSelected(file)
    e.target.value = '' // permet de rechoisir la même photo
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl justify-center px-4 pb-16 pt-28">
      {/* COLONNE : personnalisation */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
        className="mx-auto flex w-full max-w-sm flex-col items-center gap-5 text-center lg:max-w-md"
      >
        <div className="relative w-full drop-shadow-[0_0_40px_rgba(243,191,79,0.25)]">
          <button
            type="button"
            onClick={openPicker}
            aria-label="Ajouter ma photo"
            className="absolute z-0 flex cursor-pointer flex-col items-center justify-center gap-2 bg-bordeaux-950/60 px-3 text-gold-300 transition-colors hover:bg-bordeaux-900/70 focus-visible:outline-2 focus-visible:outline-gold-300"
            style={{ ...WINDOW, borderRadius: '4.5% / 4%' }}
          >
            <ImagePlus className="h-9 w-9" strokeWidth={1.5} />
            <span className="font-title text-[0.65rem] font-semibold tracking-wider sm:text-xs">
              TOUCHE POUR AJOUTER TA PHOTO
            </span>
          </button>
          <img
            src="/assets/cadre-j-y-serai.png"
            alt="Cadre officiel « J’y serai ! »"
            width={1080}
            height={1350}
            className="pointer-events-none relative z-10 w-full rounded-2xl"
          />
        </div>

        <p className="text-balance text-base text-ivory/85">
          Ajoute ta photo, ajuste ton cadrage et crée ton visuel personnalisé pour la Nuit de la Traversée !
        </p>

        <GoldButton onClick={openPicker}>
          <ImagePlus className="h-5 w-5" />
          IMPORTER MA PHOTO
        </GoldButton>

        {/* Visible seulement sur téléphone / tablette : ouvre l'appareil photo avant */}
        <button
          type="button"
          onClick={() => selfieRef.current?.click()}
          className="hidden min-h-11 items-center gap-2 rounded-full border border-gold-400/50 px-5 text-sm text-gold-300 hover:bg-white/10 [@media(pointer:coarse)]:inline-flex"
        >
          <Camera className="h-4 w-4" /> Prendre un selfie
        </button>

        <p className="flex items-center gap-2 text-xs text-ivory/60">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          Ta photo reste sur ton appareil : rien n’est envoyé sur Internet.
        </p>

        <input ref={fileRef} type="file" accept={ACCEPT} onChange={onChange} className="hidden" />
        <input ref={selfieRef} type="file" accept="image/*" capture="user" onChange={onChange} className="hidden" />
      </motion.div>
    </section>
  )
}