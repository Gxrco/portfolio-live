import { useContent } from '../content'
import { SectionTitle } from '../components/SectionTitle'
export function Experience() {
  const t = useContent()
  return (
    <>
      <SectionTitle index={1} />
      <div className="job">
        <div>
          <span className="mono">{t.date}</span>
          <h3>IT Digital Engineer</h3>
          <p className="company">Tigo Guatemala</p>
          <p>{t.summary}</p>
        </div>
        <ul>
          {t.achievements.map((s) => (
            <li key={s}>
              {s.split('*').map((chunk, i) => (i % 2 ? <strong key={i}>{chunk}</strong> : chunk))}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
