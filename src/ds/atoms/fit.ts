// The letters of the condensed bold face by their width in hundredths of their size.
const widths: [number, string][] = [
  [21, ' '],
  [23, "ijlI.,:;'’!|"],
  [31, 'frtJ1-()'],
  [43, 'aceksvxyzEFLTZ234567?/'],
  [48, 'bdghnopquABCPRSVX089$€ßäöü'],
  [53, 'DGHKNOQUY+ÄÖÜ'],
  [68, 'mwMW%&@'],
]
const width = (letter: string) =>
  widths.find(([, letters]) => letters.includes(letter))?.[0] ?? (letter > '⺀' ? 100 : 50)

// How many times its own size a text is wide, so that large type can shrink to fit words nobody has written yet, as in a draft.
export const fit = (text: null | string | undefined) =>
  Math.max(
    1,
    ...(text ?? '')
      .split('\n')
      .map((line) => [...line].reduce((sum, one) => sum + width(one) - 5.5, 0) / 100),
  )
