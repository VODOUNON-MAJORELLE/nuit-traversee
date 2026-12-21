import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { motion } from 'framer-motion'
import { Check, ImagePlus, Minus, Move, Plus, RotateCcw } from 'lucide-react'
import GoldButton from '../components/GoldButton'
import { drawFrame, drawPhoto } from '../features/photo/draw'
import { FRAME_H, FRAME_W, PHOTO_WINDOW as W, loadFrame } from '../features/photo/frame'
import { clampTransform, initialTransform, zoomAt } from '../features/photo/geometry'
import type { LoadedPhoto, Transform } from '../types/photo'

type Props = {
  photo: LoadedPhoto
  initial: Transform
  onValidate: (t: Transform) => void
  onChangePhoto: (file: File) => void
}

const ACCEPT = 'image/jpeg,image/png,image/webp'
const WIN_CX = W.x + W.w / 2
const WIN_CY = W.y + W.h / 2

export default function PhotoEditor({ photo, initial, onValidate, onChangePhoto }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const frameRef = useRef<HTMLImageElement | null>(null)
  const tRef = useRef<Transform>(clampTransform(photo, initial))
  const rafRef = useRef(0)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ dist: number; mx: number; my: number } | null>(null)

  const [zoom, setZoom] = useState(tRef.current.zoom)
  const [frameReady, setFrameReady] = useState(false)
  const [frameError, setFrameError] = useState(false)

  // --- Dessin : exactement la même fonction que pour l'export final ---
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.scale(canvas.width / FRAME_W, canvas.width / FRAME_W)
    drawPhoto(ctx, photo, tRef.current)
    if (frameRef.current) drawFrame(ctx, frameRef.current)
  }, [photo])

  const schedule = useCallback(() => {
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      draw()
    })
  }, [draw])

  const setT = useCallback(
    (t: Transform) => {
      tRef.current = t
      setZoom(t.zoom)
      schedule()
    },
    [schedule],
  )

  /** Convertit un point de l'écran en coordonnées 1080 × 1350, relatives au centre de la fenêtre */
  const toWindow = useCallback((clientX: number, clientY: number) => {
    const r = canvasRef.current!.getBoundingClientRect()
    const f = FRAME_W / r.width
    return { x: (clientX - r.left) * f - WIN_CX, y: (clientY - r.top) * f - WIN_CY, f }
  }, [])

  // --- Chargement du cadre ---
  useEffect(() => {
    let alive = true
    loadFrame()
      .then((img) => {
        if (!alive) return
        frameRef.current = img
        setFrameReady(true)
      })
      .catch(() => alive && setFrameError(true))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (frameReady) schedule()
  }, [frameReady, schedule])

  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    },
    [],
  )

  // --- Taille du canvas selon l'écran ---
  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.min(FRAME_W, Math.round(wrap.clientWidth * dpr))
      if (w < 1) return
      canvas.width = w
      canvas.height = Math.round((w * FRAME_H) / FRAME_W)
      schedule()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [schedule])

  // --- Molette (ordinateur) ---
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const p = toWindow(e.clientX, e.clientY)
      setT(zoomAt(photo, tRef.current, tRef.current.zoom * Math.exp(-e.deltaY * 0.0015), p.x, p.y))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [photo, setT, toWindow])

  // --- Doigt / souris : 1 pointeur = déplacer, 2 pointeurs = pincer pour zoomer ---
  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
      }
    }
  }

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const t = tRef.current

    if (pointers.current.size === 1) {
      const { f } = toWindow(e.clientX, e.clientY)
      setT(clampTransform(photo, { ...t, x: t.x + (e.clientX - prev.x) * f, y: t.y + (e.clientY - prev.y) * f }))
    } else if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1
      const mx = (a.x + b.x) / 2
      const my = (a.y + b.y) / 2
      const g = gesture.current
      const p = toWindow(mx, my)
      const zoomed = zoomAt(photo, t, t.zoom * (dist / g.dist), p.x, p.y)
      setT(clampTransform(photo, { ...zoomed, x: zoomed.x + (mx - g.mx) * p.f, y: zoomed.y + (my - g.my) * p.f }))
      gesture.current = { dist, mx, my }
    }
  }

  const onPointerEnd = (e: PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) gesture.current = null
  }

  // --- Clavier ---
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = tRef.current
    const step = 14
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    if (moves[e.key]) {
      e.preventDefault()
      setT(clampTransform(photo, { ...t, x: t.x + moves[e.key][0], y: t.y + moves[e.key][1] }))
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault()
      setT(zoomAt(photo, t, t.zoom * 1.1, 0, 0))
    } else if (e.key === '-') {
      e.preventDefault()
      setT(zoomAt(photo, t, t.zoom / 1.1, 0, 0))
    }
  }

  const stepZoom = (delta: number) => setT(zoomAt(photo, tRef.current, tRef.current.zoom + delta, 0, 0))
  const reset = () => setT(clampTransform(photo, initialTransform()))

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onChangePhoto(file)
    e.target.value = ''
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 pb-32 pt-28 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-16">
      {/* Aperçu en temps réel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="mx-auto w-full max-w-sm lg:max-w-md"
      >
        <div
          ref={wrapRef}
          tabIndex={0}
          onKeyDown={onKeyDown}
          aria-label="Zone de cadrage : flèches pour déplacer, plus et moins pour zoomer"
          className="rounded-2xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-gold-300"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            className="block w-full cursor-grab touch-none select-none rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] active:cursor-grabbing"
            style={{ aspectRatio: `${FRAME_W} / ${FRAME_H}` }}
          />
        </div>
        <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-ivory/70">
          <Move className="h-4 w-4 shrink-0" />
          Glisse pour déplacer · pince ou molette pour zoomer
        </p>
      </motion.div>

      {/* Contrôles */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
        className="mx-auto flex w-full max-w-sm flex-col gap-6 lg:max-w-md"
      >
        <div className="text-center lg:text-left">
          <h2 className="font-serif text-3xl text-ivory sm:text-4xl">Ajuste ta photo</h2>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-bordeaux-950/50 p-4 ring-1 ring-gold-400/25">
          <button type="button" onClick={() => stepZoom(-0.2)} aria-label="Dézoomer" className="rounded-full p-2 text-gold-300 hover:bg-white/10">
            <Minus className="h-5 w-5" />
          </button>
          <input
            type="range"
            min={1}
            max={4}
            step={0.01}
            value={zoom}
            onChange={(e) => setT(zoomAt(photo, tRef.current, Number(e.target.value), 0, 0))}
            aria-label="Niveau de zoom"
            className="h-2 flex-1 cursor-pointer accent-gold-400"
          />
          <button type="button" onClick={() => stepZoom(0.2)} aria-label="Zoomer" className="rounded-full p-2 text-gold-300 hover:bg-white/10">
            <Plus className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold-400/50 px-5 text-sm text-gold-300 hover:bg-white/10">
            <RotateCcw className="h-4 w-4" /> Réinitialiser
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold-400/50 px-5 text-sm text-gold-300 hover:bg-white/10">
            <ImagePlus className="h-4 w-4" /> Changer de photo
          </button>
          <input ref={fileRef} type="file" accept={ACCEPT} onChange={onFile} className="hidden" />
        </div>

        {frameError && (
          <p role="alert" className="text-sm text-gold-300">
            Le cadre n’a pas pu être chargé. Vérifie ta connexion et recharge la page.
          </p>
        )}

        {/* Bouton fixe en bas sur mobile */}
        <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center bg-gradient-to-t from-bordeaux-950 via-bordeaux-950/90 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-8 lg:static lg:bg-none lg:p-0">
          <GoldButton className="w-full max-w-sm" disabled={!frameReady} onClick={() => onValidate(tRef.current)}>
            <Check className="h-5 w-5" />
            VALIDER MON VISUEL
          </GoldButton>
        </div>
      </motion.div>
    </section>
  )
}