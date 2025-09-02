import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ALPHABETS } from '../data/alphabets'
import type { AlphabetId } from '../types'
import { initializeIfNeeded, setSelectedAlphabet } from '../state/storage'
import { useNavigate as useRouterNav } from 'react-router-dom'
import { getOnboardingStep, isOnboardingDone, setOnboardingStep } from '../state/onboarding'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'

export default function SelectAlphabet() {
  const nav = useNavigate()
  const routerNav = useRouterNav()
  const [tourActive, setTourActive] = useState<boolean>(!isOnboardingDone())
  const [tourStep, setTourStep] = useState<number>(getOnboardingStep())
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try { return (localStorage.getItem('alphabet_theme') as 'dark' | 'light') || 'dark' } catch { return 'dark' }
  })

  useEffect(() => {
    const handler = () => {
      setTourActive(!isOnboardingDone())
      setTourStep(getOnboardingStep())
    }
    window.addEventListener('onboarding:changed', handler)
    return () => window.removeEventListener('onboarding:changed', handler)
  }, [])


  useEffect(() => {
    const onTheme = (e: Event) => {
      try {
        const t = (e as CustomEvent<'dark' | 'light'>).detail
        if (t === 'dark' || t === 'light') setTheme(t)
      } catch {}
    }
    window.addEventListener('theme:changed', onTheme as EventListener)
    return () => window.removeEventListener('theme:changed', onTheme as EventListener)
  }, [])
  const onSelect = (id: AlphabetId) => {
    setSelectedAlphabet(id)
    initializeIfNeeded(id)
    try { setOnboardingStep(1) } catch {}
    // Desktop: default to practice; Mobile: default to review (review-first principle)
    const isDesktop = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(min-width: 1024px)').matches
    const target = isDesktop ? 'practice' : 'review'
    nav(target === 'practice' ? '/practice' : '/review')
  }
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Choose an alphabet</h1>
          <p className="text-sm text-white/60">Start with any set. You can switch later.</p>
        </div>
      </div>
      <div className="hidden lg:block">
        <Swiper
          spaceBetween={16}
          slidesPerView={3}
          breakpoints={{ 0: { slidesPerView: 1 }, 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
          className=""
          data-tour="home-cards"
        >
          {(Object.values(ALPHABETS)
            .filter(() => true)
          ).map((a) => {
            const pool = a.rows.flat()
            const samples = [...pool].sort(() => Math.random() - 0.5).slice(0, 3)
            return (
            <SwiperSlide key={a.id}>
              <div
                role="button"
                tabIndex={0}
                className="group relative rounded-xl border border-neutral-800/80 bg-neutral-900/80 hover:bg-neutral-800/80 transition-colors px-3 py-2 text-left shadow-sm hover:shadow-md hover:shadow-black/30 focus:outline-none focus:ring-0 h-64 cursor-pointer"
                onClick={() => onSelect(a.id as AlphabetId)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(a.id as AlphabetId) } }}
              >
                <div className={"transition-opacity duration-200"}>
                <div className="flex items-center justify-between">
                  <div className="font-semibold tracking-wide">{a.name}</div>
                  <div className="hidden lg:flex items-center gap-2">
                    <span data-tour="card-letters" className="text-[10px] uppercase text-white/50 px-2 py-0.5 rounded-full border border-neutral-700">{a.rows.flat().length} letters</span>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="h-32 w-full rounded-lg border border-neutral-900/20 bg-neutral-900/60 shadow-inner">
                    <img src={`${import.meta.env.BASE_URL}images/${a.id}${theme === 'dark' ? '-dark' : ''}.svg`} alt={`${a.name} theme`} className="h-full w-full object-cover" />
                  </div>
                </div>
                <div className="mt-5 hidden lg:flex items-center justify-between">
                  <div className="flex gap-2 text-2xl">
                    {samples.map((l) => (
                      <span key={l.id} className="inline-block rounded-md bg-neutral-800/80 px-2 py-1 group-hover:bg-neutral-700/80 transition-transform group-hover:-translate-y-0.5">{l.glyph}</span>
                    ))}
                  </div>
                  <div className="shrink-0">
                    <button
                      type="button"
                      aria-label="Info"
                      onClick={(e) => { e.stopPropagation(); routerNav(`/deck?alpha=${a.id}`) }}
                      className="relative z-20 rounded-full border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700/80 w-8 h-8 grid place-items-center text-white/70 hover:text-white"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M12 8.5a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Z" fill="currentColor"/>
                        <path d="M11 11.5h2v6h-2z" fill="currentColor"/>
                      </svg>
                    </button>
                  </div>
                </div>
                </div>
                {!(tourActive && tourStep === 0) && (
                  <div className="hidden lg:block absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" onClick={(e) => e.stopPropagation()}>
                    <div className="absolute inset-0 bg-neutral-950/60 rounded-xl pointer-events-none" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                      <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="mx-auto rounded-full border border-neutral-700 bg-neutral-800/90 hover:bg-neutral-700/90 text-white/90 px-4 py-1.5 text-xs uppercase tracking-wide shadow"
                            onClick={(e) => { e.stopPropagation(); setSelectedAlphabet(a.id as AlphabetId); initializeIfNeeded(a.id as AlphabetId); nav('/review') }}
                          >
                            Learning
                          </button>
                          <button
                            type="button"
                            className="mx-auto rounded-full border border-neutral-700 bg-neutral-800/90 hover:bg-neutral-700/90 text-white/90 px-4 py-1.5 text-xs uppercase tracking-wide shadow"
                            onClick={(e) => { e.stopPropagation(); setSelectedAlphabet(a.id as AlphabetId); initializeIfNeeded(a.id as AlphabetId); nav('/practice') }}
                          >
                            Grinding
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </SwiperSlide>
            )
          })}
        </Swiper>
      </div>
      <div className="block lg:hidden -mx-4">
        <div className="flex flex-col gap-4" data-tour="home-cards">
          {(Object.values(ALPHABETS)
            .filter(() => true)
          ).map((a) => {
            const pool = a.rows.flat()
            const samples = [...pool].sort(() => Math.random() - 0.5).slice(0, 3)
            return (
              <div key={a.id}
                role="button"
                tabIndex={0}
                className="group relative w-full rounded-none border-y border-neutral-800/80 bg-neutral-900/80 hover:bg-neutral-800/80 transition-colors px-4 py-3 text-left shadow-sm hover:shadow-md hover:shadow-black/30 focus:outline-none focus:ring-0 h-auto min-h-[16rem] cursor-pointer"
                onClick={() => onSelect(a.id as AlphabetId)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(a.id as AlphabetId) } }}
              >
                <div className={"transition-opacity duration-200"}>
                  <div className="flex items-center justify-between">
                    <div className="font-semibold tracking-wide">{a.name}</div>
                    <div className="flex items-center gap-2">
                      <span data-tour="card-letters" className="text-[10px] uppercase text-white/50 px-2 py-0.5 rounded-full border border-neutral-700">{a.rows.flat().length} letters</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="h-32 w-full rounded-lg border border-neutral-900/20 bg-neutral-900/60 shadow-inner">
                      <img src={`${import.meta.env.BASE_URL}images/${a.id}${theme === 'dark' ? '-dark' : ''}.svg`} alt={`${a.name} theme`} className="h-full w-full object-cover" />
                    </div>
                  </div>
                  <div className="mt-5 hidden lg:flex items-center justify-between">
                    <div className="flex gap-2 text-2xl">
                      {samples.map((l) => (
                        <span key={l.id} className="inline-block rounded-md bg-neutral-800/80 px-2 py-1 group-hover:bg-neutral-700/80 transition-transform group-hover:-translate-y-0.5">{l.glyph}</span>
                      ))}
                    </div>
                    <div className="shrink-0">
                      <button
                        type="button"
                        aria-label="Info"
                        onClick={(e) => { e.stopPropagation(); routerNav(`/deck?alpha=${a.id}`) }}
                        className="relative z-20 rounded-full border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700/80 w-8 h-8 grid place-items-center text-white/70 hover:text-white"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M12 8.5a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Z" fill="currentColor"/>
                          <path d="M11 11.5h2v6h-2z" fill="currentColor"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                  {/* Mobile actions: Review, Learn (gated), Info */}
                  <div className="mt-4 grid grid-cols-3 gap-2 lg:hidden w-full">
                    <button
                      type="button"
                      className="rounded-full border border-neutral-700 bg-neutral-800/90 hover:bg-neutral-700/90 text-white/90 px-3 py-1.5 text-xs uppercase tracking-wide shadow w-full"
                      onClick={(e) => { e.stopPropagation(); setSelectedAlphabet(a.id as AlphabetId); initializeIfNeeded(a.id as AlphabetId); nav('/review') }}
                    >
                      Learning
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-neutral-700 bg-neutral-800/90 hover:bg-neutral-700/90 text-white/90 px-3 py-1.5 text-xs uppercase tracking-wide shadow w-full"
                      onClick={(e) => { e.stopPropagation(); setSelectedAlphabet(a.id as AlphabetId); initializeIfNeeded(a.id as AlphabetId); nav('/practice') }}
                    >
                      Grinding
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-neutral-700 bg-neutral-800/90 hover:bg-neutral-700/90 text-white/90 px-3 py-1.5 text-xs uppercase tracking-wide shadow w-full"
                      onClick={(e) => { e.stopPropagation(); routerNav(`/deck?alpha=${a.id}`) }}
                    >
                      Info
                    </button>
                  </div>
                </div>
                {/* Overlay remains hidden on mobile via lg:block */}
                {!(tourActive && tourStep === 0) && (
                  <div className="hidden lg:block absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" onClick={(e) => e.stopPropagation()}>
                    <div className="absolute inset-0 bg-neutral-950/60 rounded-xl pointer-events-none" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                      <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="mx-auto rounded-full border border-neutral-700 bg-neutral-800/90 hover:bg-neutral-700/90 text-white/90 px-4 py-1.5 text-xs uppercase tracking-wide shadow"
                            onClick={(e) => { e.stopPropagation(); setSelectedAlphabet(a.id as AlphabetId); initializeIfNeeded(a.id as AlphabetId); nav('/review') }}
                          >
                            Learning
                          </button>
                          <button
                            type="button"
                            className="mx-auto rounded-full border border-neutral-700 bg-neutral-800/90 hover:bg-neutral-700/90 text-white/90 px-4 py-1.5 text-xs uppercase tracking-wide shadow"
                            onClick={(e) => { e.stopPropagation(); setSelectedAlphabet(a.id as AlphabetId); initializeIfNeeded(a.id as AlphabetId); nav('/practice') }}
                          >
                            Grinding
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
