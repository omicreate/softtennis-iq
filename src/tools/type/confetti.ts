/**
 * 超軽量・依存ゼロの Canvas2D 祝砲演出（動的 import 専用・初期バンドル増 0KB）
 * - prefers-reduced-motion: reduce 時は即リターン
 * - 終了時に <canvas> を自動削除し DOM / rAF リークをゼロに保つ
 */

export type ConfettiIntensity = 'normal' | 'pair'

const BRAND_COLORS = ['#c8f135', '#1db954', '#fbbf24', '#38bdf8', '#ffffff'] as const

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rot: number
  vrot: number
  color: string
  alpha: number
}

let activeCancel: (() => void) | null = null

export function shouldReduceMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function burstConfetti(intensity: ConfettiIntensity = 'normal'): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || shouldReduceMotion()) {
    return () => {}
  }

  if (activeCancel) {
    activeCancel()
    activeCancel = null
  }

  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.dataset.stiqConfetti = '1'
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;'

  const ctx = canvas.getContext?.('2d')
  if (!ctx) return () => {}

  const vw = window.innerWidth || 390
  const vh = window.innerHeight || 844
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(vw * dpr)
  canvas.height = Math.round(vh * dpr)
  ctx.scale(dpr, dpr)
  document.body.appendChild(canvas)

  const particles: Particle[] = []
  const spawnBurst = (originX: number, originY: number, count: number, angleCenter: number, spread: number) => {
    for (let i = 0; i < count; i++) {
      const angle = angleCenter + (Math.random() - 0.5) * spread
      const speed = 5 + Math.random() * 8
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: BRAND_COLORS[i % BRAND_COLORS.length],
        alpha: 1,
      })
    }
  }

  if (intensity === 'pair') {
    spawnBurst(vw * 0.15, vh * 0.42, 30, -Math.PI / 3, 0.9)
    spawnBurst(vw * 0.85, vh * 0.42, 30, (-2 * Math.PI) / 3, 0.9)
  } else {
    spawnBurst(vw * 0.5, vh * 0.38, 42, -Math.PI / 2, 1.5)
  }

  const durationMs = 1400
  const start = performance.now()
  let rafId = 0
  let stopped = false

  const cleanup = () => {
    if (stopped) return
    stopped = true
    if (rafId) cancelAnimationFrame(rafId)
    canvas.remove()
    if (activeCancel === cleanup) activeCancel = null
  }
  activeCancel = cleanup

  const tick = (now: number) => {
    if (stopped) return
    const elapsed = now - start
    if (elapsed >= durationMs) {
      cleanup()
      return
    }
    const fade = elapsed > durationMs * 0.65 ? 1 - (elapsed - durationMs * 0.65) / (durationMs * 0.35) : 1
    ctx.clearRect(0, 0, vw, vh)
    for (const p of particles) {
      p.vx *= 0.985
      p.vy = p.vy * 0.985 + 0.28
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vrot
      ctx.save()
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * fade))
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    }
    rafId = requestAnimationFrame(tick)
  }

  rafId = requestAnimationFrame(tick)
  return cleanup
}
