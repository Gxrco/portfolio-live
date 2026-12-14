import { lazy, Suspense, createContext, useContext } from 'react'
export const Ready = createContext(false)
import { Keycap2D, Word } from '../components/Keycap2D'
const Scene = lazy(() => import('./KeyScene'))
export type Props = { label: string; kind?: 'title' | 'float' | 'cluster' | 'enter' | 'corner' }
export function KeycapView({ label, kind = 'title' }: Props) {
  const fallback = kind === 'cluster' ? <Word /> : <Keycap2D>{label}</Keycap2D>
  return (
    <span aria-hidden="true" className={'model ' + kind}>
      {useContext(Ready) ? (
        <Suspense fallback={fallback}>
          <Scene label={label} kind={kind} />
        </Suspense>
      ) : (
        fallback
      )}
    </span>
  )
}
