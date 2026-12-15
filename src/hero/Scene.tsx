import { useFrame, useThree } from '@react-three/fiber'
import type { FrameInput } from './input'
import {
  Bloom,
  DepthOfField,
  EffectGroup,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import {
  ToneMappingMode,
  type DepthOfFieldEffect,
  type EffectPass,
  type BloomEffect,
} from 'postprocessing'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import * as T from 'three'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { easing } from 'maath'
import { palette } from '../lib/palette'

import { getScenePose, settings } from './timeline'
import { Desk } from './Desk'
import { Keyboard } from './Keyboard'
import { aim } from './cameraRig'
export function Scene({ level, small, input }: { level: number; small: boolean; input: FrameInput }) {
  const { live, reduced } = input
  const focusPass = useRef<EffectPass>(null!)
  const { scene, gl, camera } = useThree()
  const state = useMemo(() => ({ pose: getScenePose(input.p), p: input.p, time: 0 }), [])
  const rim = useRef<T.DirectionalLight>(null!),
    bloom = useRef<BloomEffect>(null!),
    focus = useRef<DepthOfFieldEffect>(null!)
  const pointer = useMemo(() => new T.Vector2(), [])
  const backdrop = useRef<T.ShaderMaterial>(null!)
  const bg = useMemo(() => ({ blue: { value: 0 } }), [])
  useLayoutEffect(() => {
    const env = new RoomEnvironment(),
      gen = new T.PMREMGenerator(gl),
      target = gen.fromScene(env, 0, 0.1, 100, { size: 64 })
    scene.environment = target.texture
    scene.environmentIntensity = 0.14
    void gl.compileAsync(scene, camera)
    gen.dispose()
    env.dispose()
    return () => {
      target.dispose()
      scene.environment = null
    }
  }, [scene, gl, camera])
  useFrame((r, dt) => {
    easing.damp(state, 'p', input.p, 0.16, dt)
    if (live) {
      state.time += Math.min(dt, 0.1)
      easing.damp2(pointer, input.pointer ?? [0, 0], 0.25, dt)
    }
    const pose = (state.pose = getScenePose(state.p, state.time))
    aim(camera as T.PerspectiveCamera, pose, pointer, r.size.width)
    rim.current.intensity = 3.2 * pose.rim
    rim.current.color.set(settings.warm)
    backdrop.current.uniforms.blue.value = 1 - pose.rim
    if (focusPass.current) focusPass.current.enabled = pose.dof > 0 && level < 2
    if (focus.current) focus.current.bokehScale = pose.dof * settings.dof
    if (bloom.current) bloom.current.intensity = settings.bloom * pose.opacity
    input.present(pose.opacity * (live ? Math.min(1, state.time * 2) : 1), state.p)
  }, -1)
  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <fogExp2 attach="fog" args={[palette.bg, 0.008]} />
      <mesh frustumCulled={false} renderOrder={-100}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          depthWrite={false}
          depthTest={false}
          ref={backdrop}
          uniforms={bg}
          vertexShader="varying vec2 v;void main(){v=position.xy;gl_Position=vec4(v,1.,1.);}"
          fragmentShader="varying vec2 v;uniform float blue;void main(){float d=exp(-3.*dot(v,v));gl_FragColor=vec4(vec3(.002,.0024,.003)+mix(vec3(.006,.008,.035),vec3(.002,.014,.07),blue)*d,1.);}"
        />
      </mesh>
      <directionalLight color="#b5caff" intensity={1.65} position={[-6, 9, 2]} />
      <directionalLight color="#d5e0ff" intensity={0.24} position={[-4, 9, -5]} />
      <directionalLight ref={rim} position={[6, 1, -5]} />
      <directionalLight color="#809fff" intensity={2.3} position={[-6, 1, -4]} />
      <Desk state={state} furnished={input.furnished} />
      <Keyboard small={small} state={state} input={input} pointerOffset={pointer} />
      <EffectComposer multisampling={small || level >= 3 ? 0 : 4}>
        {!small && !reduced ? (
          <EffectGroup ref={focusPass} enabled={false}>
            <DepthOfField ref={focus} target={[0, 1.32, 0.78]} focusRange={1.05} bokehScale={0} />
          </EffectGroup>
        ) : (
          <></>
        )}
        <Bloom
          ref={bloom}
          mipmapBlur
          radius={0.84}
          luminanceThreshold={0.44}
          intensity={settings.bloom}
          resolutionScale={small ? 0.5 : 1}
        />
        <Vignette darkness={0.4} />
        {!small ? <Noise opacity={0.015} /> : <></>}
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  )
}
