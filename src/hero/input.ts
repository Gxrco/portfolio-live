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
export type Message =
  | {
      type: 'init'
      canvas: OffscreenCanvas
      slots: LogoSlot[]
      width: number
      height: number
      dpr: number
      live: boolean
      reduced: boolean
      furnished: boolean
      p: number
    }
  | { type: 'size'; slots: LogoSlot[]; width: number; height: number; dpr: number }
  | { type: 'visible'; active: boolean }
  | { type: 'scroll'; p: number }
  | { type: 'pointer'; pointer: [number, number] | null }
  | { type: 'keys'; keys: Set<string> }
