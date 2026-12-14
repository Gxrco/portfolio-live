import { useState, type ReactNode } from 'react'
import { KeycapView } from '../three-inline/KeycapView'
export function Card({ children, letter }: { children: ReactNode; letter?: string }) {
  const [hover, set] = useState(false)
  return (
    <article
      className="card"
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
    >
      {letter && hover && <KeycapView kind="corner" label={letter} />}
      {children}
    </article>
  )
}
