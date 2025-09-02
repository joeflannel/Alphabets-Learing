import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ALPHABETS } from '../data/alphabets'
import type { AlphabetId, LetterDef } from '../types'
import { addXp, applyDailyDecay, getAlphabetProgress, getSelectedAlphabet, unlockNextBatchIfReady } from '../state/storage'
import { LEVEL_THRESHOLDS, xpToLevel } from '../state/levels'
import { latinToIpa } from '../utils/phonetic'

function useAlphabet(): [AlphabetId | undefined, ReturnType<typeof Object.values>[number] | undefined] {
  const id = getSelectedAlphabet()
  const def = id ? ALPHABETS[id] : undefined
  return [id, def]
}

function pickQuestion(letters: LetterDef[]): { letter: LetterDef; options: string[] } {
  const letter = letters[Math.floor(Math.random() * letters.length)]
  const allLatins = Array.from(new Set(letters.map((l: LetterDef) => l.latin)))
  const correct = letter.latin
  const distractors = allLatins.filter((x) => x !== correct).sort(() => Math.random() - 0.5).slice(0, 3)
  const options = [...distractors, correct].sort(() => Math.random() - 0.5)
  return { letter, options }
}

export default function Practice() {
  const nav = useNavigate()
  const [alphabetId, alphabet] = useAlphabet()
  const [question, setQuestion] = useState<{ letter: LetterDef; options: string[] } | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [xpDelta, setXpDelta] = useState<number>(0)
  const [showXp, setShowXp] = useState<boolean>(false)
  const [duration, setDuration] = useState<30 | 60>(30)
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const [running, setRunning] = useState<boolean>(false)
  const [correctCount, setCorrectCount] = useState<number>(0)
  const [mistakeCount, setMistakeCount] = useState<number>(0)
  const [showSummary, setShowSummary] = useState<boolean>(false)
  const [reviewCountdown, setReviewCountdown] = useState<number | null>(null)
  const progress = alphabetId ? getAlphabetProgress(alphabetId) : undefined

  useEffect(() => {
    applyDailyDecay()
  }, [])

  useEffect(() => {
    if (!alphabetId || !alphabet) return
    const fresh = getAlphabetProgress(alphabetId)
    const unlocked = fresh?.unlockedLetterIds || []
    const available = (alphabet.rows.flat() as LetterDef[])
      .filter((l: LetterDef) => unlocked.includes(l.id))
      .filter((l: LetterDef) => xpToLevel(fresh.letters[l.id]?.xp ?? 0) < 3)
    if (available.length === 0) {
      setQuestion(null)
      return
    }
    setQuestion(pickQuestion(available))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alphabetId, alphabet, progress?.unlockedLetterIds?.join(',')])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!question || !running || showSummary) return
      let index = -1
      if (e.key === '1' || e.code === 'Numpad1') index = 0
      if (e.key === '2' || e.code === 'Numpad2') index = 1
      if (e.key === '3' || e.code === 'Numpad3') index = 2
      if (e.key === '4' || e.code === 'Numpad4') index = 3
      if (index > -1 && question.options[index]) {
        e.preventDefault()
        onAnswer(question.options[index])
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [question, running, showSummary])

  // Timer controls
  useEffect(() => {
    if (!running) return
    setTimeLeft(duration)
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(iv); setRunning(false); setShowSummary(true); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [running, duration])

  if (!alphabetId || !alphabet) {
    return (
      <div className="space-y-2">
        <p>No alphabet selected.</p>
        <button className="px-3 py-2 rounded border border-neutral-800" onClick={() => nav('/')}>Choose alphabet</button>
      </div>
    )
  }

  const onAnswer = async (option: string) => {
    if (!question || !running || showSummary) return
    const correct = option === question.letter.latin
    if (correct) {
      addXp(alphabetId, question.letter.id, 5)
      setXpDelta(5)
      setShowXp(true)
      if (running) setCorrectCount((v) => v + 1)
      unlockNextBatchIfReady(alphabetId)
      setHint(null)
      setQuestion(() => {
        const fresh = getAlphabetProgress(alphabetId)
        const unlocked = fresh.unlockedLetterIds
        const pool = (alphabet.rows.flat() as LetterDef[])
          .filter((l: LetterDef) => unlocked.includes(l.id))
          .filter((l: LetterDef) => xpToLevel(fresh.letters[l.id]?.xp ?? 0) < 3)
        return pool.length ? pickQuestion(pool) : null
      })
    } else {
      setHint(`Hint: ${latinToIpa(question.letter.latin, alphabetId)}`)
      addXp(alphabetId, question.letter.id, -2)
      setXpDelta(-2)
      setShowXp(true)
      if (running) setMistakeCount((v) => v + 1)
    }
  }

  const xp = question ? (progress?.letters[question.letter.id]?.xp ?? 0) : 0
  const level = xpToLevel(xp)
  const attempts = correctCount + mistakeCount
  const score = Math.max(0, correctCount * 5 - mistakeCount * 2)
  const accuracy = attempts ? correctCount / attempts : 0
  const lowScore = attempts >= 5 && accuracy < 0.5

  useEffect(() => {
    if (!showSummary || !lowScore) return
    setReviewCountdown(3)
    const iv = setInterval(() => setReviewCountdown((s) => (s !== null ? Math.max(0, s - 1) : s)), 1000)
    const to = setTimeout(() => { setShowSummary(false); nav('/review') }, 3000)
    return () => { clearInterval(iv); clearTimeout(to); setReviewCountdown(null) }
  }, [showSummary, lowScore, nav])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button className="text-xs text-white/60 hover:text-white/90 underline" onClick={() => nav('/')}>← Home</button>
        {running ? (
          <div className="px-2 py-1 rounded-md border border-neutral-800 bg-neutral-900 text-white/80 text-xs">{timeLeft}s</div>
        ) : <div />}
      </div>

      {!running && !showSummary && (
        <div className="py-16 grid place-items-center">
          <div className="text-center space-y-5">
            <div className="text-lg font-semibold">Grind mode</div>
            <div className="text-sm text-white/60">Choose duration</div>
            <div className="flex items-center justify-center gap-3">
              <button
                className={`px-4 py-2 rounded-full text-base border ${duration === 30 ? 'border-emerald-600 bg-emerald-900/40 text-emerald-200' : 'border-neutral-800 bg-neutral-900 text-white/80'} hover:bg-neutral-800`}
                onClick={() => setDuration(30)}
              >30 seconds</button>
              <button
                className={`px-4 py-2 rounded-full text-base border ${duration === 60 ? 'border-emerald-600 bg-emerald-900/40 text-emerald-200' : 'border-neutral-800 bg-neutral-900 text-white/80'} hover:bg-neutral-800`}
                onClick={() => setDuration(60)}
              >1 minute</button>
            </div>
            <div>
              <button
                className="px-6 py-2 rounded-full text-base border border-emerald-700/60 bg-emerald-900/40 text-emerald-200 hover:bg-emerald-800/50"
                onClick={() => { setShowSummary(false); setTimeLeft(duration); setRunning(true); setCorrectCount(0); setMistakeCount(0) }}
              >Start</button>
            </div>
          </div>
        </div>
      )}

      {question && (
        <div className={`space-y-5 ${!running ? 'hidden' : ''}`} data-tour="practice-card">
          <div className="rounded-2xl border border-neutral-800/80 bg-neutral-900/70 p-5 shadow-md shadow-black/20 relative overflow-hidden">
            <div className="flex items-center justify-between gap-6">
              <div className={`text-7xl font-bold leading-none ${level >= 1 ? 'text-emerald-400' : ''} ${level >= 2 ? 'drop-shadow-[0_0_14px_rgba(16,185,129,0.5)]' : ''}`}>
                {question.letter.glyph}
              </div>
              <div className="flex-1">
                <div className="text-xs text-white/60 mb-1">Level {level}</div>
                <div className="h-2 w-full rounded bg-neutral-800 overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, Math.round((xp / LEVEL_THRESHOLDS.level3) * 100))}%` }} />
                </div>
                <div className="mt-1 text-xs text-white/50">XP {xp} / {LEVEL_THRESHOLDS.level3}</div>
              </div>
            </div>
            {showXp && (
              <div className={`xp-float pointer-events-none absolute left-1/2 -translate-x-1/2 top-2 text-sm font-semibold ${xpDelta > 0 ? 'text-emerald-400' : 'text-rose-400'}`}
                   onAnimationEnd={() => setShowXp(false)}>
                {xpDelta > 0 ? `+${xpDelta} XP` : `${xpDelta} XP`}
              </div>
            )}
          </div>

          <div className={`grid grid-cols-2 gap-3 ${(!running || showSummary) ? 'pointer-events-none opacity-70' : ''}`} data-tour="practice-options">
            {question.options.map((opt, i) => (
              <button
                key={`${opt}-${i}`}
                onClick={() => onAnswer(opt)}
                disabled={!running || showSummary}
                className={`rounded-lg border border-neutral-800 bg-neutral-900 py-3 text-center font-medium shadow-sm transition-transform focus:outline-none ${(!running || showSummary) ? 'cursor-not-allowed' : 'hover:bg-neutral-800 hover:shadow-md hover:shadow-black/20 active:scale-[0.98]'}`}
              >
                <span className="hidden lg:inline text-white/40 text-xs mr-2">{i + 1}.</span>{latinToIpa(opt, alphabetId)}
              </button>
            ))}
          </div>

          {hint && <div className="text-amber-400 text-sm animate-pulse">{hint}</div>}
          {running && (
            <div className="text-xs text-white/60 flex items-center justify-between">
              <span>Correct: {correctCount}</span>
              <span>Mistakes: {mistakeCount}</span>
            </div>
          )}
        </div>
      )}
      {!question && (
        <div className="text-white/70 text-sm">All unlocked letters are mastered. Try Review mode.</div>
      )}

      {showSummary && (
        <div className="fixed inset-0 z-50 bg-black/60" onClick={() => setShowSummary(false)}>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 max-w-[90vw] rounded-xl border border-neutral-800 bg-neutral-900/95 p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="text-lg font-semibold">Learning session summary</div>
            <div className="mt-1 text-xs text-white/60">Duration: {duration}s</div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md border border-neutral-800 bg-neutral-900 py-2">Correct<br/><span className="text-emerald-400 font-medium">{correctCount}</span></div>
              <div className="rounded-md border border-neutral-800 bg-neutral-900 py-2">Mistakes<br/><span className="text-rose-400 font-medium">{mistakeCount}</span></div>
            </div>
            <div className="mt-3 text-sm">Score: <span className="font-medium">{score}</span> {attempts > 0 && (<span className="text-white/50 ml-1">· {Math.round(accuracy * 100)}% acc</span>)}</div>
            {lowScore && (
              <div className="mt-2 text-[11px] text-amber-300">We recommend reviewing. {reviewCountdown !== null && <span>Opening Review in {reviewCountdown}s…</span>}</div>
            )}
            <div className="mt-4 flex items-center justify-center">
              <button className="px-4 py-2 rounded-md border border-emerald-700/60 bg-emerald-900/40 text-emerald-200 hover:bg-emerald-800/50" onClick={() => { setShowSummary(false); setTimeLeft(duration); setRunning(true); setCorrectCount(0); setMistakeCount(0); setHint(null) }}>Restart</button>
            </div>
            <div className="mt-3 text-[10px] text-white/50">Click outside to close</div>
          </div>
        </div>
      )}
    </div>
  )
}
