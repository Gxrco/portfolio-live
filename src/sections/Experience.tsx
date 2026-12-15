import { useContent } from '../content'
import { SectionTitle } from '../components/SectionTitle'
export function Experience() {
  const t = useContent()
  return (
    <>
      <SectionTitle index={1} />
      <div className="job">
        <div>
          <h3>Tigo Guatemala</h3>
          <ol>
            {t.career.map(([role, dates]) => (
              <li key={role}>
                <strong>{role}</strong>
                <span className="mono">{dates}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="jobWork">
          <p>{t.summary}</p>
          <ul>
            {t.achievements.map((s) => (
              <li key={s}>
                {s.split('**').map((chunk, i) => (i % 2 ? <strong key={i}>{chunk}</strong> : chunk))}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
