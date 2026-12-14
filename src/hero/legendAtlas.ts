import * as T from 'three'
import fontURL from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import { layout } from './layout'
import { legendFor } from './legends'
import { createKeycapGeometry, tile, faceBoundary } from './keycapGeometry'

// Both Shifts need individual tiles. Sharing a tile would stretch the lettering on the wider one.
const cells = [
  ...layout.map((k) => ({ ...legendFor(k), width: k.widthU, label: k.label })),
  ...['Enter ↵', '⌘', '{ }'].map((label) => ({
    label,
    top: label,
    sub: '',
    width: label === 'Enter ↵' ? 2.25 : 1,
  })),
]
const worker = typeof document === 'undefined'
const canvas = worker ? new OffscreenCanvas(2048, 2048) : document.createElement('canvas')
canvas.width = canvas.height = 2048
export const atlas = new T.CanvasTexture(canvas)
atlas.anisotropy = 4
function draw() {
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 2048, 2048)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  cells.forEach(({ top, sub, label, width }, index) => {
    if (!top) return
    ctx.save()
    ctx.translate((index % 8) * tile.size + 128, Math.floor(index / 8) * tile.size)
    function print(s: string, y: number, font: number, scaleX: number, weight: number) {
      ctx.save()
      ctx.font = weight + ' ' + font + 'px "Geist Variable",Arial,sans-serif'
      const m = ctx.measureText(s)
      const x = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2
      ctx.scale(Math.min(scaleX, 212 / Math.max(1, m.width)), 1)
      ctx.fillText(s, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
      ctx.restore()
    }
    const isLetter = /^[A-Z]$/.test(label)
    const size = isLetter
      ? 102
      : label === 'Enter ↵'
        ? 76
        : top === '←'
          ? 94
          : label.length > 1
            ? 66
            : 72
    print(
      top,
      tile.top + tile.faceHeight / 2,
      size,
      ((((tile.size - 2 * tile.padding) / tile.faceHeight) * 0.72) / (width - 0.32)) * 0.91,
      365,
    )
    if (sub)
      print(
        sub,
        tile.front + tile.frontHeight / 2,
        24,
        (((tile.size - 2 * tile.padding) / tile.frontHeight) * 0.26) / (width - 0.32),
        450,
      )
    ctx.restore()
  })
  atlas.needsUpdate = true
}
draw()
if (worker) {
  const font = new FontFace('Geist Variable', 'url(' + fontURL + ')', { weight: '100 900' })
  font
    .load()
    .then((face) => {
      ;(self as unknown as { fonts: FontFaceSet }).fonts.add(face)
      draw()
    })
    .catch(() => {})
} else document.fonts.load('400 102px "Geist Variable"').then(draw)

const variants = new Map<string, T.BufferGeometry>()
export function cap(label: string, w = 1, row = 2, board = false) {
  const cell = cells.findIndex((c) => c.label === label && c.width === w)
  if (cell < 0) throw new Error('Missing key legend: ' + label)
  const id = cell + '-' + row + '-' + board
  if (variants.has(id)) return variants.get(id)!
  const base = createKeycapGeometry(w, row),
    g = new T.BufferGeometry()
  g.setIndex(base.index)
  for (const a of ['position', 'normal']) g.setAttribute(a, base.getAttribute(a))
  const uv = base.getAttribute('uv').clone()
  for (let i = 0; i < uv.count; i++) {
    const top = uv.getY(i) * tile.size > faceBoundary
    const u = tile.padding + uv.getX(i) * (tile.size - 2 * tile.padding)
    const v = !board && !top ? 4 : uv.getY(i) * tile.size
    uv.setXY(i, ((cell % 8) + u / tile.size) / 8, (7 - Math.floor(cell / 8) + v / tile.size) / 8)
  }
  g.setAttribute('uv', uv)
  variants.set(id, g)
  return g
}
export const pbt = {
  color: '#0E0F13',
  roughness: 0.55,
  metalness: 0,
  clearcoat: 0.15,
  clearcoatRoughness: 0.6,
  emissiveMap: atlas,
}
export function halo(profile: 'compact' | 'diffuse' = 'compact', plateFootprint?: T.Vector4) {
  return new T.ShaderMaterial({
    defines: { DIFFUSE_HALO: profile === 'diffuse', ON_PLATE: !!plateFootprint },
    uniforms: { tint: { value: new T.Color() }, footprint: { value: plateFootprint } },
    vertexShader:
      'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 tint;
      #ifdef ON_PLATE
        uniform vec4 footprint;
      #endif
      void main(){
        vec2 d=(vUv-.5)*2.;
        float r2=dot(d,d);
        #ifdef DIFFUSE_HALO
          // Feather the tail to zero before reaching the edges of the plane.
          float opacity=exp(-5.*r2)*(1.-smoothstep(.55,1.,r2));
        #else
          float a=max(0.,1.-r2);
          float opacity=a*a*a;
        #endif
        #ifdef ON_PLATE
          // Fade all overlapping lights together as they approach the case lip.
          vec2 p=footprint.xy+vec2(d.x,-d.y)*footprint.zw;
          vec2 fromEdge=vec2(7.5,2.5)-abs(p);
          opacity*=smoothstep(-.38,.36,min(fromEdge.x,fromEdge.y));
        #endif
        gl_FragColor=vec4(tint,opacity);
      }`,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
}
