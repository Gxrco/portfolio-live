import { useContent } from '../content'
import { SectionTitle } from '../components/SectionTitle'
import { Card } from '../components/Card'
export function Projects() {
  const t = useContent()
  return (
    <>
      <SectionTitle index={2} />
      <div className="bento">
        {t.projects.map(([title, tag, description, stack, metric], i) => (
          <Card key={title} letter={'CASCMN'[i]}>
            <span className="mono">{tag}</span>
            <h3>{title}</h3>
            <p>{description}</p>
            {i === 0 && (
              <ul>
                {t.details.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
            {metric && <strong>{metric}</strong>}
            <div className="chips">
              {stack.split('|').map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
