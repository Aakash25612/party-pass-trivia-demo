export type AgeBand = 'kids' | 'teens' | 'adults'

export type GameMode = 'classic' | 'streak' | 'elimination'

export type Phase =
  | 'home'
  | 'profiles'
  | 'mode'
  | 'pass'
  | 'countdown'
  | 'question'
  | 'reveal'
  | 'scoreboard'
  | 'ad_interstitial'
  | 'ad_rewarded'
  | 'game_over'

export interface Player {
  id: string
  name: string
  ageBand: AgeBand
  score: number
  streak: number
  bestStreak: number
  eliminated: boolean
}

export interface Question {
  id: string
  prompt: string
  answers: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface RoundResult {
  playerId: string
  questionId: string
  correct: boolean
  timedOut: boolean
  points: number
  timeLeft: number
}

export interface GameConfig {
  roundSeconds: number
  totalRounds: number
  pointsCorrect: number
  pointsSpeedBonus: number
}

export const DEFAULT_CONFIG: GameConfig = {
  roundSeconds: 12,
  totalRounds: 8,
  pointsCorrect: 100,
  pointsSpeedBonus: 50,
}

export const AGE_BANDS: { id: AgeBand; label: string; hint: string }[] = [
  { id: 'kids', label: 'Kids', hint: '8–12' },
  { id: 'teens', label: 'Teens', hint: '13–17' },
  { id: 'adults', label: 'Adults', hint: '18+' },
]

export const MODES: {
  id: GameMode
  title: string
  blurb: string
  accent: string
}[] = [
  {
    id: 'classic',
    title: 'Classic',
    blurb: 'Pass the phone. Score points. Race the clock.',
    accent: '#4cc9f0',
  },
  {
    id: 'streak',
    title: 'Hot Streak',
    blurb: 'Chain correct answers for multiplier vibes.',
    accent: '#ffd166',
  },
  {
    id: 'elimination',
    title: 'Sudden Out',
    blurb: 'One miss and you’re benched until the finale.',
    accent: '#ff4d6d',
  },
]
