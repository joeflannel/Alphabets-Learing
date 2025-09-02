import { ALPHABETS } from '../data/alphabets'
import type { AlphabetId, AlphabetProgress, AppState, LetterId } from '../types'
import { LEVEL_THRESHOLDS } from './levels'

const STORAGE_KEY = 'alphabet_clicker_state_v1'

function now(): number { return Date.now() }
function startOfToday(): number {
  const d = new Date()
  d.setHours(0,0,0,0)
  return d.getTime()
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { progressByAlphabet: {} }
    return JSON.parse(raw) as AppState
  } catch {
    return { progressByAlphabet: {} }
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function ensureAlphabetProgress(state: AppState, alphabetId: AlphabetId): AlphabetProgress {
  if (!state.progressByAlphabet[alphabetId]) {
    state.progressByAlphabet[alphabetId] = {
      letters: {},
      unlockedLetterIds: [],
      badges: [],
      reviewedLetterIds: [],
    }
  }
  return state.progressByAlphabet[alphabetId] as AlphabetProgress
}

export function initializeIfNeeded(alphabetId: AlphabetId) {
  const state = loadState()
  state.selectedAlphabet ??= alphabetId
  const alphabet = ALPHABETS[alphabetId]
  const progress = ensureAlphabetProgress(state, alphabetId)
  if (progress.unlockedLetterIds.length === 0) {
    const starter = alphabet.rows.flat().slice(0, 5)
    progress.unlockedLetterIds = starter.map((l) => l.id)
  }
  progress.reviewedLetterIds ??= []
  progress.reviewCursor ??= 0
  saveState(state)
}

export function setSelectedAlphabet(alphabetId: AlphabetId) {
  const state = loadState()
  state.selectedAlphabet = alphabetId
  saveState(state)
  try {
    window.dispatchEvent(new CustomEvent('alphabet:selected', { detail: alphabetId }))
  } catch {}
}

export function getSelectedAlphabet(): AlphabetId | undefined {
  return loadState().selectedAlphabet
}

export function getAlphabetProgress(alphabetId: AlphabetId): AlphabetProgress {
  const state = loadState()
  return ensureAlphabetProgress(state, alphabetId)
}

export function addXp(alphabetId: AlphabetId, letterId: LetterId, amount: number) {
  const state = loadState()
  const progress = ensureAlphabetProgress(state, alphabetId)
  const lp = (progress.letters[letterId] ||= { xp: 0 })
  lp.xp = Math.max(0, Math.min(LEVEL_THRESHOLDS.level3, lp.xp + amount))
  lp.lastPracticedAt = now()
  saveState(state)
}

// removed pending review features

export function unlockNextBatchIfReady(alphabetId: AlphabetId) {
  const state = loadState()
  const alphabet = ALPHABETS[alphabetId]
  const progress = ensureAlphabetProgress(state, alphabetId)
  const all = alphabet.rows.flat()
  const nextIndex = progress.unlockedLetterIds.length
  const next = all.slice(nextIndex, nextIndex + 5)
  if (next.length === 0) return
  const currentBatch = all.slice(Math.max(0, nextIndex - 5), nextIndex)
  const majority = Math.floor(currentBatch.length / 2) + 1
  const have = currentBatch.filter((l) => (progress.letters[l.id]?.xp ?? 0) >= LEVEL_THRESHOLDS.level1).length
  if (currentBatch.length === 0 || have >= majority) {
    progress.unlockedLetterIds.push(...next.map((l) => l.id))
    saveState(state)
  }
}

export function markReviewed(alphabetId: AlphabetId, letterId: LetterId) {
  const state = loadState()
  const progress = ensureAlphabetProgress(state, alphabetId)
  progress.reviewedLetterIds ??= []
  if (!progress.reviewedLetterIds.includes(letterId)) {
    progress.reviewedLetterIds.push(letterId)
    saveState(state)
  }
}

export function getReviewCursor(alphabetId: AlphabetId): number {
  const state = loadState()
  const progress = ensureAlphabetProgress(state, alphabetId)
  return progress.reviewCursor ?? 0
}

export function advanceReviewCursor(alphabetId: AlphabetId, by: number, alphabetLength: number) {
  const state = loadState()
  const progress = ensureAlphabetProgress(state, alphabetId)
  const next = ((progress.reviewCursor ?? 0) + by) % Math.max(1, alphabetLength)
  progress.reviewCursor = next
  saveState(state)
}

export function fractionReviewed(alphabetId: AlphabetId): number {
  const state = loadState()
  const progress = ensureAlphabetProgress(state, alphabetId)
  const alphabet = ALPHABETS[alphabetId]
  const total = alphabet.rows.flat().length
  const reviewed = progress.reviewedLetterIds?.length ?? 0
  if (total === 0) return 0
  return reviewed / total
}

export function unmarkLastReviewed(alphabetId: AlphabetId): void {
  const state = loadState()
  const progress = ensureAlphabetProgress(state, alphabetId)
  const arr = progress.reviewedLetterIds || []
  if (arr.length > 0) {
    arr.pop()
    progress.reviewedLetterIds = arr
    saveState(state)
  }
}

export function applyDailyDecay() {
  const state = loadState()
  const last = state.lastDecayAt ?? startOfToday()
  const today = startOfToday()
  if (today <= last) return
  const days = Math.max(0, Math.round((today - last) / (24*60*60*1000)))
  if (days === 0) return
  const decayPerDay = 2
  const decay = days * decayPerDay
  for (const progress of Object.values(state.progressByAlphabet)) {
    if (!progress) continue
    for (const lp of Object.values(progress.letters)) {
      lp.xp = Math.max(0, lp.xp - decay)
    }
  }
  state.lastDecayAt = today
  saveState(state)
}

export function awardBadge(alphabetId: AlphabetId, badge: string) {
  const state = loadState()
  const progress = ensureAlphabetProgress(state, alphabetId)
  if (!progress.badges.includes(badge)) {
    progress.badges.push(badge)
    saveState(state)
  }
}

export function resetAllProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {}
}