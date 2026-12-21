import { motion, type HTMLMotionProps } from 'framer-motion'

export default function GoldButton({ className = '', children, ...rest }: HTMLMotionProps<'button'>) {
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      className={`font-title inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-8 py-3 text-sm font-bold tracking-wider text-bordeaux-950 shadow-[0_6px_24px_rgba(233,168,47,0.35)] transition-shadow hover:shadow-[0_8px_32px_rgba(243,191,79,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}