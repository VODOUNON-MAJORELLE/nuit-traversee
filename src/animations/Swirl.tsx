import { useEffect, useRef } from 'react'

type Ring = { r: number; speed: number; len: number; width: number; offset: number; alpha: number }
type Spark = { a: number; d: number; va: number; vd: number; size: number; alpha: number }

const GOLD = '243,191,79'
const LIGHT = '251,227,160'
const TRAIL = 26

// Réglages faciles à modifier
const BASE_SPEED = 2.6 // vitesse de rotation (1 = ancienne version)
const CONTRACT_START = 1.7 // seconde où les anneaux se resserrent
const CONTRACT_DURATION = 1.0 // durée du resserrement

const RINGS: Ring[] = [
  { r: 0.47, speed: 0.7, len: 2.4, width: 3.2, offset: 0.0, alpha: 0.95 },
  { r: 0.42, speed: -1.0, len: 2.0, width: 2.8, offset: 1.7, alpha: 0.9 },
  { r: 0.37, speed: 1.3, len: 1.8, width: 2.4, offset: 3.1, alpha: 0.85 },
  { r: 0.32, speed: -1.7, len: 1.5, width: 2.1, offset: 4.4, alpha: 0.8 },
  { r: 0.27, speed: 2.2, len: 1.2, width: 1.8, offset: 5.2, alpha: 0.75 },
  { r: 0.22, speed: -2.8, len: 1.0, width: 1.5, offset: 0.9, alpha: 0.7 },
]

export default function Swirl() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const S = Math.min(window.innerWidth * 0.9, 440)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = S * dpr
    canvas.height = S * dpr
    canvas.style.width = `${S}px`
    canvas.style.height = `${S}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const c = S / 2

    const angles = RINGS.map((r) => r.offset)

    const makeSpark = (anywhere: boolean): Spark => ({
      a: Math.random() * Math.PI * 2,
      d: anywhere ? 0.12 + Math.random() * 0.38 : 0.5,
      va: 0.8 + Math.random() * 0.8,
      vd: 0.03 + Math.random() * 0.05,
      size: 0.6 + Math.random() * 1.4,
      alpha: 0.4 + Math.random() * 0.6,
    })
    const sparkCount = (navigator.hardwareConcurrency || 4) <= 4 ? 40 : 70
    const sparks = Array.from({ length: sparkCount }, () => makeSpark(true))

    // dt = temps écoulé (s), e = temps depuis le début (s)
    const draw = (dt: number, e: number) => {
      const k = Math.min(1, Math.max(0, (e - CONTRACT_START) / CONTRACT_DURATION))
      const ease = k * k * (3 - 2 * k)
      const scale = 1 - 0.82 * ease // les anneaux se resserrent
      const fade = 1 - 0.9 * ease // et s'éteignent
      const boost = BASE_SPEED + 4 * ease // et accélèrent

      ctx.clearRect(0, 0, S, S)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'

      RINGS.forEach((ring, i) => {
        angles[i] += ring.speed * boost * dt
        const head = angles[i]
        const rad = ring.r * S * scale * (1 + 0.015 * Math.sin(e * 2.8 + i))

        ctx.lineWidth = 1
        ctx.strokeStyle = `rgba(${GOLD},${0.12 * fade})`
        ctx.beginPath()
        ctx.arc(c, c, rad, 0, Math.PI * 2)
        ctx.stroke()

        const dir = Math.sign(ring.speed)
        for (let n = 0; n < TRAIL; n++) {
          const f0 = n / TRAIL
          const f1 = (n + 1) / TRAIL
          const a0 = head - dir * ring.len * (1 - f0)
          const a1 = head - dir * ring.len * (1 - f1)
          ctx.strokeStyle = `rgba(${LIGHT},${ring.alpha * f1 * f1 * fade})`
          ctx.lineWidth = ring.width * (0.25 + 0.75 * f1)
          ctx.beginPath()
          ctx.arc(c, c, rad, Math.min(a0, a1), Math.max(a0, a1))
          ctx.stroke()
        }

        const hx = c + Math.cos(head) * rad
        const hy = c + Math.sin(head) * rad
        const hr = ring.width * 5
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr)
        g.addColorStop(0, `rgba(255,244,214,${0.95 * fade})`)
        g.addColorStop(0.3, `rgba(${GOLD},${0.5 * fade})`)
        g.addColorStop(1, `rgba(${GOLD},0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(hx, hy, hr, 0, Math.PI * 2)
        ctx.fill()
      })

      for (const s of sparks) {
        s.a += s.va * boost * 0.6 * dt
        s.d -= s.vd * (2 + 6 * ease) * dt
        if (s.d < 0.1) Object.assign(s, makeSpark(false))
        const x = c + Math.cos(s.a) * s.d * S
        const y = c + Math.sin(s.a) * s.d * S
        const near = Math.min(1, (s.d - 0.1) / 0.1)
        ctx.fillStyle = `rgba(${LIGHT},${s.alpha * near})`
        ctx.beginPath()
        ctx.arc(x, y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    let raf = 0
    if (reduceMotion) {
      draw(0, 1.0)
    } else {
      const start = performance.now()
      let last = start
      const loop = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.05)
        last = now
        draw(dt, (now - start) / 1000)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" />
}