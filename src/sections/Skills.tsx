import { useState } from 'react'
import { useContent } from '../content'
import { SectionTitle } from '../components/SectionTitle'
import { Card } from '../components/Card'
import { Toggle } from '../components/Toggle'
export function Skills() {
  const t = useContent(),
    [mode, set] = useState(0)
  return (
    <>
      <div className="matrix" />
      <div className="mono text-center">Stack</div>
      <SectionTitle index={3} />
      <Toggle labels={[t.nav[3], t.cert]} value={mode} change={set} />
      <div className="stack">
        {mode
          ? t.certs.map(([name, org], i) => (
              <div key={name} className={i < 2 ? 'aws' : ''}>
                <span className="mono">{org}</span>
                <h3>{name}</h3>
              </div>
            ))
          : t.skills.map(([name, ...list]) => (
              <div key={name}>
                <h3>{name}</h3>
                <ul>
                  {list.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
      </div>
      <h3 className="mt-16 mb-6">{t.education}</h3>
      <div className="grid md:grid-cols-2 gap-4">
        {t.edu.map(([title, date, body]) => (
          <Card key={title}>
            <span className="mono">{date}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </Card>
        ))}
      </div>
    </>
  )
}
