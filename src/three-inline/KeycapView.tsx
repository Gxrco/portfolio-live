import { lazy, Suspense, createContext, useContext } from 'react'
export const Ready = createContext<'live' | 'inline' | null>(null)
import { Keycap2D, Word } from '../components/Keycap2D'
const LiveScene = lazy(() => import('./KeyScene'))
const MobileKey = lazy(() => import('./MobileKey'))
export type Props = { label: string; kind?: 'title' | 'float' | 'cluster' | 'enter' | 'corner' }
export function KeycapView({ label, kind = 'title' }: Props) {
  const mode = useContext(Ready)
  const Scene = mode === 'inline' ? MobileKey : LiveScene
  const fallback = kind === 'cluster' ? <Word /> : <Keycap2D>{label}</Keycap2D>
  return (
    <span aria-hidden="true" className={'model ' + kind}>
      {mode && (
        <Suspense fallback={null}>
          <Scene key={label} label={label} kind={kind} />
        </Suspense>
      )}
      {fallback}
    </span>
  )
}
