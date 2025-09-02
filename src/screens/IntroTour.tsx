import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getSelectedAlphabet, initializeIfNeeded, setSelectedAlphabet } from '../state/storage'
import { setOnboardingDone, getOnboardingStep, setOnboardingStep } from '../state/onboarding'
import { isOnboardingDone } from '../state/onboarding'

type Step = 0 | 1 | 2

const stepText: Record<Step, { title: string; body: string; cta: string }> = {
  0: {
    title: 'Welcome',
    body: 'Pick an alphabet to start learning. You can switch anytime.',
    cta: 'Choose alphabet',
  },
  1: {
    title: 'Review first',
    body: 'Start by reviewing: see letters and their sound.',
    cta: 'Start Review',
  },
  2: {
    title: 'Learn after Review',
    body: 'Grind mode: answer as many as you can in 30s or 1m. +5 XP correct, −2 mistakes.',
    cta: 'Go grinding',
  },
  
  
}

export default function IntroTour() {
  const [active, setActive] = useState<boolean>(false)
  const [step, setStep] = useState<Step>(0)
  const loc = useLocation()
  const nav = useNavigate()

  useEffect(() => {
    const s = getOnboardingStep() as Step
    setStep(s)
    setActive(!isOnboardingDone())
  }, [loc.pathname])

  // react immediately to onboarding changes (e.g., pressing Guide)
  useEffect(() => {
    const handler = () => {
      const s = getOnboardingStep() as Step
      setStep(s)
      setActive(!isOnboardingDone())
    }
    window.addEventListener('onboarding:changed', handler)
    return () => window.removeEventListener('onboarding:changed', handler)
  }, [])

  // route-driven simulation: navigate as user moves through steps
  useEffect(() => {
    if (!active) return
    if (step === 0 && loc.pathname !== '/') nav('/')
    if (step === 1 && loc.pathname !== '/review') nav('/review')
    if (step === 2 && loc.pathname !== '/practice') nav('/practice')
  }, [active, step, loc.pathname, nav])

  const ensureAlphabet = () => {
    const id = getSelectedAlphabet()
    if (!id) {
      setSelectedAlphabet('greek')
      initializeIfNeeded('greek')
    }
  }

  const prev = () => {
    if (step > 0) {
      const ps = (step - 1) as Step
      setOnboardingStep(ps)
      setStep(ps)
    }
  }

  const next = () => {
    if (step === 0) ensureAlphabet()
    if (step < 2) {
      const ns = (step + 1) as Step
      setOnboardingStep(ns)
      setStep(ns)
    } else {
      try { nav('/') } catch {}
      setOnboardingDone()
      setActive(false)
    }
  }

  const copy = stepText[step]

  // No spotlight highlight per request

  if (!active) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      {/* Highlight overlay removed per request */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-6 w-[min(92%,620px)] pointer-events-auto">
        <div className="rounded-xl border border-neutral-800/70 bg-neutral-900/90 px-4 py-3">
          <div className="flex lg:flex-row flex-col items-start lg:items-center justify-between gap-4">
            <div className="lg:mb-0 mb-2">
              <div className="text-sm font-semibold">{copy.title}</div>
              <div className="text-xs text-white/70">{copy.body}</div>
            </div>
            {/* Buttons: on mobile show as 3 equal buttons at the bottom; on desktop inline */}
            <div className="w-full lg:w-auto">
              <div className="grid grid-cols-3 gap-2 lg:grid-cols-[auto_auto_auto] lg:auto-cols-max lg:inline-grid">
                <button
                  className="rounded-md border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700/80 px-2 py-1 text-xs"
                  onClick={() => { setOnboardingDone(); setActive(false) }}
                >Skip</button>
                <button
                  className="rounded-md border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700/80 px-2 py-1 text-xs disabled:opacity-50"
                  onClick={prev}
                  disabled={step === 0}
                >Back</button>
                <button
                  className="rounded-md border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700/80 px-2 py-1 text-xs"
                  onClick={next}
                >{step < 2 ? 'Next' : 'Finish'}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


