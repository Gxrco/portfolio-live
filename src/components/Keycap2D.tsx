export function Keycap2D({ children, delay = 0 }: { children: string; delay?: number }) {
  return <kbd style={{ animationDelay: delay * 65 + 'ms' }}>{children}</kbd>
}
export function Word() {
  return (
    <span className="word" aria-hidden="true">
      {[...'GERCO'].map((l, i) => (
        <Keycap2D key={l} delay={i}>
          {l}
        </Keycap2D>
      ))}
    </span>
  )
}
