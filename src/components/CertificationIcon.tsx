import type { en } from '../content/en'

type Icon = (typeof en.certs)[number]['icon']

const glyphs = {
  cloud: <path d="M7 19a5 5 0 0 1-.94-9.91 6.5 6.5 0 0 1 12.77 1.03A4.5 4.5 0 0 1 18 19Z" />,
  chip: (
    <>
      <rect x="5" y="5" width="14" height="14" rx="3" />
      <path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z" />
    </>
  ),
  shield: <path d="M12 2Q8 5 4 5.5V11Q4 18 12 22Q20 18 20 11V5.5Q16 5 12 2ZM8.5 12l2.3 2.3 4.8-5" />,
  network: (
    <>
      <rect x="9" y="2" width="6" height="6" rx="1.5" />
      <rect x="2" y="16" width="6" height="6" rx="1.5" />
      <rect x="16" y="16" width="6" height="6" rx="1.5" />
      <path d="M12 8v4M5 16v-2q0-2 2-2h10q2 0 2 2v2" />
    </>
  ),
  chat: (
    <path d="M11 3H7a4 4 0 0 0-4 4v14l5-3h9a4 4 0 0 0 4-4v-2M7 9h4m-4 4h8m2-12q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z" />
  ),
  code: <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />,
}

export function CertificationIcon({ icon }: { icon: Icon }) {
  return (
    <span className="certIcon" data-icon={icon} aria-hidden="true">
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {glyphs[icon]}
      </svg>
    </span>
  )
}
