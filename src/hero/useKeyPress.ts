import { useLayoutEffect, useRef } from 'react'
export function useKeyPress() {
  const keys = useRef(new Set<string>()).current
  useLayoutEffect(() => {
    const down = (e: KeyboardEvent) => keys.add(e.code),
      up = (e: KeyboardEvent) => keys.delete(e.code),
      clear = () => keys.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [keys])
  return keys
}
