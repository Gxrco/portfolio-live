import { KeycapView } from '../three-inline/KeycapView'
import { ids, useContent } from '../content'
export function SectionTitle({ index }: { index: number }) {
  const t = useContent(),
    title = index === 0 ? t.aboutTitle : t.nav[index] + (index === 4 ? '' : '.')
  return (
    <h2 aria-label={title} id={ids[index] + '-title'}>
      <span className="sr-only">{title[0]}</span>
      <KeycapView label={title[0]} />
      {title.slice(1)}
    </h2>
  )
}
