import { StatRow } from '../components/StatRow'
import { SectionTitle } from '../components/SectionTitle'
import { KeycapView } from '../three-inline/KeycapView'
import { useContent } from '../content'
export function About() {
  const t = useContent()
  // TODO: add /public/me.jpg
  return (
    <>
      <div>
        <SectionTitle index={0} />
        {t.about.map((s) => (
          <p key={s}>{s}</p>
        ))}
        <StatRow />
      </div>
      <div className="portrait">
        {__PHOTO__ ? (
          <img src="/me.jpg" alt="Gerson Ramírez" loading="lazy" />
        ) : (
          <KeycapView label="GERCO" kind="cluster" />
        )}
      </div>
    </>
  )
}
