import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { createStationery } from './stationery'
import { grain } from './grain'
import { phase, smooth } from '../lib/easing'

// A charcoal work surface lit by two broad, grazing lights. The shadow is
// analytic while the board is resting, so no extra shadow render is needed.
const vertex = /* glsl */ `
  varying vec2 deskPoint;
  void main(){
    deskPoint=vec2(position.x,-position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const fragment = /* glsl */ `
  ${grain}
  varying vec2 deskPoint;
  uniform float visibility;
  float pool(vec2 p){return exp(-dot(p,p));}
  float distanceToCase(vec2 p){
    vec2 q=abs(p)-vec2(7.55,2.55);
    return max(0.,length(max(q,0.))-.2);
  }
  void main(){
    vec2 p=deskPoint;
    float d=distanceToCase(p);
    float shade=distanceToCase(p-vec2(.22,.35));
    float shadow=(1.-.72*exp(-d*4.2))*(1.-.75*exp(-shade*1.34));
    float cableX=-4.5-2.*smoothstep(3.5,8.4,-p.y);
    shadow*=1.-.37*pool(vec2((p.x-cableX-.1)/.29,(p.y+4.)/3.))*smoothstep(2.5,3.,-p.y);
    vec3 light=vec3(.010,.011,.014);
    light+=vec3(.018,.024,.041)*pool((p+vec2(5.,3.))/vec2(8.,5.8));
    light+=vec3(.026,.013,.009)*pool((p-vec2(8.,-2.))/vec2(4.8,5.));
    light+=vec3(.007,.009,.016)*pool(p/vec2(10.,7.));
    float textureVariation=1.+.38*surfaceGrain(p*58.)+.12*surfaceGrain(p*vec2(5.,26.));
    float edge=1.-smoothstep(9.,18.,length(p));
    gl_FragColor=vec4(light*textureVariation*shadow,visibility*edge);
  }
`
export function Desk({ state, furnished }: { state: { p: number }; furnished: boolean }) {
  const stationery = useMemo(() => (furnished ? createStationery() : null), [furnished])
  useEffect(() => stationery?.dispose, [stationery])
  const surface = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null!)
  const uniforms = useMemo(() => ({ visibility: { value: 1 } }), [])
  useFrame(() => {
    const alpha = 1 - smooth(phase(state.p, 0.18, 0.43))
    surface.current.material.uniforms.visibility.value = alpha
    surface.current.visible = alpha > 0
    stationery?.fade(1 - smooth(phase(state.p, 0.14, 0.34)))
  })
  return (
    <>
      {stationery && <primitive object={stationery.group} />}
      <mesh ref={surface} position={[0, -1.02, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-90}>
        <planeGeometry args={[36, 36]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
        />
      </mesh>
    </>
  )
}
