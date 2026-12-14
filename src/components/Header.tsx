import { useEffect, useRef, useState } from 'react'
import { ids, useContent, type Language } from '../content'
import { go } from '../lib/scroll'
import { Resume } from './Button'
import { Word } from './Keycap2D'
export function Header({ lang, change }: { lang: Language; change: (lang: Language) => void }) {
  const t = useContent(),
    [active, set] = useState('about'),
    panel = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const spy = () =>
      set(
        ids
          .filter((id) => document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.42)
          .pop() ?? 'about',
      )
    addEventListener('scroll', spy)
    spy()
    return () => removeEventListener('scroll', spy)
  }, [])
  const nav = (
    <nav>
      {ids.map((id, i) => (
        <a
          href={'#' + id}
          aria-current={active === id ? 'location' : undefined}
          key={id}
          onClick={(e) => {
            e.preventDefault()
            panel.current?.close()
            history.pushState(null, '', '#' + id)
            go(id)
            document.getElementById(id)?.focus({ preventScroll: true })
          }}
        >
          {t.nav[i]}
        </a>
      ))}
    </nav>
  )
  const actions = (
    <div className="flex items-center gap-5">
      <div className="lang mono">
        {(['en', 'es'] as const).map((l) => (
          <button
            key={l}
            aria-label={l === 'en' ? 'English' : 'Español'}
            aria-pressed={l === lang}
            onClick={() => change(l)}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>
      <Resume />
    </div>
  )
  return (
    <header>
      <button aria-label={'GERCO · ' + t.top} onClick={() => go('hero')}>
        <Word />
      </button>
      {nav}
      {actions}
      <button className="menu" onClick={() => panel.current?.showModal()} aria-label={t.menu}>
        ☰
      </button>
      <dialog data-lenis-prevent ref={panel} aria-label={t.menu}>
        <button className="close" aria-label={t.close} onClick={() => panel.current?.close()}>
          ×
        </button>
        {nav}
        {actions}
      </dialog>
    </header>
  )
}
