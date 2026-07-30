import { useEffect, useRef, useState } from 'react'
import type { AdKind } from '../lib/ads'

export function AdModal({
  kind,
  message,
  onComplete,
  playAd,
}: {
  kind: AdKind
  message: string
  onComplete: (rewardGranted: boolean) => void
  playAd: (kind: AdKind) => Promise<{ rewardGranted: boolean }>
}) {
  const [progress, setProgress] = useState(0)
  const done = useRef(false)

  useEffect(() => {
    done.current = false
    let cancelled = false
    const duration = kind === 'rewarded' ? 4000 : 2500
    const started = Date.now()
    const tick = window.setInterval(() => {
      setProgress(Math.min(100, ((Date.now() - started) / duration) * 100))
    }, 50)

    playAd(kind).then((result) => {
      if (cancelled || done.current) return
      done.current = true
      window.clearInterval(tick)
      setProgress(100)
      window.setTimeout(() => onComplete(result.rewardGranted), 400)
    })

    return () => {
      cancelled = true
      window.clearInterval(tick)
    }
    // intentionally run once per mount/kind
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind])

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <div className="relative w-full overflow-hidden rounded-3xl bg-ink-soft p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
        <div className="mb-4 inline-flex rounded-full bg-white/10 px-3 py-1 font-body text-xs font-extrabold uppercase tracking-widest text-foam/70">
          AdMob · {kind}
        </div>
        <div className="mx-auto mb-4 grid h-28 w-full place-items-center rounded-2xl bg-gradient-to-br from-sky/30 via-coral/20 to-amber/30">
          <p className="font-display text-3xl font-bold text-foam">Sponsored</p>
        </div>
        <p className="font-body text-base font-semibold text-foam/80">{message}</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-teal transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 font-body text-xs font-bold text-foam/45">
          Simulating ad playback…
        </p>
      </div>
    </div>
  )
}
