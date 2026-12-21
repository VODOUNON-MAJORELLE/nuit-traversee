import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

type Props = { progress: number; done: boolean }

const SPARKLES = [8, 22, 36, 50, 64, 78, 92].map((left, i) => ({
  left,
  size: 3 + (i % 3) * 1.5,
  delay: (i * 0.23) % 1.4,
}))

export default function Generating({ progress, done }: Props) {
  const pct = Math.max(0, Math.min(100, Math.round(progress)))

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center gap-6 px-6 pb-10 pt-28 text-center"
    >
      <p className="font-serif text-3xl text-ivory sm:text-4xl" aria-live="polite">
        {done ? (
          <span className="inline-flex items-center gap-3">
            <Check className="h-8 w-8 text-gold-300" /> Ton visuel est prêt !
          </span>
        ) : (
          'Votre visuel prend forme…'
        )}
      </p>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="relative h-5 w-full rounded-full bg-white p-[3px] shadow-[0_0_28px_rgba(243,191,79,0.4)]"
      >
        <div className="relative h-full transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }}>
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-bordeaux-700 to-bordeaux-900" />
          {SPARKLES.map((s) => (
            <span
              key={s.left}
              className="sparkle absolute top-1/2 -mt-1 rounded-full bg-gold-300 shadow-[0_0_6px_rgba(251,227,160,0.9)]"
              style={{ left: `${s.left}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
            />
          ))}
        </div>
      </div>

      <p className="font-title text-lg font-bold tracking-widest text-gold-300">{pct} %</p>
    </motion.section>
  )
}