import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import SelectAlphabet from './screens/SelectAlphabet'
import Practice from './screens/Practice'
import Review from './screens/Review'
import Speed from './screens/Speed'
import Deck from './screens/Deck'
import IntroTour from './screens/IntroTour'
import { resetOnboarding, isOnboardingDone } from './state/onboarding'
import { useEffect, useState, useRef } from 'react'
import { resetAllProgress } from './state/storage'

function Layout() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try { return (localStorage.getItem('alphabet_theme') as 'dark' | 'light') || 'dark' } catch { return 'dark' }
  })
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false)
  const settingsRef = useRef<HTMLDivElement | null>(null)
  const [tourActive, setTourActive] = useState<boolean>(() => !isOnboardingDone())
  const [canInstall, setCanInstall] = useState<boolean>(false)
  const deferredPromptRef = useRef<any>(null)

  useEffect(() => {
    try { localStorage.setItem('alphabet_theme', theme) } catch {}
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.remove('dark')
    } else {
      root.classList.add('dark')
    }
    try { window.dispatchEvent(new CustomEvent('theme:changed', { detail: theme })) } catch {}
  }, [theme])

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!settingsRef.current) return
      if (!settingsRef.current.contains(e.target as Node)) setSettingsOpen(false)
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [])

  // PWA install prompt capture
  type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> }
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      const bip = e as BeforeInstallPromptEvent
      deferredPromptRef.current = bip
      setCanInstall(true)
    }
    window.addEventListener('beforeinstallprompt', handler as EventListener)
    const onAppInstalled = () => setCanInstall(false)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handler as EventListener)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  useEffect(() => {
    const update = () => setTourActive(!isOnboardingDone())
    update()
    window.addEventListener('onboarding:changed', update)
    return () => window.removeEventListener('onboarding:changed', update)
  }, [])

  return (
    <div className={theme === 'light'
      ? 'light-theme relative min-h-screen bg-white text-neutral-900'
      : 'relative min-h-screen bg-[radial-gradient(1200px_800px_at_50%_-200px,#0a0a0b,#0b0f12_45%,#0a0a0b_80%)] text-neutral-100'}>
      {theme === 'dark' && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-20 bg-emerald-700" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-3xl opacity-15 bg-fuchsia-700" />
        </div>
      )}
      <header className="sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-neutral-950/60 border-b border-neutral-800/60">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
          <Link
            to="/"
            onClick={(e) => { if (tourActive) e.preventDefault() }}
            aria-disabled={tourActive || undefined}
            tabIndex={tourActive ? -1 : undefined}
            className={`font-semibold tracking-wide ${theme === 'light' ? 'text-neutral-900' : 'text-white'} hover:opacity-90 ${tourActive ? 'pointer-events-none opacity-50 cursor-default' : ''}`}
          >Alphabet Mind</Link>
          <nav className="flex gap-2 text-sm">
            {/* Review removed from top nav per request */}
            <button data-tour="nav-guide" onClick={() => resetOnboarding()} className="inline-flex items-center h-9 px-3 rounded-md border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 transition-colors">Guide</button>
            {canInstall && (
              <button
                onClick={async () => {
                  try {
                    const evt: any = deferredPromptRef.current
                    if (!evt) return
                    evt.prompt()
                    await evt.userChoice
                  } finally {
                    setCanInstall(false)
                    deferredPromptRef.current = null
                  }
                }}
                className="inline-flex items-center h-9 px-3 rounded-md border border-emerald-700/60 bg-emerald-900/40 hover:bg-emerald-800/50 text-emerald-200 transition-colors"
              >Install</button>
            )}
            <div className="relative" ref={settingsRef}>
              <button
                aria-label="Settings"
                aria-expanded={settingsOpen}
                onClick={(e) => { if (tourActive) return; e.stopPropagation(); setSettingsOpen((v) => !v) }}
                disabled={tourActive}
                aria-disabled={tourActive || undefined}
                className={`inline-flex items-center h-9 px-3 rounded-md border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 transition-colors ${tourActive ? 'opacity-50 pointer-events-none cursor-default' : ''}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={theme === 'light' ? 'text-neutral-800' : 'text-white/80'}>
                  <path d="M12 8.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 0 1 0-7Z" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="M21 13.2v-2.4l-2.1-.6a7.1 7.1 0 0 0-.8-1.9l1.2-1.9l-1.7-1.7l-1.9 1.2c-.6-.3-1.3-.6-1.9-.8L13.2 3h-2.4l-.6 2.1c-.7.2-1.3.5-1.9.8L6.4 4.7L4.7 6.4l1.2 1.9c-.3.6-.6 1.3-.8 1.9L3 10.8v2.4l2.1.6c.2.7.5 1.3.8 1.9l-1.2 1.9l1.7 1.7l1.9-1.2c.6.3 1.3.6 1.9.8l.6 2.1h2.4l.6-2.1c.7-.2 1.3-.5 1.9-.8l1.9 1.2l1.7-1.7l-1.2-1.9c.3-.6.6-1.3.8-1.9l2.1-.6Z" stroke="currentColor" strokeWidth="1.2"/>
                </svg>
              </button>
              <div className={`absolute right-0 mt-2 w-44 rounded-md border border-neutral-800 bg-neutral-900 shadow-lg p-1 ${settingsOpen ? 'block' : 'hidden'}`}>
                <button className="w-full text-left px-2 py-1.5 rounded hover:bg-neutral-800 text-white/90" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                  Theme: {theme === 'dark' ? 'Dark' : 'Light'}
                </button>
                <button className="w-full text-left px-2 py-1.5 rounded hover:bg-neutral-800 text-red-300" onClick={() => { if (confirm('Reset all progress?')) { resetAllProgress(); location.href = '/' } }}>
                  Reset progress
                </button>
              </div>
            </div>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <IntroTour />
        <Outlet />
      </main>
      <footer className="mx-auto max-w-3xl px-4 pb-8 text-center text-xs text-white/40">Grind daily for best retention.</footer>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<SelectAlphabet />} />
        <Route path="practice" element={<Practice />} />
        <Route path="review" element={<Review />} />
        <Route path="speed" element={<Speed />} />
        <Route path="deck" element={<Deck />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

