import { useState } from 'react'
import { email, links, useContent } from '../content'
import { SectionTitle } from '../components/SectionTitle'
import { KeycapView } from '../three-inline/KeycapView'
import { Resume } from '../components/Button'
export function Contact() {
  const t = useContent(),
    [copied, set] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      set(true)
      setTimeout(() => set(false), 1800)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById('email')!)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
    }
  }
  return (
    <>
      <SectionTitle index={4} />
      <p>{t.cta}</p>
      <a href={'mailto:' + email} className="enterLink" aria-label={t.send}>
        <KeycapView kind="enter" label="Enter ↵" />
      </a>
      <div className="email flex items-center justify-center gap-3">
        <a id="email" href={'mailto:' + email}>
          {email}
        </a>
        <button aria-label={t.copy} onClick={copy}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="8" y="8" width="13" height="13" rx="3" />
            <path d="M15 5q0-2-2-2H5q-2 0-2 2v8q0 2 2 2" />
          </svg>
          <span className="mono" role="status">
            {copied ? t.copied : ''}
          </span>
        </button>
      </div>
      <div className="social flex items-center justify-center gap-5 flex-wrap">
        {Object.entries(links).map(([name, url]) =>
          url === 'TODO' ? (
            <span key={name}>{name}</span>
          ) : (
            <a href={url} key={name}>
              {name} ↗
            </a>
          ),
        )}
        <Resume />
      </div>
    </>
  )
}
