export function Toggle({
  labels,
  value,
  change,
}: {
  labels: string[]
  value: number
  change: (v: number) => void
}) {
  return (
    <div className="toggle mono">
      {labels.map((s, i) => (
        <button key={s} aria-pressed={value === i} onClick={() => change(i)}>
          {s}
        </button>
      ))}
    </div>
  )
}
