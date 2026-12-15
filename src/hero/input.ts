export type LogoSlot = { x: number; y: number; width: number }
export type FrameInput = {
  slots: LogoSlot[]
  p: number
  live: boolean
  reduced: boolean
  furnished: boolean
  keys: Set<string>
  pointer: [number, number] | null
  present: (opacity: number, p: number) => void
}
type ViewSize = {
  slots: LogoSlot[]
  width: number
  height: number
  dpr: number
  small: boolean
}
export type Message =
  | (ViewSize & {
      type: 'init'
      canvas: OffscreenCanvas
      live: boolean
      reduced: boolean
      furnished: boolean
      p: number
    })
  | (ViewSize & { type: 'size' })
  | { type: 'visible'; active: boolean }
  | { type: 'scroll'; p: number }
  | { type: 'pointer'; pointer: [number, number] | null }
  | { type: 'keys'; keys: Set<string> }
