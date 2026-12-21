import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  r: number
  vy: number
  vx: number
  phase: number
  twinkle: number
  alpha: number
  color: string
}

const COLORS = ['#fbe3a0', '#f3bf4f', '#e9a82f', '#f7c76c']

export default function GoldRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let raf = 0
    let particles: Particle[] = []

    const create = (anywhere: boolean): Particle => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.6 + Math.random() * 1.9,
      vy: 0.25 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.01 + Math.random() * 0.03,
      alpha: 0.25 + Math.random() * 0.6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    })

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Moins de particules sur petits écrans et appareils modestes
      const modest = (navigator.hardwareConcurrency || 4) <= 4
      const count = Math.round(Math.min(110, Math.max(40, (w * h) / 14000)) * (modest ? 0.6 : 1))
      particles = Array.from({ length: count }, () => create(true))
    }

    const draw = (animate: boolean) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        if (animate) {
          p.y += p.vy
          p.x += p.vx
          p.phase += p.twinkle
          if (p.y > h + 10) Object.assign(p, create(false))
        }
        const a = p.alpha * (0.55 + 0.45 * Math.sin(p.phase))
        ctx.fillStyle = p.color
        ctx.globalAlpha = a
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        if (p.r > 1.5) {
          // petit halo lumineux sans coût de flou
          ctx.globalAlpha = a * 0.25
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const loop = () => {
      draw(true)
      raf = requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduceMotion) loop()
    }

    resize()
    if (reduceMotion) draw(false)
    else loop()

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}