import type { AlphabetDef, LetterDef, AlphabetProgress } from '../types'

export const LEVEL_THRESHOLDS = {
  level1: 20,
  level2: 50,
  level3: 100,
}

export function xpToLevel(xp: number): 0 | 1 | 2 | 3 {
  if (xp >= LEVEL_THRESHOLDS.level3) return 3
  if (xp >= LEVEL_THRESHOLDS.level2) return 2
  if (xp >= LEVEL_THRESHOLDS.level1) return 1
  return 0
}

export function isMastered(xp: number): boolean {
  return xpToLevel(xp) === 3
}

export function getAllLetters(alphabet: AlphabetDef): LetterDef[] {
  return alphabet.rows.flat()
}

export function starterBatch(alphabet: AlphabetDef, size = 5): LetterDef[] {
  return getAllLetters(alphabet).slice(0, size)
}

export function majorityReachedLevel1(progress: AlphabetProgress, lettersInBatch: LetterDef[]): boolean {
  const total = lettersInBatch.length
  const need = Math.floor(total / 2) + 1
  const have = lettersInBatch.filter((l) => (progress.letters[l.id]?.xp ?? 0) >= LEVEL_THRESHOLDS.level1).length
  return have >= need
}

export function countMastered(progress: AlphabetProgress): number {
  return Object.values(progress.letters).filter((p) => isMastered(p.xp)).length
}

export function totalLetters(alphabet: AlphabetDef): number {
  return getAllLetters(alphabet).length
}

export function oneThirdMastered(progress: AlphabetProgress, alphabet: AlphabetDef): boolean {
  const threshold = Math.ceil(totalLetters(alphabet) / 3)
  return countMastered(progress) >= threshold
}

export function allMastered(progress: AlphabetProgress, alphabet: AlphabetDef): boolean {
  return countMastered(progress) >= totalLetters(alphabet)
}

export function halfAtLeastLevel1(progress: AlphabetProgress, alphabet: AlphabetDef): boolean {
  const letters = getAllLetters(alphabet)
  const have = letters.filter((l) => (progress.letters[l.id]?.xp ?? 0) >= LEVEL_THRESHOLDS.level1).length
  return have >= Math.ceil(letters.length / 2)
}
