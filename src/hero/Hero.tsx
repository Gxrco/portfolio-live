import { simple, webgl, frozen } from '../lib/capabilities'
import { Word } from '../components/Keycap2D'
import { SkipIntro } from '../components/SkipIntro'
import { useContent } from '../content'
import { Stage } from './Stage'
export function Hero() {
  const t = useContent()
  return (
    <section id="hero" className={simple || frozen !== null ? 'simple' : ''} aria-labelledby="name">
      <div className="stage">
        {webgl ? (
          <Stage />
        ) : (
          <div className="fallback">
            <Word />
          </div>
        )}
        <div className="controls">
          <h1 id="name" className="mono">
            Gerson Ramírez — {t.role}
          </h1>
          <span className="hint mono" aria-hidden="true">
            {t.scroll}
          </span>
          <SkipIntro />
        </div>
      </div>
    </section>
  )
}
