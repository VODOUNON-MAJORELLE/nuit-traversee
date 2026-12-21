import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import Background from './components/Background'
import ErrorBanner from './components/ErrorBanner'
import Generating from './components/Generating'
import Header from './components/Header'
import IntroLoader from './components/IntroLoader'
import PhotoLoading from './components/PhotoLoading'
import { composeVisual } from './features/photo/compose'
import { initialTransform } from './features/photo/geometry'
import { PhotoError, loadPhoto } from './features/photo/loadPhoto'
import Hero from './sections/Hero'
import PhotoEditor from './sections/PhotoEditor'
import Result from './sections/Result'
import type { Composed, LoadedPhoto, Transform } from './types/photo'
import { waitForAssets } from './utils/preload'

const ASSETS = [
  '/assets/logo-icc-ivoire.png',
  '/assets/titre-nuit-traversee.png',
  '/assets/cadre-j-y-serai.png',
]
const MIN_MS = 3200 // durée minimale : laisse la séquence se terminer
const MAX_MS = 6000 // durée maximale : on ne bloque jamais

type Step = 'home' | 'loading' | 'edit' | 'generate' | 'result'

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

function App() {
  const [ready, setReady] = useState(false)
  const [step, setStep] = useState<Step>('home')
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null)
  const [transform, setTransform] = useState<Transform>(initialTransform())
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [composed, setComposed] = useState<Composed | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    waitForAssets(ASSETS, reduce ? 400 : MIN_MS, MAX_MS).then(() => setReady(true))
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  const replaceComposed = (next: Composed | null) =>
    setComposed((prev) => {
      if (prev) URL.revokeObjectURL(prev.url)
      return next
    })

  const handlePhoto = async (file: File) => {
    setError(null)
    setStep('loading')
    try {
      const loaded = await loadPhoto(file)
      setPhoto(loaded)
      setTransform(initialTransform())
      replaceComposed(null)
      setStep('edit')
    } catch (e) {
      setError(
        e instanceof PhotoError
          ? e.message
          : 'Impossible de charger cette photo. Essaie avec une autre image (JPG ou PNG).',
      )
      setStep(photo ? 'edit' : 'home')
    }
  }

  const handleValidate = async (t: Transform) => {
    if (!photo) return
    setTransform(t)
    setProgress(0)
    setDone(false)
    setStep('generate')
    try {
      const result = await composeVisual(photo, t, setProgress)
      setDone(true)
      await sleep(900)
      replaceComposed(result)
      setStep('result')
    } catch {
      setError('La création du visuel a échoué. Réessaie, ou choisis une photo plus légère.')
      setStep('edit')
    }
  }

  const handleRestart = () => {
    replaceComposed(null)
    setPhoto(null)
    setTransform(initialTransform())
    setError(null)
    setStep('home')
  }

  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <main className="relative z-10 min-h-screen overflow-x-hidden">
        {ready && (
          <>
            <Header />
            {error && <ErrorBanner message={error} onClose={() => setError(null)} />}
            <AnimatePresence mode="wait">
              {(step === 'home' || step === 'loading') && (
                <motion.div key="home" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <Hero onPhotoSelected={handlePhoto} />
                </motion.div>
              )}
              {step === 'edit' && photo && (
                <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <PhotoEditor photo={photo} initial={transform} onValidate={handleValidate} onChangePhoto={handlePhoto} />
                </motion.div>
              )}
              {step === 'generate' && (
                <motion.div key="generate" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <Generating progress={progress} done={done} />
                </motion.div>
              )}
              {step === 'result' && composed && (
                <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <Result composed={composed} onEdit={() => setStep('edit')} onRestart={handleRestart} />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </main>
      {step === 'loading' && <PhotoLoading />}
      <AnimatePresence>{!ready && <IntroLoader />}</AnimatePresence>
    </MotionConfig>
  )
}

export default App