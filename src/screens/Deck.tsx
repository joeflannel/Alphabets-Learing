import { ALPHABETS } from '../data/alphabets'
import { getAlphabetProgress, getSelectedAlphabet } from '../state/storage'
import { LEVEL_THRESHOLDS, xpToLevel } from '../state/levels'
import { useLocation, useNavigate } from 'react-router-dom'
import type { AlphabetId, LetterDef } from '../types'

export default function Deck() {
  const location = useLocation()
  const nav = useNavigate()
  const params = new URLSearchParams(location.search)
  const queryAlpha = params.get('alpha') as AlphabetId | null
  const id: AlphabetId | undefined = (queryAlpha ?? getSelectedAlphabet()) as AlphabetId | undefined
  const alphabet = id ? ALPHABETS[id] : undefined
  if (!id || !alphabet) return <div className="text-white/70">Select an alphabet first.</div>
  const progress = getAlphabetProgress(id)
  const letters: LetterDef[] = alphabet.rows.flat() as LetterDef[]

  return (
    <div className="space-y-4">
      <button className="text-xs text-white/60 hover:text-white/90 underline" onClick={() => nav(-1)}>&larr; Back</button>
      <div className="sticky top-12 z-10 backdrop-blur supports-[backdrop-filter]:bg-neutral-950/60 border-b border-neutral-800/60">
        <div className="py-2 flex items-end justify-between">
          <div>
            <h1 className="text-xl font-semibold">Deck</h1>
            <p className="text-white/60 text-sm">All letters with levels and XP</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-xs text-white/60 hover:text-white/90 underline" onClick={() => nav(-1)}>Home</button>
            <div className="text-xs text-white/60">{letters.length} letters</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-800/80 bg-neutral-900/70 divide-y divide-neutral-800/60 overflow-hidden">
        {letters.map((l: LetterDef) => {
          const xp = progress.letters[l.id]?.xp ?? 0
          const level = xpToLevel(xp)
          const pct = Math.min(100, Math.round((xp / LEVEL_THRESHOLDS.level3) * 100))
          return (
            <div key={l.id} className="grid grid-cols-[56px_1fr] items-center gap-4 px-4 py-3">
              <div className={`text-3xl text-center ${level >= 1 ? 'text-emerald-400' : ''}`}>{l.glyph}</div>
              <div>
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span>{l.latin}</span>
                  <span>Lvl {level} · {xp}/{LEVEL_THRESHOLDS.level3} XP</span>
                </div>
                <div className="mt-1 h-2 rounded bg-neutral-800 overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}


