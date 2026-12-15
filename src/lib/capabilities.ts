const query = new URLSearchParams(location.search)
export const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
export const mobile = matchMedia('(max-width: 767px), (pointer: coarse)')
export const debug = import.meta.env.DEV && query.has('debug')
export const frozen = query.has('p') ? Math.min(1, Math.max(0, Number(query.get('p')) || 0)) : null
function detect() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}
export const webgl = detect()
export const simple = reduced || !webgl

// Keep multisampled render targets bounded on high-density, large displays.
export function heroDpr(width: number, height: number) {
  return Math.min(
    devicePixelRatio,
    mobile.matches ? 1.5 : 1.75,
    Math.sqrt(3_800_000 / Math.max(1, width * height)),
  )
}
