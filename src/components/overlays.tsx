import { Chip } from './ui'
import type { GameMode, Player } from '../game/types'

export function TurnIndicator({ player, round, total }: { player: Player; round: number; total: number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/8 px-4 py-3 backdrop-blur-sm">
      <div>
        <p className="font-body text-xs font-bold uppercase tracking-widest text-foam/55">Now playing</p>
        <p className="font-display text-2xl font-semibold text-foam">{player.name}</p>
      </div>
      <div className="text-right">
        <Chip color="#ffd166">
          Round {round}/{total}
        </Chip>
        <p className="mt-1 font-body text-sm font-bold text-foam/60">{player.score} pts</p>
      </div>
    </div>
  )
}

export function StreakOverlay({ streak }: { streak: number }) {
  if (streak < 2) return null
  return (
    <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2">
      <div className="animate-floaty rounded-full bg-amber px-4 py-2 font-display text-sm font-bold text-ink shadow-lg">
        🔥 {streak} streak
      </div>
    </div>
  )
}

export function EliminationFlag({ eliminated }: { eliminated: boolean }) {
  if (!eliminated) return null
  return (
    <div className="rounded-2xl border border-coral/40 bg-coral/15 px-4 py-3 text-center font-display text-lg font-semibold text-coral">
      Eliminated — sit tight for the finale
    </div>
  )
}

export function ModeBadge({ mode }: { mode: GameMode }) {
  const map = {
    classic: { label: 'Classic', color: '#4cc9f0' },
    streak: { label: 'Hot Streak', color: '#ffd166' },
    elimination: { label: 'Sudden Out', color: '#ff4d6d' },
  }
  const m = map[mode]
  return <Chip color={m.color}>{m.label}</Chip>
}
