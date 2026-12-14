import { useControls } from 'leva'
import { settings } from './timeline'
export default function Debug() {
  Object.assign(settings, useControls('GERCO', { ...settings }))
  return null
}
