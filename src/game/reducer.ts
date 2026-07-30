import { QUESTIONS } from './questions'
import { QuestionQueue } from './questionQueue'
import {
  DEFAULT_CONFIG,
  type AgeBand,
  type GameConfig,
  type GameMode,
  type Phase,
  type Player,
  type Question,
  type RoundResult,
} from './types'

export interface GameState {
  phase: Phase
  players: Player[]
  mode: GameMode
  config: GameConfig
  roundIndex: number
  activePlayerIndex: number
  question: Question | null
  timeLeft: number
  selectedAnswer: number | null
  lastResult: RoundResult | null
  countdown: number
  history: RoundResult[]
  rewardPending: boolean
  adMessage: string
}

export type GameAction =
  | { type: 'GO_PROFILES' }
  | { type: 'ADD_PLAYER'; name: string; ageBand: AgeBand }
  | { type: 'REMOVE_PLAYER'; id: string }
  | { type: 'GO_MODE' }
  | { type: 'SELECT_MODE'; mode: GameMode }
  | { type: 'START_GAME' }
  | { type: 'BEGIN_TURN' }
  | { type: 'TICK_COUNTDOWN' }
  | { type: 'TICK_TIMER' }
  | { type: 'ANSWER'; index: number }
  | { type: 'TIMEOUT' }
  | { type: 'CONTINUE_AFTER_REVEAL' }
  | { type: 'CONTINUE_SCOREBOARD' }
  | { type: 'AD_FINISHED'; rewardGranted?: boolean }
  | { type: 'WATCH_REWARD_AD' }
  | { type: 'PLAY_AGAIN' }
  | { type: 'RESET_HOME' }

let queue = new QuestionQueue(QUESTIONS)

function uid() {
  return `p_${Math.random().toString(36).slice(2, 9)}`
}

export function createInitialState(): GameState {
  queue = new QuestionQueue(QUESTIONS)
  return {
    phase: 'home',
    players: [],
    mode: 'classic',
    config: DEFAULT_CONFIG,
    roundIndex: 0,
    activePlayerIndex: 0,
    question: null,
    timeLeft: DEFAULT_CONFIG.roundSeconds,
    selectedAnswer: null,
    lastResult: null,
    countdown: 3,
    history: [],
    rewardPending: false,
    adMessage: '',
  }
}

function livingPlayers(players: Player[]) {
  return players.filter((p) => !p.eliminated)
}

function nextActiveIndex(players: Player[], from: number) {
  const living = livingPlayers(players)
  if (living.length === 0) return from
  for (let step = 1; step <= players.length; step += 1) {
    const idx = (from + step) % players.length
    if (!players[idx].eliminated) return idx
  }
  return from
}

function scoreAnswer(
  state: GameState,
  correct: boolean,
  timedOut: boolean,
  timeLeft: number,
): { players: Player[]; result: RoundResult } {
  const player = state.players[state.activePlayerIndex]
  let points = 0
  let streak = player.streak
  let bestStreak = player.bestStreak
  let eliminated = player.eliminated

  if (correct) {
    const speedRatio = timeLeft / state.config.roundSeconds
    points = state.config.pointsCorrect + Math.round(state.config.pointsSpeedBonus * speedRatio)
    if (state.mode === 'streak') {
      streak += 1
      bestStreak = Math.max(bestStreak, streak)
      points += streak * 25
    } else {
      streak = 0
    }
  } else {
    streak = 0
    if (state.mode === 'elimination') {
      eliminated = true
    }
  }

  const result: RoundResult = {
    playerId: player.id,
    questionId: state.question?.id ?? '',
    correct,
    timedOut,
    points,
    timeLeft,
  }

  const players = state.players.map((p, i) =>
    i === state.activePlayerIndex
      ? {
          ...p,
          score: p.score + points,
          streak,
          bestStreak,
          eliminated,
        }
      : p,
  )

  return { players, result }
}

function afterRevealPhase(state: GameState): Phase {
  const completedRounds = state.roundIndex + 1
  const living = livingPlayers(state.players)

  if (state.mode === 'elimination' && living.length <= 1) {
    return completedRounds % 3 === 0 ? 'ad_interstitial' : 'game_over'
  }

  if (completedRounds >= state.config.totalRounds) {
    return 'game_over'
  }

  if (completedRounds % 3 === 0) {
    return 'ad_interstitial'
  }

  return 'scoreboard'
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'GO_PROFILES':
      return { ...state, phase: 'profiles' }

    case 'ADD_PLAYER': {
      if (state.players.length >= 6) return state
      const name = action.name.trim() || `Player ${state.players.length + 1}`
      return {
        ...state,
        players: [
          ...state.players,
          {
            id: uid(),
            name: name.slice(0, 14),
            ageBand: action.ageBand,
            score: 0,
            streak: 0,
            bestStreak: 0,
            eliminated: false,
          },
        ],
      }
    }

    case 'REMOVE_PLAYER':
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.id),
      }

    case 'GO_MODE':
      if (state.players.length < 2) return state
      return { ...state, phase: 'mode' }

    case 'SELECT_MODE':
      return { ...state, mode: action.mode }

    case 'START_GAME':
      return {
        ...state,
        phase: 'pass',
        roundIndex: 0,
        activePlayerIndex: 0,
        history: [],
        question: null,
        selectedAnswer: null,
        lastResult: null,
        rewardPending: false,
        players: state.players.map((p) => ({
          ...p,
          score: 0,
          streak: 0,
          bestStreak: 0,
          eliminated: false,
        })),
      }

    case 'BEGIN_TURN':
      return {
        ...state,
        phase: 'countdown',
        countdown: 3,
        question: queue.next(),
        timeLeft: state.config.roundSeconds,
        selectedAnswer: null,
        lastResult: null,
      }

    case 'TICK_COUNTDOWN': {
      if (state.countdown <= 1) {
        return { ...state, phase: 'question', countdown: 0 }
      }
      return { ...state, countdown: state.countdown - 1 }
    }

    case 'TICK_TIMER': {
      if (state.phase !== 'question') return state
      if (state.timeLeft <= 1) {
        return gameReducer({ ...state, timeLeft: 0 }, { type: 'TIMEOUT' })
      }
      return { ...state, timeLeft: state.timeLeft - 1 }
    }

    case 'ANSWER': {
      if (state.phase !== 'question' || state.selectedAnswer !== null || !state.question) {
        return state
      }
      const correct = action.index === state.question.correctIndex
      const { players, result } = scoreAnswer(state, correct, false, state.timeLeft)
      return {
        ...state,
        phase: 'reveal',
        selectedAnswer: action.index,
        players,
        lastResult: result,
        history: [...state.history, result],
      }
    }

    case 'TIMEOUT': {
      if (state.phase !== 'question' || !state.question) return state
      const { players, result } = scoreAnswer(state, false, true, 0)
      return {
        ...state,
        phase: 'reveal',
        selectedAnswer: null,
        players,
        lastResult: result,
        history: [...state.history, result],
        timeLeft: 0,
      }
    }

    case 'CONTINUE_AFTER_REVEAL': {
      const nextPhase = afterRevealPhase(state)
      if (nextPhase === 'ad_interstitial') {
        return {
          ...state,
          phase: 'ad_interstitial',
          adMessage: 'Demo interstitial — packing the next round…',
        }
      }
      if (nextPhase === 'game_over') {
        return { ...state, phase: 'game_over', rewardPending: true }
      }
      return { ...state, phase: 'scoreboard' }
    }

    case 'CONTINUE_SCOREBOARD': {
      const nextIndex = nextActiveIndex(state.players, state.activePlayerIndex)
      return {
        ...state,
        phase: 'pass',
        roundIndex: state.roundIndex + 1,
        activePlayerIndex: nextIndex,
        question: null,
        selectedAnswer: null,
        lastResult: null,
      }
    }

    case 'AD_FINISHED': {
      if (state.phase === 'ad_rewarded') {
        const bonus = action.rewardGranted ? 150 : 0
        const winnerId = [...state.players].sort((a, b) => b.score - a.score)[0]?.id
        return {
          ...state,
          phase: 'game_over',
          rewardPending: false,
          players: state.players.map((p) =>
            p.id === winnerId ? { ...p, score: p.score + bonus } : p,
          ),
        }
      }

      const living = livingPlayers(state.players)
      const eliminationDone = state.mode === 'elimination' && living.length <= 1
      const roundsDone = state.roundIndex + 1 >= state.config.totalRounds
      if (eliminationDone || roundsDone) {
        return { ...state, phase: 'game_over', rewardPending: true }
      }

      const nextIndex = nextActiveIndex(state.players, state.activePlayerIndex)
      return {
        ...state,
        phase: 'pass',
        roundIndex: state.roundIndex + 1,
        activePlayerIndex: nextIndex,
        question: null,
        selectedAnswer: null,
        lastResult: null,
      }
    }

    case 'WATCH_REWARD_AD':
      return {
        ...state,
        phase: 'ad_rewarded',
        adMessage: 'Demo rewarded ad — watch for +150 to the winner',
      }

    case 'PLAY_AGAIN': {
      const kept = state.players.map((p) => ({
        ...p,
        score: 0,
        streak: 0,
        bestStreak: 0,
        eliminated: false,
      }))
      queue = new QuestionQueue(QUESTIONS)
      return {
        ...createInitialState(),
        phase: 'mode',
        players: kept,
        mode: state.mode,
      }
    }

    case 'RESET_HOME':
      queue = new QuestionQueue(QUESTIONS)
      return createInitialState()

    default:
      return state
  }
}
