import { useState } from 'react'
import { useContent } from '../content'
import { SectionTitle } from '../components/SectionTitle'
import { Card } from '../components/Card'
import { Toggle } from '../components/Toggle'
import { CertificationIcon } from '../components/CertificationIcon'
export function Skills() {
  const t = useContent(),
    [mode, set] = useState(0)
  return (
    <>
      <SectionTitle index={3} />
      <Toggle labels={[t.nav[3], t.cert]} value={mode} change={set} />
      <div className="stack">
        {mode
          ? t.certs.map((cert) => (
              <div key={cert.name} className="cert">
                <div className="flex items-center justify-between gap-3">
                  <CertificationIcon icon={cert.icon} />
                  <span className="mono">
                    {cert.issuer}
                    {'year' in cert && ' · ' + cert.year}
                  </span>
                </div>
                <h3>{cert.name}</h3>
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
