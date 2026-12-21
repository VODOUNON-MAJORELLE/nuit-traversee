import { motion } from 'framer-motion'
import Swirl from '../animations/Swirl'

export default function IntroLoader() {
  return (
    <motion.div
      role="status"
      aria-label="Chargement"
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background:
          'radial-gradient(circle at 50% 50%, var(--color-bordeaux-700) 0%, var(--color-bordeaux-900) 50%, var(--color-bordeaux-950) 100%)',
      }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: 'easeInOut' }}
    >
      <div className="relative flex items-center justify-center">
        <Swirl />
        <motion.img
          src="/assets/titre-nuit-traversee.png"
          alt="Nuit de la Traversée 2027"
          className="absolute w-44 sm:w-52"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.15 }}
          transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
        />
      </div>
      <motion.img
        src="/assets/logo-icc-ivoire.png"
        alt=""
        className="absolute bottom-8 w-24 opacity-80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      />
    </motion.div>
  )
}