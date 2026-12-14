import { useState, type ReactNode } from 'react'
import { KeycapView } from '../three-inline/KeycapView'
export function Card({ children, letter }: { children: ReactNode; letter?: string }) {
  const [hover, set] = useState(false)
  return (
    <article
      className="card"
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect(),
          s = e.currentTarget.style
        s.setProperty('--mouse-x', e.clientX - b.x + 'px')
        s.setProperty('--mouse-y', e.clientY - b.y + 'px')
      }}
    >
      {letter && hover && <KeycapView kind="corner" label={letter} />}
      {children}
    </article>
  )
}
