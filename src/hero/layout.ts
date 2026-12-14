type Entry = string | [string, number, string]
const rows: Entry[][] = [
  [
    ['Esc', 1, 'Escape'],
    ...'1234567890',
    ['-', 1, 'Minus'],
    ['=', 1, 'Equal'],
    ['Backspace', 2, 'Backspace'],
  ],
  [
    ['Tab', 1.5, 'Tab'],
    ...'QWERTYUIOP',
    ['[', 1, 'BracketLeft'],
    [']', 1, 'BracketRight'],
    ['\\', 1.5, 'Backslash'],
  ],
  [
    ['Caps', 1.75, 'CapsLock'],
    ...'ASDFGHJKL',
    [';', 1, 'Semicolon'],
    ["'", 1, 'Quote'],
    ['Enter', 2.25, 'Enter'],
  ],
  [
    ['Shift', 2.25, 'ShiftLeft'],
    ...'ZXCVBNM',
    [',', 1, 'Comma'],
    ['.', 1, 'Period'],
    ['/', 1, 'Slash'],
    ['Shift', 2.75, 'ShiftRight'],
  ],
  [
    ['Ctrl', 1.25, 'ControlLeft'],
    ['Win', 1.25, 'MetaLeft'],
    ['Alt', 1.25, 'AltLeft'],
    ['', 6.25, 'Space'],
    ['Alt', 1.25, 'AltRight'],
    ['Fn', 1.25, 'Fn'],
    ['Menu', 1.25, 'ContextMenu'],
    ['Ctrl', 1.25, 'ControlRight'],
  ],
]
export const layout = rows.flatMap((keys, row) => {
  let left = -7.5
  return keys.map((entry) => {
    const [label, widthU, code] =
      typeof entry === 'string'
        ? ([entry, 1, (/\d/.test(entry) ? 'Digit' : 'Key') + entry] as const)
        : entry
    const x = left + widthU / 2
    left += widthU
    return {
      id: code,
      code,
      label,
      widthU,
      row,
      x,
      z: row - 2,
      xNorm: (x + 7.5) / 15,
      star: label.length === 1 ? 'GERCO'.indexOf(label) : -1,
    }
  })
})
export type Key = (typeof layout)[number]
