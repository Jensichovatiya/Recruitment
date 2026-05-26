import * as React from 'react'
import { useEffect, useRef, useState, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/* ════════════════════════════════════════════════════════════════
   CursorSpotlight — soft radial gradient that follows the cursor.
   Wrap any section. Pure CSS variables, no re-render storms.
   ════════════════════════════════════════════════════════════════ */
export function CursorSpotlight({ children, className, color = 'var(--primary)' }: {
  children: ReactNode; className?: string; color?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const move = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
      el.style.setProperty('--my', `${e.clientY - rect.top}px`)
    }
    el.addEventListener('mousemove', move)
    return () => el.removeEventListener('mousemove', move)
  }, [])
  return (
    <div
      ref={ref}
      className={cn('relative isolate', className)}
      style={{
        backgroundImage: `radial-gradient(600px circle at var(--mx, 50%) var(--my, 50%), hsl(${color} / 0.08), transparent 40%)`,
      }}
    >
      {children}
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════
   RevealOnScroll — fade + translate when entering viewport.
   ════════════════════════════════════════════════════════════════ */
export function Reveal({ children, delay = 0, className, as: As = 'div' }: {
  children: ReactNode; delay?: number; className?: string; as?: any
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setShown(true),
      { threshold: 0.15 },
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <As
      ref={ref}
      className={cn(
        'transition-all duration-700 ease-out will-change-transform',
        shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        className,
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </As>
  )
}

/* ════════════════════════════════════════════════════════════════
   CountUp — animates a number from 0 to target on first view.
   ════════════════════════════════════════════════════════════════ */
export function CountUp({
  to, suffix = '', prefix = '', duration = 1400, decimals = 0,
}: { to: number; suffix?: string; prefix?: string; duration?: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [val, setVal] = useState(0)
  const fired = useRef(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !fired.current) {
          fired.current = true
          const start = performance.now()
          const tick = (t: number) => {
            const p = Math.min((t - start) / duration, 1)
            const ease = 1 - Math.pow(1 - p, 3)
            setVal(ease * to)
            if (p < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }
      },
      { threshold: 0.3 },
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [to, duration])
  const display = decimals > 0
    ? val.toFixed(decimals)
    : Math.floor(val).toLocaleString()
  return <span ref={ref}>{prefix}{display}{suffix}</span>
}

/* ════════════════════════════════════════════════════════════════
   Typewriter — rotates through words with type/delete animation.
   ════════════════════════════════════════════════════════════════ */
export function Typewriter({ words, className }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<'type' | 'hold' | 'del'>('type')
  useEffect(() => {
    const word = words[i]
    if (phase === 'type') {
      if (text.length < word.length) {
        const t = setTimeout(() => setText(word.slice(0, text.length + 1)), 65)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => setPhase('del'), 1700)
      return () => clearTimeout(t)
    }
    if (phase === 'del') {
      if (text.length > 0) {
        const t = setTimeout(() => setText(text.slice(0, -1)), 30)
        return () => clearTimeout(t)
      }
      setI((i + 1) % words.length)
      setPhase('type')
    }
  }, [text, phase, i, words])
  return (
    <span className={cn('inline-flex items-baseline', className)}>
      {text}
      <span className="ml-0.5 inline-block h-[0.85em] w-[3px] bg-current animate-pulse" />
    </span>
  )
}

/* ════════════════════════════════════════════════════════════════
   Marquee — auto-scrolling row, pauses on hover.
   ════════════════════════════════════════════════════════════════ */
export function Marquee({ children, speed = 40, reverse, className }: {
  children: ReactNode; speed?: number; reverse?: boolean; className?: string
}) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div
        className="flex gap-12 whitespace-nowrap py-2 hover:[animation-play-state:paused]"
        style={{ animation: `marquee-${reverse ? 'r' : 'l'} ${speed}s linear infinite` }}
      >
        <div className="flex gap-12 shrink-0">{children}</div>
        <div className="flex gap-12 shrink-0" aria-hidden>{children}</div>
      </div>
      <style>{`
        @keyframes marquee-l { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        @keyframes marquee-r { from { transform: translateX(-50%) } to { transform: translateX(0) } }
      `}</style>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════
   TiltCard — 3D-tilt on mouse move (subtle, senior).
   ════════════════════════════════════════════════════════════════ */
export function TiltCard({ children, className, max = 6 }: {
  children: ReactNode; className?: string; max?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `perspective(800px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(0)`
    }
    const onLeave = () => { el.style.transform = '' }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [max])
  return (
    <div
      ref={ref}
      className={cn('transition-transform duration-200 ease-out [transform-style:preserve-3d]', className)}
    >
      {children}
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════
   MockBrowser — chrome wrapper for product screenshots.
   ════════════════════════════════════════════════════════════════ */
export function MockBrowser({ url = 'tracket.com', children, className }: {
  url?: string; children: ReactNode; className?: string
}) {
  return (
    <div className={cn('rounded-xl border bg-card overflow-hidden shadow-2xl', className)}>
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b bg-muted/40">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
        <div className="ml-3 flex-1 max-w-md mx-auto">
          <div className="h-5 rounded-md bg-background border text-[10px] px-2 flex items-center text-muted-foreground">{url}</div>
        </div>
        <span className="text-[10px] text-muted-foreground">⋯</span>
      </div>
      <div className="bg-background">{children}</div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════
   ScrollProgressBar — top-of-page indicator.
   ════════════════════════════════════════════════════════════════ */
export function ScrollProgressBar() {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const p = h.scrollTop / (h.scrollHeight - h.clientHeight)
      setPct(Math.max(0, Math.min(1, p)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div className="fixed top-0 inset-x-0 h-0.5 z-[60] pointer-events-none">
      <div
        className="h-full bg-primary transition-[width] duration-100 ease-linear"
        style={{ width: `${pct * 100}%` }}
      />
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════
   SectionLabel — small editorial section tag.
   ════════════════════════════════════════════════════════════════ */
export function SectionLabel({ children, n }: { children: ReactNode; n?: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      {n && <span className="font-mono text-[10px] text-muted-foreground tracking-widest">{n}</span>}
      <span className="h-px w-8 bg-border" />
      <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-medium">{children}</span>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════
   StickyNarrative — text scrolls while sticky panel stays.
   Pass an array of {title, body, panel}.
   ════════════════════════════════════════════════════════════════ */
export interface NarrativeStep { title: string; body: string; panel: ReactNode }

export function StickyNarrative({ steps }: { steps: NarrativeStep[] }) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) {
          const i = refs.current.findIndex((r) => r === visible.target)
          if (i >= 0) setActive(i)
        }
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    refs.current.forEach((r) => r && obs.observe(r))
    return () => obs.disconnect()
  }, [steps.length])

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-32 lg:space-y-48">
        {steps.map((s, i) => (
          <div
            key={i}
            ref={(el) => (refs.current[i] = el)}
            className={cn(
              'transition-opacity duration-500',
              active === i ? 'opacity-100' : 'opacity-40',
            )}
          >
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground mb-3">
              0{i + 1} / 0{steps.length}
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{s.title}</h3>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed max-w-md">{s.body}</p>
          </div>
        ))}
      </div>
      <div className="hidden lg:block">
        <div className="sticky top-24 h-fit">
          <div className="relative overflow-hidden">
            {steps.map((s, i) => (
              <div
                key={i}
                className={cn(
                  'transition-all duration-500',
                  active === i ? 'opacity-100 translate-y-0' : 'absolute inset-0 opacity-0 translate-y-4 pointer-events-none',
                )}
              >
                {s.panel}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

