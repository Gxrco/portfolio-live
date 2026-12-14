import { useContent } from '../content'
import { go } from '../lib/scroll'
import { Keycap2D } from './Keycap2D'
export function Footer() {
  return (
    <footer className="mono flex justify-between items-center">
      © 2026 GERCO · gerco.works
      <button onClick={() => go('hero')} aria-label={useContent().top}>
        <Keycap2D>↑</Keycap2D>
      </button>
    </footer>
  )
}
