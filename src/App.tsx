import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { AdModal } from './components/AdModal'
import { EliminationFlag, ModeBadge, StreakOverlay, TurnIndicator } from './components/overlays'
import {
  AnswerButton,
  Chip,
  GhostButton,
  PrimaryButton,
  Screen,
  Shell,
  TimerRing,
} from './components/ui'
import { createInitialState, gameReducer } from './game/reducer'
import { AGE_BANDS, MODES, type AgeBand } from './game/types'
import { showAd } from './lib/ads'
import { track } from './lib/analytics'

const DRAFT_COLORS = ['#ff4d6d', '#4cc9f0', '#ffd166', '#2ec4b6', '#8ac926', '#7b5cff']

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)
  const [draftName, setDraftName] = useState('')
  const [draftAge, setDraftAge] = useState<AgeBand>('teens')

  const activePlayer = state.players[state.activePlayerIndex]
  const sorted = useMemo(
    () => [...state.players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)),
    [state.players],
  )

  useEffect(() => {
    track('app_open', { surface: 'demo' })
  }, [])

  useEffect(() => {
    track('phase_enter', { phase: state.phase, mode: state.mode, round: state.roundIndex })
  }, [state.phase, state.mode, state.roundIndex])

  useEffect(() => {
    if (state.phase !== 'countdown') return
    const id = window.setTimeout(() => dispatch({ type: 'TICK_COUNTDOWN' }), 700)
    return () => window.clearTimeout(id)
  }, [state.phase, state.countdown])

  useEffect(() => {
    if (state.phase !== 'question') return
    const id = window.setInterval(() => dispatch({ type: 'TICK_TIMER' }), 1000)
    return () => window.clearInterval(id)
  }, [state.phase, state.roundIndex])

  const playAd = useCallback((kind: 'interstitial' | 'rewarded') => showAd(kind), [])

  const addPlayer = () => {
    dispatch({ type: 'ADD_PLAYER', name: draftName, ageBand: draftAge })
    track('profile_created', { ageBand: draftAge })
    setDraftName('')
  }

  return (
    <Shell>
      {state.phase === 'home' && (
        <Screen className="justify-between gap-6">
          <div className="pt-8">
            <Chip color="#2ec4b6">Single device · Pass the phone</Chip>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[0.95] tracking-tight text-foam sm:text-6xl">
              Party
              <span className="block text-coral">Pass</span>
              <span className="block text-amber">Trivia</span>
            </h1>
            <p className="mt-4 max-w-[18rem] font-body text-base font-semibold leading-snug text-foam/70">
              Kahoot energy. One phone. Local profiles, timed rounds, streak & elimination modes.
            </p>
          </div>

          <div className="relative mb-2 overflow-hidden rounded-[2rem] bg-ink-soft/80 p-5">
            <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-coral/40 blur-2xl" />
            <div className="absolute -bottom-8 left-8 h-24 w-24 rounded-full bg-sky/35 blur-2xl" />
            <div className="relative grid grid-cols-2 gap-3">
              {['▲ Red', '◆ Blue', '● Yellow', '■ Teal'].map((label, i) => (
                <div
                  key={label}
                  className="rounded-2xl px-3 py-5 text-center font-display text-lg font-bold text-ink shadow-[0_4px_0_rgba(0,0,0,0.25)]"
                  style={{ backgroundColor: DRAFT_COLORS[i] }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          <PrimaryButton
            onClick={() => {
              track('cta_start')
              dispatch({ type: 'GO_PROFILES' })
            }}
          >
            Start a party
          </PrimaryButton>
        </Screen>
      )}

      {state.phase === 'profiles' && (
        <Screen className="gap-4">
          <header className="flex items-center justify-between">
            <GhostButton onClick={() => dispatch({ type: 'RESET_HOME' })}>← Back</GhostButton>
            <Chip>{state.players.length}/6 players</Chip>
          </header>

          <div>
            <h2 className="font-display text-3xl font-bold">Who’s playing?</h2>
            <p className="mt-1 font-body text-sm font-semibold text-foam/60">
              Local profiles only — name + age band. No login.
            </p>
          </div>

          <div className="rounded-3xl bg-white/6 p-4">
            <label className="font-body text-xs font-extrabold uppercase tracking-widest text-foam/50">
              Nickname
            </label>
            <input
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && state.players.length < 6) addPlayer()
              }}
              maxLength={14}
              placeholder="e.g. Mira"
              className="mt-2 w-full rounded-2xl border-0 bg-ink px-4 py-3 font-display text-xl text-foam outline-none ring-2 ring-transparent placeholder:text-foam/30 focus:ring-sky"
            />

            <p className="mt-4 font-body text-xs font-extrabold uppercase tracking-widest text-foam/50">
              Age band
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {AGE_BANDS.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => setDraftAge(band.id)}
                  className={`rounded-2xl px-2 py-3 font-display text-sm font-semibold transition ${
                    draftAge === band.id
                      ? 'bg-amber text-ink'
                      : 'bg-ink text-foam/70 ring-1 ring-white/10'
                  }`}
                >
                  {band.label}
                  <span className="mt-0.5 block text-[10px] font-body font-bold opacity-70">
                    {band.hint}
                  </span>
                </button>
              ))}
            </div>

            <PrimaryButton
              className="mt-4"
              tone="sky"
              disabled={state.players.length >= 6}
              onClick={addPlayer}
            >
              Add player
            </PrimaryButton>
          </div>

          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
            {state.players.length === 0 && (
              <p className="py-8 text-center font-body text-sm font-semibold text-foam/45">
                Add at least 2 players to continue.
              </p>
            )}
            {state.players.map((player, i) => (
              <div
                key={player.id}
                className="flex items-center justify-between rounded-2xl bg-ink-soft px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-xl font-display text-lg font-bold text-ink"
                    style={{ backgroundColor: DRAFT_COLORS[i % DRAFT_COLORS.length] }}
                  >
                    {player.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold">{player.name}</p>
                    <p className="font-body text-xs font-bold uppercase tracking-wider text-foam/45">
                      {player.ageBand}
                    </p>
                  </div>
                </div>
                <GhostButton onClick={() => dispatch({ type: 'REMOVE_PLAYER', id: player.id })}>
                  Remove
                </GhostButton>
              </div>
            ))}
          </div>

          <PrimaryButton
            disabled={state.players.length < 2}
            onClick={() => {
              track('profiles_ready', { count: state.players.length })
              dispatch({ type: 'GO_MODE' })
            }}
          >
            Pick a mode
          </PrimaryButton>
        </Screen>
      )}

      {state.phase === 'mode' && (
        <Screen className="gap-4">
          <header className="flex items-center justify-between">
            <GhostButton onClick={() => dispatch({ type: 'GO_PROFILES' })}>← Back</GhostButton>
            <Chip color="#ffd166">{state.players.length} ready</Chip>
          </header>
          <div>
            <h2 className="font-display text-3xl font-bold">Choose your chaos</h2>
            <p className="mt-1 font-body text-sm font-semibold text-foam/60">
              Same question screen — different overlays & scoring rules.
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-3">
            {MODES.map((mode) => {
              const selected = state.mode === mode.id
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'SELECT_MODE', mode: mode.id })
                    track('mode_selected', { mode: mode.id })
                  }}
                  className={`rounded-3xl p-5 text-left transition ${
                    selected ? 'ring-4 ring-white' : 'ring-1 ring-white/10'
                  }`}
                  style={{ backgroundColor: `${mode.accent}22` }}
                >
                  <p className="font-display text-2xl font-bold" style={{ color: mode.accent }}>
                    {mode.title}
                  </p>
                  <p className="mt-1 font-body text-sm font-semibold text-foam/70">{mode.blurb}</p>
                </button>
              )
            })}
          </div>

          <PrimaryButton
            onClick={() => {
              track('game_start', { mode: state.mode, players: state.players.length })
              dispatch({ type: 'START_GAME' })
            }}
          >
            Let’s play
          </PrimaryButton>
        </Screen>
      )}

      {state.phase === 'pass' && activePlayer && (
        <Screen className="justify-center gap-8 text-center">
          <ModeBadge mode={state.mode} />
          <div>
            <p className="font-body text-sm font-extrabold uppercase tracking-[0.2em] text-foam/50">
              Pass the phone to
            </p>
            <h2 className="mt-3 font-display text-5xl font-bold text-foam">{activePlayer.name}</h2>
            <p className="mt-3 font-body text-base font-semibold text-foam/60">
              Round {state.roundIndex + 1} of {state.config.totalRounds} · {activePlayer.score} pts
            </p>
          </div>
          <div className="relative mx-auto h-36 w-36">
            <div className="animate-pulse-ring absolute inset-0 rounded-full bg-coral/40" />
            <div
              className="absolute inset-4 grid place-items-center rounded-full font-display text-5xl font-bold text-ink"
              style={{ backgroundColor: DRAFT_COLORS[state.activePlayerIndex % DRAFT_COLORS.length] }}
            >
              {activePlayer.name.slice(0, 1).toUpperCase()}
            </div>
          </div>
          {state.mode === 'elimination' && (
            <EliminationFlag eliminated={activePlayer.eliminated} />
          )}
          <PrimaryButton tone="amber" onClick={() => dispatch({ type: 'BEGIN_TURN' })}>
            I’m ready
          </PrimaryButton>
        </Screen>
      )}

      {state.phase === 'countdown' && (
        <Screen className="items-center justify-center">
          <p className="font-body text-sm font-extrabold uppercase tracking-[0.25em] text-foam/50">
            Get ready
          </p>
          <p
            key={state.countdown}
            className="mt-4 font-display text-[7rem] font-bold leading-none text-amber"
          >
            {state.countdown}
          </p>
        </Screen>
      )}

      {state.phase === 'question' && state.question && activePlayer && (
        <Screen className="relative gap-4">
          <StreakOverlay streak={state.mode === 'streak' ? activePlayer.streak : 0} />
          <TurnIndicator
            player={activePlayer}
            round={state.roundIndex + 1}
            total={state.config.totalRounds}
          />

          <div className="flex items-start justify-between gap-3">
            <div>
              <Chip color="#2ec4b6">{state.question.category}</Chip>
              <h2 className="mt-3 font-display text-2xl font-bold leading-snug sm:text-3xl">
                {state.question.prompt}
              </h2>
            </div>
            <TimerRing value={state.timeLeft} max={state.config.roundSeconds} />
          </div>

          <div className="mt-auto grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.question.answers.map((answer, index) => (
              <AnswerButton
                key={answer}
                index={index}
                label={answer}
                onClick={() => {
                  track('answer_submitted', {
                    correct: index === state.question!.correctIndex,
                    timeLeft: state.timeLeft,
                  })
                  dispatch({ type: 'ANSWER', index })
                }}
              />
            ))}
          </div>
        </Screen>
      )}

      {state.phase === 'reveal' && state.question && activePlayer && state.lastResult && (
        <Screen className="gap-4">
          <TurnIndicator
            player={activePlayer}
            round={state.roundIndex + 1}
            total={state.config.totalRounds}
          />

          <div
            className={`rounded-3xl px-5 py-6 text-center ${
              state.lastResult.correct ? 'bg-teal/20' : 'bg-coral/20'
            }`}
          >
            <p className="font-display text-3xl font-bold">
              {state.lastResult.timedOut
                ? 'Time’s up!'
                : state.lastResult.correct
                  ? 'Nailed it!'
                  : 'Nope!'}
            </p>
            <p className="mt-2 font-body text-lg font-bold text-foam/75">
              {state.lastResult.correct
                ? `+${state.lastResult.points} points`
                : state.mode === 'elimination'
                  ? `${activePlayer.name} is out`
                  : 'No points this round'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.question.answers.map((answer, index) => {
              const isCorrect = index === state.question!.correctIndex
              const isSelected = index === state.selectedAnswer
              let buttonState: 'correct' | 'wrong' | 'dim' | 'idle' = 'dim'
              if (isCorrect) buttonState = 'correct'
              else if (isSelected) buttonState = 'wrong'
              return (
                <AnswerButton
                  key={answer}
                  index={index}
                  label={answer}
                  disabled
                  state={buttonState}
                  onClick={() => undefined}
                />
              )
            })}
          </div>

          <PrimaryButton
            className="mt-auto"
            tone="teal"
            onClick={() => dispatch({ type: 'CONTINUE_AFTER_REVEAL' })}
          >
            Continue
          </PrimaryButton>
        </Screen>
      )}

      {state.phase === 'scoreboard' && (
        <Screen className="gap-4">
          <div>
            <ModeBadge mode={state.mode} />
            <h2 className="mt-3 font-display text-3xl font-bold">Scoreboard</h2>
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
            {sorted.map((player, i) => (
              <div
                key={player.id}
                className={`flex items-center justify-between rounded-2xl px-4 py-3 ${
                  player.eliminated ? 'bg-coral/15 opacity-70' : 'bg-white/8'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink font-display text-sm font-bold text-amber">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold">
                      {player.name}
                      {player.eliminated ? ' · out' : ''}
                    </p>
                    {state.mode === 'streak' && player.bestStreak > 0 && (
                      <p className="font-body text-xs font-bold text-amber">
                        Best streak {player.bestStreak}
                      </p>
                    )}
                  </div>
                </div>
                <p className="font-display text-xl font-bold">{player.score}</p>
              </div>
            ))}
          </div>
          <PrimaryButton onClick={() => dispatch({ type: 'CONTINUE_SCOREBOARD' })}>
            Next player
          </PrimaryButton>
        </Screen>
      )}

      {(state.phase === 'ad_interstitial' || state.phase === 'ad_rewarded') && (
        <Screen>
          <AdModal
            kind={state.phase === 'ad_rewarded' ? 'rewarded' : 'interstitial'}
            message={state.adMessage}
            playAd={playAd}
            onComplete={(rewardGranted) =>
              dispatch({ type: 'AD_FINISHED', rewardGranted })
            }
          />
        </Screen>
      )}

      {state.phase === 'game_over' && (
        <Screen className="gap-4">
          <div className="text-center">
            <Chip color="#ffd166">Game over</Chip>
            <h2 className="mt-3 font-display text-4xl font-bold">
              {sorted[0]?.name} wins!
            </h2>
            <p className="mt-2 font-body text-sm font-semibold text-foam/60">
              {sorted[0]?.score} points · {state.mode} mode
            </p>
          </div>

          <div className="space-y-2">
            {sorted.map((player, i) => (
              <div
                key={player.id}
                className="flex items-center justify-between rounded-2xl bg-white/8 px-4 py-3"
              >
                <p className="font-display text-lg font-semibold">
                  {i + 1}. {player.name}
                </p>
                <p className="font-display text-xl font-bold">{player.score}</p>
              </div>
            ))}
          </div>

          {state.rewardPending && (
            <PrimaryButton
              tone="amber"
              onClick={() => {
                track('reward_cta_tap')
                dispatch({ type: 'WATCH_REWARD_AD' })
              }}
            >
              Watch ad · +150 to winner
            </PrimaryButton>
          )}

          <div className="mt-auto space-y-2">
            <PrimaryButton
              tone="teal"
              onClick={() => {
                track('play_again')
                dispatch({ type: 'PLAY_AGAIN' })
              }}
            >
              Play again
            </PrimaryButton>
            <GhostButton
              className="w-full py-3"
              onClick={() => {
                track('reset_home')
                dispatch({ type: 'RESET_HOME' })
              }}
            >
              Back to home
            </GhostButton>
          </div>
        </Screen>
      )}
    </Shell>
  )
}
