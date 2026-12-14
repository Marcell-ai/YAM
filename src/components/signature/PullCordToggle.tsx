import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/app/providers'

type PullPhase = 'idle' | 'pulling' | 'rebound'

/** Hanging braided cord with a wooden knob. Pull (click, drag or Enter/Space) to switch light and dark. */
export function PullCordToggle() {
  const { theme, toggle } = useTheme()
  const reduce = useReducedMotion()
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 768px)').matches
      : true,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  const baseLength = isDesktop ? 230 : 78
  const pullDistance = useMotionValue(0)
  const ropeHeight = useTransform(
    pullDistance,
    (distance) => baseLength + distance,
  )
  const [phase, setPhase] = useState<PullPhase>('idle')
  const busy = useRef(false)
  const hovering = useRef(false)
  const suppressClick = useRef(false)
  const animationId = useRef(0)
  const ropeRef = useRef<HTMLDivElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const reducedAnimations = useRef<Animation[]>([])
  const pointerStart = useRef<{
    pointerId: number
    y: number
    offset: number
    dragging: boolean
  } | null>(null)

  const finishPull = (alreadyPulled = false) => {
    if (busy.current) return
    busy.current = true
    const currentAnimation = ++animationId.current
    setPhase('pulling')

    if (reduce) {
      const animateReducedPull = (from: number, to: number, onComplete: () => void) => {
        reducedAnimations.current.forEach((animation) => animation.cancel())
        const options: KeyframeAnimationOptions = {
          duration: 140,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards',
        }
        const animations = [
          ropeRef.current?.animate(
            [
              { height: `${baseLength + from}px` },
              { height: `${baseLength + to}px` },
            ],
            options,
          ),
          knobRef.current?.animate(
            [
              { top: `${baseLength + from}px` },
              { top: `${baseLength + to}px` },
            ],
            options,
          ),
        ].filter((animation): animation is Animation => !!animation)
        reducedAnimations.current = animations
        if (!animations.length) {
          onComplete()
          return
        }
        void Promise.all(animations.map((animation) => animation.finished)).then(
          () => {
            if (currentAnimation !== animationId.current) return
            onComplete()
          },
          () => {
            if (currentAnimation === animationId.current) {
              reducedAnimations.current = []
              setPhase('idle')
              busy.current = false
            }
          },
        )
      }

      const rebound = () => {
        if (currentAnimation !== animationId.current) return
        toggle()
        setPhase('rebound')
        animateReducedPull(18, 0, () => {
          if (currentAnimation !== animationId.current) return
          setPhase('idle')
          busy.current = false
        })
      }

      if (alreadyPulled) {
        rebound()
      } else {
        animateReducedPull(0, 18, rebound)
      }
      return
    }

    const rebound = () => {
      if (currentAnimation !== animationId.current) return
      toggle()
      setPhase('rebound')
      busy.current = false
      const animation = animate(pullDistance, hovering.current ? 4 : 0, {
        type: 'spring',
        stiffness: 300,
        damping: 10,
      })
      const settle = () => {
        if (currentAnimation === animationId.current) setPhase('idle')
      }
      void animation.finished.then(settle, settle)
    }

    if (!alreadyPulled) {
      animate(pullDistance, 30, {
        duration: 0.2,
        ease: [0.35, 0, 0.65, 1],
      })
      window.setTimeout(rebound, 210)
      return
    }

    rebound()
  }

  const returnToRest = () => {
    const currentAnimation = ++animationId.current
    reducedAnimations.current.forEach((animation) => animation.cancel())
    reducedAnimations.current = []
    setPhase('rebound')
    const animation = animate(pullDistance, hovering.current ? 4 : 0, {
      type: 'spring',
      stiffness: 300,
      damping: 10,
    })
    const settle = () => {
      if (currentAnimation === animationId.current) setPhase('idle')
    }
    void animation.finished.then(settle, settle)
  }

  const sway =
    phase === 'pulling'
      ? { rotate: [0, 1.5, -1, 0] }
      : phase === 'rebound'
        ? { rotate: [0, 2, -1, 0] }
        : { rotate: [-1, 1, -1] }
  const swayTransition =
    phase === 'idle'
      ? { duration: 4, ease: 'easeInOut' as const, repeat: Infinity }
      : { duration: phase === 'pulling' ? 0.2 : 0.7, ease: 'easeInOut' as const }

  return (
    <div
      className="no-print pointer-events-none fixed top-0 z-[45]"
      style={{
        right: isDesktop
          ? 'max(14px, calc((100vw - 1240px) / 2 - 48px))'
          : 'calc(12px + env(safe-area-inset-right))',
        touchAction: 'none',
        userSelect: 'none',
      }}
    >
      <motion.div
        animate={reduce ? { rotate: 0 } : sway}
        transition={reduce ? { duration: 0 } : swayTransition}
        className={isDesktop ? 'relative h-[300px] w-8' : 'relative h-[156px] w-8'}
        style={{ transformOrigin: 'top center' }}
      >
        <motion.div
          aria-hidden="true"
          ref={ropeRef}
          className="absolute top-0 left-1/2 w-[5px] -translate-x-1/2 rounded-b-sm"
          style={{
            height: ropeHeight,
            background:
              'repeating-linear-gradient(160deg, #d8cdb8 0 3px, #a89a80 3px 5px, #e9e0cf 5px 8px)',
            boxShadow: '1px 0 2px rgb(0 0 0 / 0.25)',
          }}
        />
        <motion.div
          ref={knobRef}
          className="pointer-events-auto absolute left-1/2 flex -translate-x-1/2 cursor-grab flex-col items-center active:cursor-grabbing"
          style={{
            top: baseLength,
            y: pullDistance,
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          <span
            aria-hidden="true"
            className="h-2.5 w-2 rounded-sm bg-gradient-to-b from-[#e6cf91] to-[#9c7a36]"
          />
          <motion.button
            type="button"
            onPointerDown={(event) => {
              if (reduce || (event.pointerType === 'mouse' && event.button !== 0))
                return
              pointerStart.current = {
                pointerId: event.pointerId,
                y: event.clientY,
                offset: pullDistance.get(),
                dragging: false,
              }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              const start = pointerStart.current
              if (!start || start.pointerId !== event.pointerId) return
              const delta = event.clientY - start.y
              if (!start.dragging && delta <= 6) return
              start.dragging = true
              pullDistance.set(
                Math.min(30, Math.max(0, start.offset + delta)),
              )
              setPhase('pulling')
            }}
            onPointerUp={(event) => {
              const start = pointerStart.current
              if (!start || start.pointerId !== event.pointerId) return
              const delta = event.clientY - start.y
              const distance = Math.min(30, Math.max(0, start.offset + delta))
              const wasDragged = start.dragging || delta > 6
              pointerStart.current = null

              if (wasDragged) {
                suppressClick.current = true
                window.setTimeout(() => {
                  suppressClick.current = false
                }, 0)
                if (distance >= 24) {
                  void finishPull(true)
                  return
                }
                returnToRest()
                return
              }

              setPhase('idle')
            }}
            onPointerCancel={(event) => {
              const start = pointerStart.current
              if (start?.pointerId !== event.pointerId) return
              pointerStart.current = null
              if (start.dragging) returnToRest()
              else setPhase('idle')
            }}
            onClick={() => {
              if (suppressClick.current) return
              void finishPull()
            }}
            onHoverStart={() => {
              hovering.current = true
              if (!reduce && !busy.current) {
                animate(pullDistance, 4, { duration: 0.15 })
              }
            }}
            onHoverEnd={() => {
              hovering.current = false
              if (!reduce && !busy.current) {
                animate(pullDistance, 0, { duration: 0.15 })
              }
            }}
            aria-label={
              theme === 'dark'
                ? 'Pull cord to switch to light mode'
                : 'Pull cord to switch to dark mode'
            }
            aria-pressed={theme === 'dark'}
            className="-mt-0.5 h-12 w-7 rounded-[50%_50%_48%_48%/38%_38%_62%_62%] shadow-[2px_6px_10px_rgb(0_0_0/0.35)]"
            style={{
              background:
                'radial-gradient(circle at 35% 30%, #b0784a 0%, #7a4724 45%, #4a2812 100%)',
              touchAction: 'none',
              userSelect: 'none',
            }}
          >
            <span className="sr-only">Toggle theme</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  )
}
