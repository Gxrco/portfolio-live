import { useContent } from '../content'
export function StatRow() {
  const t = useContent()
  return (
    <dl className="stats grid grid-cols-2 sm:grid-cols-4 gap-4">
      {['1M+', '100K+', '80+', '2×'].map((n, i) => (
        <div key={n} className="flex flex-col-reverse justify-end">
          <dt className="mono">{t.stats[i]}</dt>
          <dd>{n}</dd>
        </div>
      ))}
    </dl>
  )
}
