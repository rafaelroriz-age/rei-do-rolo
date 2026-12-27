// Fonte 5×7. Cada letra são 7 linhas de 5 bits, uma por caractere em base 32.
const G = {
  A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh',
  I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg',
  Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllrh', X: 'hha4ahh',
  Y: 'hha4444', Z: 'v1248gv', 0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he',
  6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c', '.': '00000cc', ',': '0000c48', '!': '4444404', '?': 'eh12404',
  ':': '0cc0cc0', '-': '000e000', '+': '044v440', '/': '01248g0', '(': '2488842', ')': '8422248', '%': 'op248j3',
  "'": 'c480000', '"': 'aaa0000', '>': '8421248', '<': '248g842', '=': '00v0v00', '_': '000000v', '#': 'aavavaa', '♥': '0avve40', $: '4fke5u4', '&': 'cik8lid', '•': '00ee000', '→': '04 2v240'.replace(' ', ''), ';': '0cc0c48', 'º': 'cic0u00', 'ª': 'e2ua0u0',
};
export const GLYPHS = Object.fromEntries(Object.entries(G).map(([k, v]) => [k, [...v].map(c => parseInt(c, 32))]));
// Acentos: linhas acima da letra (ou abaixo, na cedilha).
export const MARKS = {
  '\u0301': [[-3, 2], [-2, 4]], '\u0300': [[-3, 8], [-2, 4]], '\u0302': [[-3, 4], [-2, 10]],
  '\u0303': [[-3, 13], [-2, 18]], '\u0308': [[-2, 10]], '\u0327': [[7, 4], [8, 8]],
};
