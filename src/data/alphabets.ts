import type { AlphabetDef, AlphabetId } from '../types'

// Minimal subsets for MVP; extend as needed
export const GREEK: AlphabetDef = {
  id: 'greek',
  name: 'Greek',
  rows: [
    [
      { id: 'α', glyph: 'α', latin: 'a', row: 0 },
      { id: 'β', glyph: 'β', latin: 'b', row: 0 },
      { id: 'γ', glyph: 'γ', latin: 'g', row: 0 },
      { id: 'δ', glyph: 'δ', latin: 'd', row: 0 },
      { id: 'ε', glyph: 'ε', latin: 'e', row: 0 },
    ],
    [
      { id: 'ζ', glyph: 'ζ', latin: 'z', row: 1 },
      { id: 'η', glyph: 'η', latin: 'ē', row: 1 },
      { id: 'θ', glyph: 'θ', latin: 'th', row: 1 },
      { id: 'ι', glyph: 'ι', latin: 'i', row: 1 },
      { id: 'κ', glyph: 'κ', latin: 'k', row: 1 },
    ],
    [
      { id: 'λ', glyph: 'λ', latin: 'l', row: 2 },
      { id: 'μ', glyph: 'μ', latin: 'm', row: 2 },
      { id: 'ν', glyph: 'ν', latin: 'n', row: 2 },
      { id: 'ξ', glyph: 'ξ', latin: 'x', row: 2 },
      { id: 'ο', glyph: 'ο', latin: 'o', row: 2 },
    ],
    [
      { id: 'π', glyph: 'π', latin: 'p', row: 3 },
      { id: 'ρ', glyph: 'ρ', latin: 'r', row: 3 },
      { id: 'σ', glyph: 'σ', latin: 's', row: 3 },
      { id: 'τ', glyph: 'τ', latin: 't', row: 3 },
      { id: 'υ', glyph: 'υ', latin: 'u', row: 3 },
    ],
    [
      { id: 'φ', glyph: 'φ', latin: 'ph', row: 4 },
      { id: 'χ', glyph: 'χ', latin: 'ch', row: 4 },
      { id: 'ψ', glyph: 'ψ', latin: 'ps', row: 4 },
      { id: 'ω', glyph: 'ω', latin: 'ō', row: 4 },
    ],
  ],
}

export const CYRILLIC: AlphabetDef = {
  id: 'cyrillic',
  name: 'Cyrillic',
  rows: [
    [
      { id: 'а', glyph: 'а', latin: 'a', row: 0 },
      { id: 'б', glyph: 'б', latin: 'b', row: 0 },
      { id: 'в', glyph: 'в', latin: 'v', row: 0 },
      { id: 'г', glyph: 'г', latin: 'g', row: 0 },
      { id: 'д', glyph: 'д', latin: 'd', row: 0 },
    ],
    [
      { id: 'е', glyph: 'е', latin: 'e', row: 1 },
      { id: 'ж', glyph: 'ж', latin: 'zh', row: 1 },
      { id: 'з', glyph: 'з', latin: 'z', row: 1 },
      { id: 'и', glyph: 'и', latin: 'i', row: 1 },
      { id: 'й', glyph: 'й', latin: 'y', row: 1 },
    ],
    [
      { id: 'к', glyph: 'к', latin: 'k', row: 2 },
      { id: 'л', glyph: 'л', latin: 'l', row: 2 },
      { id: 'м', glyph: 'м', latin: 'm', row: 2 },
      { id: 'н', glyph: 'н', latin: 'n', row: 2 },
      { id: 'о', glyph: 'о', latin: 'o', row: 2 },
    ],
    [
      { id: 'п', glyph: 'п', latin: 'p', row: 3 },
      { id: 'р', glyph: 'р', latin: 'r', row: 3 },
      { id: 'с', glyph: 'с', latin: 's', row: 3 },
      { id: 'т', glyph: 'т', latin: 't', row: 3 },
      { id: 'у', glyph: 'у', latin: 'u', row: 3 },
    ],
    [
      { id: 'ф', glyph: 'ф', latin: 'f', row: 4 },
      { id: 'х', glyph: 'х', latin: 'kh', row: 4 },
      { id: 'ц', glyph: 'ц', latin: 'ts', row: 4 },
      { id: 'ч', glyph: 'ч', latin: 'ch', row: 4 },
      { id: 'ш', glyph: 'ш', latin: 'sh', row: 4 },
    ],
    [
      { id: 'щ', glyph: 'щ', latin: 'shch', row: 5 },
      { id: 'ъ', glyph: 'ъ', latin: 'hard', row: 5 },
      { id: 'ы', glyph: 'ы', latin: 'y', row: 5 },
      { id: 'ь', glyph: 'ь', latin: 'soft', row: 5 },
      { id: 'э', glyph: 'э', latin: 'e', row: 5 },
    ],
    [
      { id: 'ю', glyph: 'ю', latin: 'yu', row: 6 },
      { id: 'я', glyph: 'я', latin: 'ya', row: 6 },
      { id: 'ё', glyph: 'ё', latin: 'yo', row: 6 },
    ],
  ],
}

export const ARABIC: AlphabetDef = {
  id: 'arabic',
  name: 'Arabic',
  rows: [
    [
      { id: 'ا', glyph: 'ا', latin: 'a', row: 0 },
      { id: 'ب', glyph: 'ب', latin: 'b', row: 0 },
      { id: 'ت', glyph: 'ت', latin: 't', row: 0 },
      { id: 'ث', glyph: 'ث', latin: 'th', row: 0 },
      { id: 'ج', glyph: 'ج', latin: 'j', row: 0 },
    ],
    [
      { id: 'ح', glyph: 'ح', latin: 'ḥ', row: 1 },
      { id: 'خ', glyph: 'خ', latin: 'kh', row: 1 },
      { id: 'د', glyph: 'د', latin: 'd', row: 1 },
      { id: 'ذ', glyph: 'ذ', latin: 'dh', row: 1 },
      { id: 'ر', glyph: 'ر', latin: 'r', row: 1 },
    ],
    [
      { id: 'ز', glyph: 'ز', latin: 'z', row: 2 },
      { id: 'س', glyph: 'س', latin: 's', row: 2 },
      { id: 'ش', glyph: 'ش', latin: 'sh', row: 2 },
      { id: 'ص', glyph: 'ص', latin: 'ṣ', row: 2 },
      { id: 'ض', glyph: 'ض', latin: 'ḍ', row: 2 },
    ],
    [
      { id: 'ط', glyph: 'ط', latin: 'ṭ', row: 3 },
      { id: 'ظ', glyph: 'ظ', latin: 'ẓ', row: 3 },
      { id: 'ع', glyph: 'ع', latin: 'ʿ', row: 3 },
      { id: 'غ', glyph: 'غ', latin: 'gh', row: 3 },
      { id: 'ف', glyph: 'ف', latin: 'f', row: 3 },
    ],
    [
      { id: 'ق', glyph: 'ق', latin: 'q', row: 4 },
      { id: 'ك', glyph: 'ك', latin: 'k', row: 4 },
      { id: 'ل', glyph: 'ل', latin: 'l', row: 4 },
      { id: 'م', glyph: 'م', latin: 'm', row: 4 },
      { id: 'ن', glyph: 'ن', latin: 'n', row: 4 },
    ],
    [
      { id: 'ه', glyph: 'ه', latin: 'h', row: 5 },
      { id: 'و', glyph: 'و', latin: 'w', row: 5 },
      { id: 'ي', glyph: 'ي', latin: 'y', row: 5 },
    ],
  ],
}

export const GEORGIAN: AlphabetDef = {
  id: 'georgian',
  name: 'Georgian',
  rows: [
    [
      { id: 'ა', glyph: 'ა', latin: 'a', row: 0 },
      { id: 'ბ', glyph: 'ბ', latin: 'b', row: 0 },
      { id: 'გ', glyph: 'გ', latin: 'g', row: 0 },
      { id: 'დ', glyph: 'დ', latin: 'd', row: 0 },
      { id: 'ე', glyph: 'ე', latin: 'e', row: 0 },
      { id: 'ვ', glyph: 'ვ', latin: 'v', row: 0 },
      { id: 'ზ', glyph: 'ზ', latin: 'z', row: 0 },
    ],
    [
      { id: 'თ', glyph: 'თ', latin: 'tʰ', row: 1 },
      { id: 'ი', glyph: 'ი', latin: 'i', row: 1 },
      { id: 'კ', glyph: 'კ', latin: "k'", row: 1 },
      { id: 'ლ', glyph: 'ლ', latin: 'l', row: 1 },
      { id: 'მ', glyph: 'მ', latin: 'm', row: 1 },
      { id: 'ნ', glyph: 'ნ', latin: 'n', row: 1 },
      { id: 'ო', glyph: 'ო', latin: 'o', row: 1 },
    ],
    [
      { id: 'პ', glyph: 'პ', latin: "p'", row: 2 },
      { id: 'ჟ', glyph: 'ჟ', latin: 'zh', row: 2 },
      { id: 'რ', glyph: 'რ', latin: 'r', row: 2 },
      { id: 'ს', glyph: 'ს', latin: 's', row: 2 },
      { id: 'ტ', glyph: 'ტ', latin: "t'", row: 2 },
      { id: 'უ', glyph: 'უ', latin: 'u', row: 2 },
    ],
    [
      { id: 'ფ', glyph: 'ფ', latin: 'pʰ', row: 3 },
      { id: 'ქ', glyph: 'ქ', latin: 'kʰ', row: 3 },
      { id: 'ღ', glyph: 'ღ', latin: 'gh', row: 3 },
      { id: 'ყ', glyph: 'ყ', latin: "q'", row: 3 },
      { id: 'შ', glyph: 'შ', latin: 'sh', row: 3 },
      { id: 'ჩ', glyph: 'ჩ', latin: 'ch', row: 3 },
    ],
    [
      { id: 'ც', glyph: 'ც', latin: 'tsʰ', row: 4 },
      { id: 'ძ', glyph: 'ძ', latin: 'dz', row: 4 },
      { id: 'წ', glyph: 'წ', latin: "ts'", row: 4 },
      { id: 'ჭ', glyph: 'ჭ', latin: "ch'", row: 4 },
      { id: 'ხ', glyph: 'ხ', latin: 'kh', row: 4 },
      { id: 'ჰ', glyph: 'ჰ', latin: 'h', row: 4 },
      { id: 'ჯ', glyph: 'ჯ', latin: 'j', row: 4 },
    ],
  ],
}

export const ALPHABETS: Record<AlphabetId, AlphabetDef> = {
  greek: GREEK,
  cyrillic: CYRILLIC,
  arabic: ARABIC,
  georgian: GEORGIAN,
}
