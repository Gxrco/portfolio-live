import { links, useContent } from '../content'
// Without a public CV the header points to LinkedIn. Places that already list
// LinkedIn pass `fallback={false}` to hide the button instead.
export function Resume({ fallback = true }: { fallback?: boolean }) {
  const label = useContent().cv
  if (!__CV__)
    return fallback ? (
      <a className="pill primary" href={links.LinkedIn} target="_blank" rel="noopener">
        LinkedIn
        <span aria-hidden="true">↗</span>
      </a>
    ) : null
  return (
    <a className="pill primary" download href="/Gerson_Ramirez_CV.pdf">
      {label}
      <span aria-hidden="true">↗</span>
    </a>
  )
}
