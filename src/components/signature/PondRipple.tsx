import { useEffect, useRef } from 'react'

interface Ripple {
  x: number
  y: number
  radius: number
  maxRadius: number
  speed: number
  alpha: number
  lineWidth: number
  ringCount: number
}

export function PondRipple() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const ripples: Ripple[] = []
    let rafId = 0
    let width = window.innerWidth
    let height = window.innerHeight
    let lastX = -9999
    let lastY = -9999
    let lastMoveTime = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawnRipple = (x: number, y: number, strong = false) => {
      if (ripples.length > 36) ripples.shift()
      ripples.push({
        x,
        y,
        radius: strong ? 6 : 4,
        maxRadius: strong ? 155 : 95,
        speed: strong ? 2.1 : 1.55,
        alpha: strong ? 0.34 : 0.22,
        lineWidth: strong ? 2.1 : 1.5,
        ringCount: strong ? 3 : 2,
      })
    }

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now()
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      const dist = Math.hypot(dx, dy)

      if (dist >= 26 && now - lastMoveTime >= 38) {
        lastX = e.clientX
        lastY = e.clientY
        lastMoveTime = now
        spawnRipple(e.clientX, e.clientY, false)
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      lastX = e.clientX
      lastY = e.clientY
      spawnRipple(e.clientX, e.clientY, true)
    }

    const tick = () => {
      ctx.clearRect(0, 0, width, height)

      if (ripples.length > 0) {
        const isDark = document.documentElement.classList.contains('dark')
        const baseColor = isDark ? '185, 230, 168' : '79, 153, 99'
        const highlightColor = isDark ? '228, 223, 170' : '255, 255, 255'

        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i]
          const progress = r.radius / r.maxRadius
          const fade = Math.pow(1 - progress, 1.55)
          const currentAlpha = r.alpha * fade

          if (progress >= 1 || currentAlpha <= 0.005) {
            ripples.splice(i, 1)
            continue
          }

          // Outer water wave
          for (let ring = 0; ring < r.ringCount; ring++) {
            const ringRadius = r.radius - ring * 13
            if (ringRadius <= 1) continue

            const ringAlpha = currentAlpha * (1 - ring * 0.34)
            const lw = Math.max(0.5, r.lineWidth * (1 - progress * 0.55) - ring * 0.25)

            ctx.beginPath()
            ctx.arc(r.x, r.y, ringRadius, 0, Math.PI * 2)
            ctx.strokeStyle = `rgba(${baseColor}, ${ringAlpha})`
            ctx.lineWidth = lw
            ctx.stroke()

            // Subtle specular crest on primary ring
            if (ring === 0 && ringRadius > 6) {
              ctx.beginPath()
              ctx.arc(r.x, r.y, ringRadius - 1.5, -Math.PI * 0.85, -Math.PI * 0.15)
              ctx.strokeStyle = `rgba(${highlightColor}, ${ringAlpha * 0.65})`
              ctx.lineWidth = Math.max(0.5, lw * 0.65)
              ctx.stroke()
            }
          }

          // Smooth deceleration as wave spreads
          r.radius += r.speed * (1 - progress * 0.45)
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  )
}
