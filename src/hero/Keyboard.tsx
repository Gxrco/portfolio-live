import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { grain } from './grain'
import { layout } from './layout'
import { tile, faceBoundary, heights } from './keycapGeometry'
import { cap, halo, pbt } from './legendAtlas'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { FrameInput } from './input'
import { easing } from 'maath'
import { palette } from '../lib/palette'
import { phase, smooth } from '../lib/easing'
import { aim } from './cameraRig'
import { createLogoFlight } from './logoFlight'
import { settings, getScenePose, type Pose } from './timeline'
const switchColor = new T.Color('#acb9e3')
const white = new T.Color(0.64, 0.71, 0.9)
const plane = new T.PlaneGeometry(1, 1)
function makeBoard() {
  const group = new T.Group()
  const aluminum = new T.MeshStandardMaterial({ color: '#0B0C0F', metalness: 0.7, roughness: 0.48 })
  const plate = new T.MeshStandardMaterial({ color: '#11121a', emissive: palette.blue })
  function box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.06,
    m = aluminum,
  ) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m)
    mesh.position.set(x, y, z)
    group.add(mesh)
  }
  box(15.5, 0.74, 5.5, 0, -0.61, 0, 0.145)
  box(15.12, 0.07, 5.12, 0, -0.214, 0, 0.035, plate)
  for (const sign of [-1, 1]) {
    box(15.44, 0.24, 0.21, 0, -0.18, sign * 2.62, 0.085)
    box(0.21, 0.24, 5.22, sign * 7.62, -0.18, 0, 0.085)
  }
  const curve = new T.CatmullRomCurve3(
    [
      [-4.5, -0.45, -2.6],
      [-4.5, -0.43, -3.7],
      [-4.85, -0.3, -5],
      [-6.5, 0.3, -8],
      [-6.85, 3, -16],
      [-5, 14, -50],
    ].map((p) => new T.Vector3(...p)),
  )
  const cable = new T.Mesh(
    new T.TubeGeometry(curve, 100, 0.102, 12, false),
    new T.MeshStandardMaterial({ color: '#15161c', roughness: 0.78, transparent: true }),
  )
  group.add(cable)
  box(0.38, 0.31, 0.73, -4.5, -0.43, -3)
  const stem = mergeGeometries([
    new T.BoxGeometry(0.28, 0.18, 0.09),
    new T.BoxGeometry(0.09, 0.18, 0.28),
  ])
  const housing = new T.BoxGeometry(0.56, 0.19, 0.56)
  function glow(w: number, d: number, key?: (typeof layout)[number]) {
    const footprint = key ? new T.Vector4(key.x, key.z, w / 2, d / 2) : undefined
    const g = new T.Mesh(plane, halo('diffuse', footprint))
    if (key) {
      g.rotation.x = -Math.PI / 2
      g.position.set(key.x, -0.045, key.z)
    }
    g.scale.set(w, d, 1)
    group.add(g)
    return g
  }
  const keys = layout.map((k) => {
    const mesh = new T.Mesh(
      cap(k.label, k.widthU, k.row, true),
      new T.MeshPhysicalMaterial({
        ...pbt,
        emissive: 'white',
        roughness: 0.51,
        clearcoat: 0.12,
        clearcoatRoughness: 0.48,
        specularIntensity: 0.86,
      }),
    )
    const bounce = { value: new T.Color() }
    // Top scale, vertical offset in atlas pixels, and front ink visibility.
    const lettering = { value: new T.Vector3() }
    const letterScale = /^[A-Z]$/.test(k.label) ? 0.69 : 0.88
    mesh.material.onBeforeCompile = (shader) => {
      shader.uniforms.bounce = bounce
      shader.uniforms.lettering = lettering
      shader.vertexShader =
        'varying vec3 capPosition;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ncapPosition=position;',
        )
      // The upper face is backlit. The smaller legends on the front are printed ink.
      // Keep the ink neutral even as the RGB wave passes beneath the key.
      shader.fragmentShader =
        grain +
        'uniform vec3 bounce;uniform vec3 lettering;varying vec3 capPosition;\n' +
        shader.fragmentShader
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
           vec2 surface=capPosition.xz+capPosition.y*vec2(.58,1.17);
           float grit=surfaceGrain(surface*91.);
           roughnessFactor+=grit*.16;
           diffuseColor.rgb*=1.+grit*.22;`,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `vec2 st=vEmissiveMapUv*8.;
           vec2 tileOrigin=floor(st);
           const float sizePx=${tile.size}.0;
           vec2 pixel=fract(st)*sizePx;
           bool topFace=pixel.y>${faceBoundary}.0;
           if(topFace){
             vec2 center=vec2(sizePx*.5, sizePx-${tile.top + tile.faceHeight / 2}.0);
             pixel=(pixel-center-vec2(0.,lettering.y))/lettering.x+center;
             vec2 margin=vec2(${tile.padding}.0,${tile.top}.0);
             pixel=clamp(pixel,vec2(margin.x, sizePx-margin.y-${tile.faceHeight}.0),sizePx-margin);
           }
           float ink=texture2D(emissiveMap,(tileOrigin+pixel/sizePx)/8.).r;
           totalEmissiveRadiance=topFace?totalEmissiveRadiance*ink:vec3(.112,.12,.145)*ink*lettering.z;
           float height=max(0.,capPosition.y);
           totalEmissiveRadiance+=bounce*exp(-height*height*24.);`,
          )
    }
    mesh.name = k.code
    group.add(mesh)
    const light = glow(k.widthU + 2.75, 3.75, k)
    const floating = k.star >= 0 ? glow(3.2, 3.05) : null
    const shell = new T.Mesh(
      housing,
      new T.MeshStandardMaterial({ transparent: true, opacity: 0.56, color: switchColor }),
    )
    const cross = new T.Mesh(stem, new T.MeshStandardMaterial({ color: '#252940' }))
    shell.position.set(k.x, -0.08, k.z)
    cross.position.set(k.x, 0.045, k.z)
    group.add(shell, cross)
    return { letterScale, lettering, bounce, mesh, light, floating, shell, cross, press: 0 }
  })
  return { group, keys, plate, cable, targets: keys.map((k) => k.mesh) }
}
export function Keyboard({
  state,
  input,
  pointerOffset,
  small,
}: {
  small: boolean
  pointerOffset: T.Vector2
  input: FrameInput
  state: { pose: Pose; p: number; time: number }
}) {
  const flight = useMemo(createLogoFlight, [])
  const macro = useMemo(() => getScenePose(0.6), [])
  const board = useMemo(makeBoard, []),
    hover = useRef(''),
    last = useRef(0)
  const blue = new T.Color(),
    glow = new T.Color(palette.glow)
  useFrame(({ camera, raycaster, pointer, clock, size }, dt) => {
    const { pose, p, time } = state,
      { group, plate } = board
    const { keys: pressed, live } = input
    if (!input.pointer || p >= 0.3) hover.current = ''
    else if (live && clock.elapsedTime - last.current > 0.032) {
      pointer.fromArray(input.pointer)
      raycaster.setFromCamera(pointer, camera)
      hover.current = raycaster.intersectObjects(board.targets, false)[0]?.object.name ?? ''
      last.current = clock.elapsedTime
    }
    group.rotation.set(0.3 * pose.spin, -0.7 * pose.spin, 0)
    group.position.y = -1.5 * pose.spin + (live && !small ? 0.03 * Math.sin(time * 1.3) : 0)
    group.scale.setScalar(1 - 0.18 * pose.spin)
    if (pose.dock > 0) {
      group.updateMatrixWorld()
      macro.camera.y = settings.K2
      flight.start.aspect = (camera as T.PerspectiveCamera).aspect
      aim(flight.start, macro, pointerOffset, size.width)
    }
    board.cable.material.opacity = 1 - pose.macro
    blue.set(settings.blue)
    plate.emissiveIntensity = 0.014 * pose.opacity
    const switchLight = 1 - 0.95 * smooth(phase(p, 0.66, 0.82))
    board.keys.forEach((item, i) => {
      const { mesh, light, shell, cross, floating } = item,
        k = layout[i],
        v = pose.keys[i]
      const boot = live && p < 0.08 ? smooth(phase(time / 1.4 - k.xNorm * 0.65, 0, 0.35)) : 1
      const active = live && p < 0.3 && (pressed.has(k.code) || hover.current === k.code)
      easing.damp(item, 'press', active ? 1 : 0, 0.048, dt)
      item.lettering.value.set(
        T.MathUtils.lerp(item.letterScale, 0.86 + 0.39 * pose.dock, v.travel),
        26 * (1 - v.travel),
        (1 - 0.88 * pose.macro) * (1 - pose.dock),
      )
      mesh.position.set(v.x, v.y - 0.08 * item.press, v.z)
      mesh.rotation.set(v.tilt + 0.72 * v.travel, 0, v.tilt * 0.83)
      mesh.scale.setScalar(1)
      const docking = pose.dock > 0 && k.star >= 0
      mesh.visible = !docking || p < 0.942
      if (docking && input.slots[k.star] && mesh.visible) {
        flight.place(
          mesh,
          camera as T.PerspectiveCamera,
          size,
          input.slots[k.star],
          pose.dock,
          v.lift,
          heights[k.row],
        )
      }
      const color: T.Color = light.material.uniforms.tint.value
      color.setHSL(v.hue, 1, 0.58, T.SRGBColorSpace).lerp(blue, v.blue)
      mesh.material.emissive.copy(color).lerp(glow, v.blue * (1 - 0.6 * v.travel))
      // Pure blue has lower perceived luminance than green on a dark cap.
      const ink = mesh.material.emissive
      ink.lerp(glow, 0.34 * (1 - v.blue) * ink.b * (1 - ink.r) * (1 - ink.g))
      if (docking) ink.lerp(white, pose.dock ** 3)
      mesh.material.emissiveIntensity =
        (1.13 + item.press * 1.15 + v.travel * 0.65) * boot * v.light * pose.opacity
      const reveal = smooth(phase(v.y, 0.03, 0.65))
      const exposed = reveal > 0
      shell.visible = cross.visible = exposed
      if (exposed) {
        shell.material.color.copy(switchColor).multiplyScalar(0.1 + 0.9 * switchLight)
        shell.material.emissive.copy(color).multiplyScalar(0.35 * reveal * switchLight)
        cross.material.emissive.copy(blue).multiplyScalar(0.25 * (1 - pose.dock))
      }
      if (floating) {
        floating.visible = v.travel > 0.01 && v.lift < 1
        floating.position.set(v.x, 0.8, v.z - 0.35)
        floating.material.uniforms.tint.value.copy(blue).multiplyScalar(0.09 * v.travel * (1 - v.lift))
      }
      item.bounce.value
        .copy(color)
        .multiplyScalar(
          (0.065 * v.light + 0.095 * v.travel) * boot * pose.opacity * (docking ? 1 - pose.dock : 1),
        )
      const underglow = T.MathUtils.lerp(0.11 * v.light + item.press * 0.16, 0.32 * switchLight, reveal)
      color.multiplyScalar(underglow * boot * pose.opacity)
    })
  })
  return <primitive object={board.group} />
}
