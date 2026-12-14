import { useEffect } from 'react'
import { go } from '../lib/scroll'
import { useContent } from '../content'
import { Keycap2D } from './Keycap2D'
export function SkipIntro() {
  const t = useContent()
  function skip() {
    go('about')
    document.getElementById('about')?.focus({ preventScroll: true })
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.code === 'Escape' &&
        document.getElementById('about')!.getBoundingClientRect().top > innerHeight * 0.95 &&
        !document.querySelector('dialog[open]')
      )
        skip()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <button className="pill skip" onClick={skip}>
      {t.skip} <Keycap2D>Esc</Keycap2D>
    </button>
  )
}
