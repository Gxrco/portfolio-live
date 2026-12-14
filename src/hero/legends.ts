import type { Key } from './layout'

const shifted: Record<string, string> = {
  '1': '!',
  '2': '@',
  '3': '#',
  '4': '$',
  '5': '%',
  '6': '^',
  '7': '&',
  '8': '*',
  '9': '(',
  '0': ')',
  '-': '_',
  '=': '+',
  '[': '{',
  ']': '}',
  '\\': '|',
  ';': ':',
  "'": '"',
  ',': '<',
  '.': '>',
  '/': '?',
}
const front: Record<string, string> = {
  Escape: '` ~',
  Minus: 'F11',
  Equal: 'F12',
  Backspace: 'del',
  KeyQ: 'mute',
  KeyW: 'vol −',
  KeyE: 'vol +',
  KeyR: '|◀',
  KeyT: '▶Ⅱ',
  KeyY: '▶|',
  KeyU: 'rec',
  KeyI: 'mode',
  KeyO: '↑',
  KeyP: 'scr lk',
  BracketLeft: 'prt sc',
  BracketRight: 'pg up',
  Backslash: 'home',
  KeyG: 'dim',
  KeyH: 'light',
  KeyJ: '←',
  KeyK: '↓',
  KeyL: '→',
  Semicolon: 'pg dn',
  Quote: 'end',
  KeyZ: 'sleep',
  Period: 'pause',
  Slash: 'ins',
}
export function legendFor({ code, label }: Pick<Key, 'code' | 'label'>) {
  const top = shifted[label]
    ? label + ' ' + shifted[label]
    : code === 'Backspace'
      ? '←'
      : label.length > 1
        ? label.toLowerCase()
        : label
  const sub = code.startsWith('Digit') ? 'F' + (Number(label) || 10) : (front[code] ?? '')
  return { top, sub }
}
