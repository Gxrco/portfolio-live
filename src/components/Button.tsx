import { useContent } from '../content'
export function Resume() {
  const label = useContent().cv
  const content = (
    <>
      {label}
      <span aria-hidden="true">↗</span>
    </>
  )
  return __CV__ ? (
    <a className="pill primary" download href="/Gerson_Ramirez_CV.pdf">
      {content}
    </a>
  ) : (
    <button className="pill primary" disabled>
      {content}
    </button>
  )
}
