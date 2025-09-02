export type AlphabetId = 'greek' | 'cyrillic' | 'arabic' | 'georgian'

export type LetterId = string

export interface LetterDef {
  id: LetterId
  glyph: string
  latin: string
  row: number
  nickname?: string
}

export interface AlphabetDef {
  id: AlphabetId
  name: string
  rows: LetterDef[][]
}

export interface LetterProgress {
  xp: number
  lastPracticedAt?: number
}

export interface AlphabetProgress {
  letters: Record<LetterId, LetterProgress>
  unlockedLetterIds: LetterId[]
  badges: string[]
  reviewedLetterIds?: LetterId[]
  reviewCursor?: number
}

export interface AppState {
  selectedAlphabet?: AlphabetId
  progressByAlphabet: Partial<Record<AlphabetId, AlphabetProgress>>
  lastDecayAt?: number
}
