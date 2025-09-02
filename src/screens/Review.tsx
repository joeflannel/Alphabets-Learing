import { useEffect, useMemo, useRef, useState } from 'react'
import { ALPHABETS } from '../data/alphabets'
import { advanceReviewCursor, getAlphabetProgress, getReviewCursor, getSelectedAlphabet, initializeIfNeeded, markReviewed } from '../state/storage'
import type { AlphabetId, LetterDef } from '../types'
import { latinToIpa } from '../utils/phonetic'
import { useNavigate } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { EffectCards } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-cards'

const GEORGIAN_NICKNAMES: Record<string, string> = {
  'ა': 'Ani',
  'ბ': 'Bani',
  'გ': 'Gani',
  'დ': 'Doni',
  'ე': 'Eni',
  'ვ': 'Vini',
  'ზ': 'Zeni',
  'თ': 'Tani',
  'ი': 'Ini',
  'კ': "K’ani",
  'ლ': 'Lasi',
  'მ': 'Mani',
  'ნ': 'Nari',
  'ო': 'Oni',
  'პ': "P’ari",
  'ჟ': 'Zhani',
  'რ': 'Rae',
  'ს': 'Sani',
  'ტ': "T’ari",
  'უ': 'Uni',
  'ფ': 'Pari',
  'ქ': 'Kani',
  'ღ': 'Ghani',
  'ყ': "Q’ari",
  'შ': 'Shini',
  'ჩ': 'Chini',
  'ც': 'Tsani',
  'ძ': 'Dzili',
  'წ': "Ts’ili",
  'ჭ': "Ch’ari",
  'ხ': 'Khani',
  'ჯ': 'Jani',
  'ჰ': 'Hae',
}

// Greek letter names (Latin and Greek script). Used to display names instead of IPA
const GREEK_NAMES: Record<string, { latin: string; greek: string }> = {
  'α': { latin: 'alpha', greek: 'άλφα' },
  'β': { latin: 'beta', greek: 'βήτα' },
  'γ': { latin: 'gamma', greek: 'γάμμα' },
  'δ': { latin: 'delta', greek: 'δέλτα' },
  'ε': { latin: 'epsilon', greek: 'έψιλον' },
  'ζ': { latin: 'zeta', greek: 'ζήτα' },
  'η': { latin: 'eta', greek: 'ήτα' },
  'θ': { latin: 'theta', greek: 'θήτα' },
  'ι': { latin: 'iota', greek: 'ιώτα' },
  'κ': { latin: 'kappa', greek: 'κάππα' },
  'λ': { latin: 'lambda', greek: 'λάμδα' },
  'μ': { latin: 'mu', greek: 'μι' },
  'ν': { latin: 'nu', greek: 'νι' },
  'ξ': { latin: 'xi', greek: 'ξι' },
  'ο': { latin: 'omicron', greek: 'όμικρον' },
  'π': { latin: 'pi', greek: 'πι' },
  'ρ': { latin: 'rho', greek: 'ρω' },
  'σ': { latin: 'sigma', greek: 'σίγμα' },
  'τ': { latin: 'tau', greek: 'ταυ' },
  'υ': { latin: 'upsilon', greek: 'ύψιλον' },
  'φ': { latin: 'phi', greek: 'φι' },
  'χ': { latin: 'chi', greek: 'χι' },
  'ψ': { latin: 'psi', greek: 'ψι' },
  'ω': { latin: 'omega', greek: 'ωμέγα' },
}

function highlightSoundInName(name: string, sound: string) {
  if (!sound) return <>{name}</>
  const idx = name.toLowerCase().indexOf(sound.toLowerCase())
  if (idx === -1) return <>{name}</>
  const before = name.slice(0, idx)
  const match = name.slice(idx, idx + sound.length)
  const after = name.slice(idx + sound.length)
  return <>{before}<strong className="font-semibold">{match}</strong>{after}</>
}

function renderGreekNameByGlyph(glyph: string, sound: string) {
  const entry = GREEK_NAMES[glyph]
  if (!entry) return null
  return (
    <>
      {highlightSoundInName(entry.latin, sound)} <span className="text-white/50">({entry.greek})</span>
    </>
  )
}

function buildOptionsForLetter(letter: LetterDef, letters: LetterDef[]): string[] {
  const allLatins = Array.from(new Set(letters.map((l: LetterDef) => l.latin)))
  const correct = letter.latin
  const distractors = allLatins.filter((x) => x !== correct).sort(() => Math.random() - 0.5).slice(0, 3)
  return [...distractors, correct].sort(() => Math.random() - 0.5)
}

export default function Review() {
  const id = getSelectedAlphabet()
  const nav = useNavigate()
  useEffect(() => { if (id) initializeIfNeeded(id) }, [id])
  const alphabet = id ? ALPHABETS[id] : undefined
  const letters = useMemo(() => (alphabet ? (alphabet.rows.flat() as LetterDef[]) : []), [alphabet])
  const progress = id ? getAlphabetProgress(id) : undefined
  const reviewedSetRef = useRef<Set<string>>(new Set(progress?.reviewedLetterIds || []))
  useEffect(() => {
    reviewedSetRef.current = new Set(progress?.reviewedLetterIds || [])
  }, [progress?.reviewedLetterIds?.join(',')])

  // Session: pick a batch of 5 letters (A→Z only)
  const [batch, setBatch] = useState<LetterDef[]>([])
  const [stage, setStage] = useState<'preview' | 'quiz'>('preview')
  const [normalCursor, setNormalCursor] = useState<number>(() => (id ? getReviewCursor(id) : 0))
  const [previewIndex, setPreviewIndex] = useState<number>(0)
  const [quizQueue, setQuizQueue] = useState<LetterDef[]>([])
  const [quizOptions, setQuizOptions] = useState<string[]>([])
  const swiperRef = useRef<any>(null)

  const startQuiz = () => {
    const shuffled = [...batch].sort(() => Math.random() - 0.5)
    setQuizQueue(shuffled)
    setStage('quiz')
    if (shuffled[0]) setQuizOptions(buildOptionsForLetter(shuffled[0], batch))
  }

  useEffect(() => {
    if (!letters.length) return
    const result: LetterDef[] = []
    for (let i = 0; i < Math.min(5, letters.length); i++) {
      result.push(letters[(normalCursor + i) % letters.length])
    }
    if (id) {
      advanceReviewCursor(id, 5, letters.length)
      setNormalCursor(getReviewCursor(id))
    } else {
      setNormalCursor((c) => (c + 5) % Math.max(1, letters.length))
    }
    const selected = result
    setBatch(selected)
    setStage('preview')
    setPreviewIndex(0)
    setQuizQueue([])
    setQuizOptions([])
  }, [id, alphabet, letters.length])

  const cur = stage === 'preview'
    ? batch[previewIndex]
    : (quizQueue.length ? quizQueue[0] : batch[0])

  if (!id || !alphabet) return <div className="text-white/70">Select an alphabet first.</div>

  // proceedToQuiz removed: navigation handled by Swiper gestures and desktop keys

  useEffect(() => {
    const isDesktop = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(min-width: 1024px)').matches
    const onKeyDown = (e: KeyboardEvent) => {
      if (stage === 'preview' && isDesktop) {
        // Desktop navigation: A/ArrowLeft = back, D/ArrowRight = forward
        const atStart = previewIndex <= 0
        const atEnd = previewIndex >= Math.max(0, batch.length - 1)
        const goTo = (nextIndex: number) => {
          if (nextIndex < 0 || nextIndex >= batch.length) return
          const prev = previewIndex
          setPreviewIndex(nextIndex)
          if (id && nextIndex > prev && batch[prev]) {
            try { markReviewed(id, batch[prev].id) } catch {}
          }
          if (swiperRef.current) {
            try { swiperRef.current.slideTo(nextIndex) } catch {}
          }
        }
        if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
          if (!atStart) {
            e.preventDefault()
            goTo(previewIndex - 1)
          }
        }
        if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
          e.preventDefault()
          if (!atEnd) {
            goTo(previewIndex + 1)
          }
        }
      } else if (stage === 'quiz' && isDesktop) {
        let index = -1
        if (e.key === '1' || e.code === 'Numpad1') index = 0
        if (e.key === '2' || e.code === 'Numpad2') index = 1
        if (e.key === '3' || e.code === 'Numpad3') index = 2
        if (e.key === '4' || e.code === 'Numpad4') index = 3
        if (index > -1 && quizOptions[index]) {
          e.preventDefault()
          onAnswer(quizOptions[index])
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stage, previewIndex, quizOptions])

  const [feedback, setFeedback] = useState<string | null>(null)
  const onAnswer = (opt: string) => {
    if (!id || !cur || stage !== 'quiz') return
    const correct = opt === cur.latin
    setFeedback(correct ? null : `Correct: ${latinToIpa(cur.latin, id as AlphabetId)}`)

    setQuizQueue((prev) => {
      if (prev.length === 0) return prev
      const [head, ...rest] = prev
      // For randomness: shuffle remaining each step; requeue wrong answers at random position
      const shuffle = (arr: LetterDef[]) => [...arr].sort(() => Math.random() - 0.5)
      if (!correct) {
        const pool = shuffle([...rest, head])
        return pool
      }
      return shuffle(rest)
    })

    setTimeout(() => {
      setFeedback(null)
    }, 800)
  }

  // When quiz head changes, regenerate options
  useEffect(() => {
    if (stage !== 'quiz') return
    if (quizQueue.length === 0) return
    const head = quizQueue[0]
    setQuizOptions(buildOptionsForLetter(head, batch))
  }, [stage, quizQueue, batch])

  // If queue empties, loop A→Z batches; within each batch quiz order is reshuffled
  useEffect(() => {
    if (stage !== 'quiz' || quizQueue.length !== 0) return
    const result: LetterDef[] = []
    for (let i = 0; i < Math.min(5, letters.length); i++) {
      result.push(letters[(normalCursor + i) % letters.length])
    }
    if (id) {
      advanceReviewCursor(id, 5, letters.length)
      setNormalCursor(getReviewCursor(id))
    } else {
      setNormalCursor((c) => (c + 5) % Math.max(1, letters.length))
    }
    const selected = result
    setBatch(selected)
    setStage('preview')
    setPreviewIndex(0)
    setQuizOptions([])
  }, [stage, quizQueue.length, letters, normalCursor])

  return (
    <div className="space-y-5" data-tour="review-card">
      <div className="flex items-center justify-between">
        <button className="text-xs text-white/60 hover:text-white/90 underline" onClick={() => nav('/')}>← Home</button>
        <button
          type="button"
          onClick={() => nav('/practice')}
          className="rounded-full border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700/80 px-3 py-1.5 text-xs"
        >Go grinding</button>
      </div>

      <div className="rounded-2xl border border-neutral-800/80 bg-neutral-900/70 p-6 shadow-md shadow-black/20 space-y-5 text-center max-w-md mx-auto">
        {stage === 'preview' ? (
          <div className="space-y-2">
            <Swiper
              modules={[EffectCards]}
              effect="cards"
              grabCursor
              allowTouchMove
              resistanceRatio={0.85}
              initialSlide={previewIndex}
              onSwiper={(s) => { swiperRef.current = s }}
              onSlideChange={(s) => {
                const prev = previewIndex
                const next = s.activeIndex
                setPreviewIndex(next)
                if (id && next > prev && batch[prev]) {
                  try { markReviewed(id, batch[prev].id) } catch {}
                }
              }}
              className="w-full max-w-sm mx-auto"
            >
              {batch.map((l) => (
                <SwiperSlide key={l.id} className="!rounded-2xl !border !border-neutral-800 !bg-neutral-950/90 !backdrop-blur-[10px] !p-6 grid place-items-center">
                  <div className="space-y-3 text-center">
                    <div className="text-7xl font-bold leading-none">{l.glyph}</div>
                    <div className="mt-2 text-sm text-white/70">
                      {id === 'greek'
                        ? renderGreekNameByGlyph(l.glyph, l.latin)
                        : <>
                            Sound: {latinToIpa(l.latin, id as AlphabetId)}
                            {id === 'georgian' ? (
                              <span className="text-white/40 ml-2">{GEORGIAN_NICKNAMES[l.glyph] ? `· ${GEORGIAN_NICKNAMES[l.glyph]}` : ''}</span>
                            ) : null}
                          </>}
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
            <div className="space-y-2">
              <div>
                <button
                  type="button"
                  onClick={startQuiz}
                  disabled={previewIndex < Math.max(0, batch.length - 1)}
                  className={`rounded-full border px-4 py-2 text-sm ${previewIndex < Math.max(0, batch.length - 1) ? 'border-neutral-800 bg-neutral-900 text-white/50 cursor-not-allowed' : 'border-emerald-700/60 bg-emerald-900/40 text-emerald-200 hover:bg-emerald-800/50'}`}
                  title={previewIndex < Math.max(0, batch.length - 1) ? 'Review all cards first' : 'Start quiz'}
                >Start quiz</button>
              </div>
              <div className="mt-1 text-[10px] text-white/40 block lg:hidden">Swipe left/right</div>
            </div>
          </div>
        ) : (
          <>
            <div className="text-7xl font-bold leading-none">{cur?.glyph}</div>
            <div className={`mt-2 text-sm text-white/70 ${stage === 'quiz' ? 'invisible' : ''}`}>
              {id === 'greek' && cur
                ? renderGreekNameByGlyph(cur.glyph, cur.latin)
                : <>
                    Sound: {cur ? latinToIpa(cur.latin, id as AlphabetId) : ''}
                    {id === 'georgian' && cur ? (
                      <span className="text-white/40 ml-2">{GEORGIAN_NICKNAMES[cur.glyph] ? `· ${GEORGIAN_NICKNAMES[cur.glyph]}` : ''}</span>
                    ) : null}
                  </>}
            </div>
          </>
        )}
        {stage === 'quiz' && cur && (
          <div className="space-y-3">
            <div className="text-xs text-white/60 hidden lg:block">Pick the correct sound (press 1–4)</div>
            <div className="text-xs text-white/60 block lg:hidden">Pick the correct sound</div>
            <div className="grid grid-cols-2 gap-3">
              {quizOptions.map((opt, i) => (
                <button
                  key={`${opt}-${i}`}
                  onClick={() => onAnswer(opt)}
                  className="rounded-lg border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 py-3 text-center font-medium shadow-sm hover:shadow-md hover:shadow-black/20 transition-transform active:scale-[0.98] focus:outline-none"
                >
                  <span className="hidden lg:inline text-white/40 text-xs mr-2">{i + 1}.</span>
                  {id === 'greek' ? highlightSoundInName(opt, opt) : latinToIpa(opt, id as AlphabetId)}
                </button>
              ))}
            </div>
            {feedback && (
              <div className="text-amber-400 text-xs">
                {id === 'greek' && cur
                  ? <>
                      Correct: {renderGreekNameByGlyph(cur.glyph, cur.latin)}
                    </>
                  : <>
                      {feedback}
                      {id === 'georgian' && cur ? (
                        <span className="text-white/40 ml-2">{GEORGIAN_NICKNAMES[cur.glyph] ? `· ${GEORGIAN_NICKNAMES[cur.glyph]}` : ''}</span>
                      ) : null}
                    </>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
