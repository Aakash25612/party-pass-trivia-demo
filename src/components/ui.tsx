import type { ReactNode } from 'react'

const ANSWER_COLORS = ['#ff4d6d', '#4cc9f0', '#ffd166', '#2ec4b6'] as const
const ANSWER_SHAPES = ['▲', '◆', '●', '■'] as const

export function answerColor(index: number) {
  return ANSWER_COLORS[index % ANSWER_COLORS.length]
}

export function answerShape(index: number) {
  return ANSWER_SHAPES[index % ANSWER_SHAPES.length]
}

export function Shell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="relative mx-auto flex h-full w-full max-w-md flex-col overflow-hidden bg-ink text-foam shadow-2xl sm:max-w-lg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 20% -10%, rgba(76,201,240,0.28), transparent 55%), radial-gradient(ellipse 70% 45% at 100% 10%, rgba(255,77,109,0.22), transparent 50%), radial-gradient(ellipse 60% 40% at 50% 100%, rgba(46,196,182,0.18), transparent 55%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className={`relative z-10 flex h-full flex-col ${className}`}>{children}</div>
    </div>
  )
}

export function Screen({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`flex min-h-0 flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] ${className}`}>
      {children}
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  tone = 'coral',
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  tone?: 'coral' | 'teal' | 'amber' | 'sky'
  className?: string
}) {
  const tones = {
    coral: 'bg-coral text-ink',
    teal: 'bg-teal text-ink',
    amber: 'bg-amber text-ink',
    sky: 'bg-sky text-ink',
  }
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full rounded-2xl px-5 py-4 text-center font-display text-xl font-semibold tracking-wide shadow-[0_6px_0_rgba(0,0,0,0.35)] transition active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 ${tones[tone]} ${className}`}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  onClick,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-4 py-2 font-body text-sm font-bold text-foam/70 transition hover:text-foam ${className}`}
    >
      {children}
    </button>
  )
}

export function TimerRing({
  value,
  max,
}: {
  value: number
  max: number
}) {
  const pct = Math.max(0, Math.min(1, value / max))
  const urgent = value <= 3
  return (
    <div className="relative grid h-16 w-16 place-items-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3.5" />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          stroke={urgent ? '#ff4d6d' : '#ffd166'}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={`${pct * 97.4} 97.4`}
          className="transition-[stroke-dasharray] duration-200"
        />
      </svg>
      <span className={`font-display text-2xl font-bold ${urgent ? 'text-coral' : 'text-amber'}`}>
        {value}
      </span>
    </div>
  )
}

export function AnswerButton({
  index,
  label,
  onClick,
  disabled,
  state,
}: {
  index: number
  label: string
  onClick: () => void
  disabled?: boolean
  state?: 'idle' | 'selected' | 'correct' | 'wrong' | 'dim'
}) {
  const color = answerColor(index)
  const visual =
    state === 'correct'
      ? 'ring-4 ring-white scale-[1.02]'
      : state === 'wrong'
        ? 'opacity-55 grayscale'
        : state === 'selected'
          ? 'ring-4 ring-white/80'
          : state === 'dim'
            ? 'opacity-40'
            : ''

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-[4.25rem] items-center gap-3 rounded-2xl px-4 py-3 text-left font-display text-lg font-semibold text-ink shadow-[0_5px_0_rgba(0,0,0,0.28)] transition active:translate-y-1 active:shadow-none disabled:active:translate-y-0 disabled:active:shadow-[0_5px_0_rgba(0,0,0,0.28)] ${visual}`}
      style={{ backgroundColor: color }}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-black/15 text-base">
        {answerShape(index)}
      </span>
      <span className="leading-tight">{label}</span>
    </button>
  )
}

export function Chip({ children, color = '#4cc9f0' }: { children: ReactNode; color?: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 font-body text-xs font-extrabold uppercase tracking-wider text-ink"
      style={{ backgroundColor: color }}
    >
      {children}
    </span>
  )
}
