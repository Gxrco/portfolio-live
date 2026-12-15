import { useLayoutEffect, useRef, useState } from 'react'
import { links, useContent } from '../content'
import { projectInfo, publicCode, work, type ProjectId } from '../content/projects'
import { SectionTitle } from '../components/SectionTitle'
import { Card } from '../components/Card'

// Two strands drawn from the same samples so the rungs meet at each crossing.
const helix = Array.from({ length: 79 }, (_, i) => {
  const phase = (i * Math.PI) / 18
  return { x: i * 8, y: Math.sin(phase) * 54, depth: Math.cos(phase) }
})
function Helix() {
  return (
    <svg className="helix" viewBox="-6 -72 636 144" aria-hidden="true">
      {helix.map(({ x, y, depth }) => (
        <g key={x}>
          <line x1={x} y1={y} x2={x} y2={-y} stroke="currentColor" opacity=".26" />
          <circle cx={x} cy={y} r={3 + depth} fill="#89adff" opacity={0.75 + depth * 0.24} />
          <circle cx={x} cy={-y} r={3 - depth} fill="#c0ceff" opacity={0.75 - depth * 0.24} />
        </g>
      ))}
    </svg>
  )
}

type Selection = { id: ProjectId; trigger: HTMLButtonElement }
function ProjectDetails({ selection, dismiss }: { selection: Selection; dismiss: () => void }) {
  const t = useContent()
  const dialog = useRef<HTMLDialogElement>(null)
  const { title, tag, intro, sections } = t.projects[selection.id]
  const { stack, repo } = projectInfo[selection.id]
  useLayoutEffect(() => {
    dialog.current!.showModal()
  }, [])
  return (
    <dialog
      ref={dialog}
      className="projectDialog"
      aria-labelledby="case-title"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
      onClose={() => {
        selection.trigger.focus({ preventScroll: true })
        dismiss()
      }}
    >
      <div>
        <div className="caseBar">
          <span className="mono">{tag}</span>
          <button aria-label={t.close} onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        <div className="caseBody">
          <h3 id="case-title">{title}</h3>
          <p>{intro}</p>
          <span className="mono">{stack.join(' · ')}</span>
          {sections.map(([heading, text]) => (
            <div key={heading}>
              <h4>{heading}</h4>
              <p>{text}</p>
            </div>
          ))}
          {repo && (
            <a className="pill primary" href={repo}>
              {t.repository}
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </dialog>
  )
}

export function Projects() {
  const t = useContent()
  const [selection, select] = useState<Selection | null>(null)
  function renderCard(id: ProjectId) {
    const { title, tag, intro } = t.projects[id]
    return (
      <Card key={id} letter={title[0].toUpperCase()}>
        <span className="mono projectTag">{tag}</span>
        <h3>{title}</h3>
        <p>{intro}</p>
        {id === 'congenia' && <Helix />}
        <span className="chips mono">{projectInfo[id].stack.join(' · ')}</span>
        <button
          aria-haspopup="dialog"
          className="viewProject"
          onClick={(e) => select({ id, trigger: e.currentTarget })}
        >
          {t.viewProject}
          <span className="sr-only"> · {title}</span>
          <span aria-hidden="true">→</span>
        </button>
      </Card>
    )
  }
  return (
    <>
      <SectionTitle index={2} />
      <div className="bento featured">{work.map(renderCard)}</div>
      <div className="codeHeading">
        <h3>{t.codeTitle}</h3>
        <a href={links.GitHub} className="mono">
          @Gxrco ↗
        </a>
      </div>
      <div className="bento">{publicCode.map(renderCard)}</div>
      {selection && <ProjectDetails selection={selection} dismiss={() => select(null)} />}
    </>
  )
}
