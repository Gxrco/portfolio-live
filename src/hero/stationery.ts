import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { drawInk, type Topic } from './noteInk.ts'
import { grain } from './grain.ts'

// All dimensions use the same units as the keyboard. +Z is the near edge of the desk.
function shadow(width: number, depth: number, pen = false) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      opacity: { value: 1 },
      halfSize: { value: new T.Vector2(width / 2, depth / 2) },
      radius: { value: pen ? 0.23 : 0.04 },
    },
    vertexShader: `varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p; uniform vec2 halfSize; uniform float opacity,radius;
      void main(){
        vec2 q=abs(p)-halfSize+radius;
        float d=max(length(max(q,0.))-radius,0.);
        float shade=.5*exp(-d*23.)+.35*exp(-d*d*30.);
        gl_FragColor=vec4(.0004,.0005,.001,shade*opacity);
      }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(width + 1.6, depth + 1.6), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(0.035, 0.002, 0.055)
  mesh.renderOrder = -85
  return mesh
}

function note(topic: Topic, color: string, size: number) {
  const group = new T.Group()
  group.add(shadow(size, size))
  // Lift the free edge and one corner. Ink and paper use the same surface.
  const curl = (u: number, v: number) => 0.012 + 0.048 * v * v + 0.16 * Math.pow(u * v, 5)
  const paper = new T.PlaneGeometry(size, size, 16, 16).rotateX(-Math.PI / 2)
  const { position, uv } = paper.attributes
  for (let i = 0; i < position.count; i++) position.setY(i, curl(uv.getX(i), 1 - uv.getY(i)))
  const sheet = new T.Mesh(
    paper,
    new T.ShaderMaterial({
      uniforms: { paperColor: { value: new T.Color(color) }, opacity: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `${grain}
      varying vec2 coord;
      uniform vec3 paperColor;
      uniform float opacity;
      void main(){
        float curl=pow(coord.x*(1.-coord.y),5.);
        float adhesive=smoothstep(.77,.8,coord.y);
        float light=.67+.33*(1.-coord.x)+.08*coord.y;
        float shade=light-.09*adhesive+.37*curl+.21*surfaceGrain(coord*105.);
        gl_FragColor=vec4(paperColor*shade*.45,opacity);
      }`,
    }),
  )
  sheet.renderOrder = -80
  group.add(sheet)
  const points: number[] = [],
    indices: number[] = []
  function point(x: number, y: number) {
    const u = x / 100,
      v = y / 100
    points.push((u - 0.5) * size, curl(u, v) + 0.003, (v - 0.5) * size)
  }
  drawInk(topic, (path, weight) => {
    // Extrude each pen stroke as a narrow ribbon. All strokes share a draw call.
    const first = points.length / 3
    for (let i = 0; i < path.length; i += 2) {
      const a = Math.max(0, i - 2),
        b = Math.min(path.length - 2, i + 2)
      const dx = path[b] - path[a],
        dy = path[b + 1] - path[a + 1]
      const w = (weight * 0.55) / Math.max(0.001, Math.hypot(dx, dy))
      point(path[i] - dy * w, path[i + 1] + dx * w)
      point(path[i] + dy * w, path[i + 1] - dx * w)
      if (i > 0) {
        const j = first + i
        indices.push(j - 2, j - 1, j, j, j - 1, j + 1)
      }
    }
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setIndex(indices)
  const writing = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      color: '#23233b',
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  )
  writing.material.forceSinglePass = true
  writing.renderOrder = -79
  group.add(writing)
  return group
}

function ballpoint() {
  const group = new T.Group()
  group.add(shadow(0.42, 6.45, true))
  const body = new T.Group()
  body.position.y = 0.226
  body.rotation.set(-Math.PI / 2, -0.38, 0)
  group.add(body)
  const steel = new T.MeshStandardMaterial({
    color: '#bbc2d1',
    metalness: 0.78,
    roughness: 0.28,
    transparent: true,
  })
  const graphite = new T.MeshStandardMaterial({
    color: '#383e50',
    metalness: 0.53,
    roughness: 0.34,
    transparent: true,
  })
  const rubber = new T.MeshStandardMaterial({ color: '#181b25', roughness: 0.77, transparent: true })
  const copper = new T.MeshStandardMaterial({
    color: '#dc713b',
    metalness: 0.48,
    roughness: 0.35,
    transparent: true,
  })
  function profile(...pairs: number[][]) {
    return new T.LatheGeometry(
      pairs.map(([r, y]) => new T.Vector2(r, y)),
      24,
    )
  }
  function piece(m: T.Material, ...parts: T.BufferGeometry[]) {
    const obj = new T.Mesh(mergeGeometries(parts), m)
    obj.renderOrder = -70
    body.add(obj)
    parts.forEach((g) => g.dispose())
  }
  piece(
    graphite,
    profile([0.2, -0.68], [0.23, -0.64], [0.23, 2.44], [0.21, 2.81], [0.18, 2.84], [0, 2.84]),
  )
  piece(rubber, profile([0.183, -2.48], [0.205, -2.46], [0.222, -2.15], [0.226, -0.7], [0.2, -0.64]))
  piece(
    copper,
    profile([0.223, -0.79], [0.23, -0.78], [0.23, -0.7], [0.22, -0.69]),
    profile([0.219, 2.59], [0.223, 2.61], [0.222, 2.66], [0.213, 2.67]),
  )
  const clip = new RoundedBoxGeometry(0.125, 1.54, 0.06, 3, 0.025).translate(0, 1.82, 0.29)
  const mount = new RoundedBoxGeometry(0.125, 0.2, 0.17, 3, 0.03).translate(0, 2.49, 0.23)
  piece(
    steel,
    profile(
      [0.003, -3.43],
      [0.04, -3.38],
      [0.045, -3.24],
      [0.068, -3.22],
      [0.19, -2.52],
      [0.19, -2.47],
      [0.18, -2.45],
    ),
    profile([0.13, 2.84], [0.13, 3.1], [0.105, 3.14], [0, 3.14]),
    profile([0.23, -0.64], [0.236, -0.63], [0.236, -0.59], [0.23, -0.58]),
  )
  piece(steel, clip, mount)
  return group
}

export function createStationery() {
  const group = new T.Group()
  group.position.y = -1.02
  function place(object: T.Group, x: number, z: number, angle: number) {
    object.position.set(x, 0, z)
    object.rotation.y = angle
    group.add(object)
  }
  place(note('aws', '#b6a469', 3.25), -9.56, -5.93, 0.24)
  place(note('security', '#b47c73', 3.06), 5.42, -6.68, -0.135)
  place(note('backend', '#7998b2', 3.26), -10.85, -0.58, -0.16)
  place(ballpoint(), 9.94, 0.36, -0.41)
  const materials = new Set<T.Material>()
  group.traverse((o) => {
    if (o instanceof T.Mesh) materials.add(o.material)
  })
  function fade(alpha: number) {
    group.visible = alpha > 0
    if (!group.visible) return
    materials.forEach((m) => {
      if (m instanceof T.ShaderMaterial) m.uniforms.opacity.value = alpha
      // Ink is composited on top of the paper. Keep it legible until the last part of the fade.
      else if (m instanceof T.MeshBasicMaterial) m.opacity = Math.min(1, alpha * 3)
      else m.opacity = alpha
    })
  }
  function dispose() {
    group.traverse((object) => {
      if (object instanceof T.Mesh) object.geometry.dispose()
    })
    materials.forEach((m) => m.dispose())
  }
  return { group, fade, dispose }
}
