import { useEffect, useRef } from 'react'
import { ACESFilmicToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { Props } from './KeycapView'
import { createKeyModel } from './keyModel'

// Safari scrolls the document independently of requestAnimationFrame. Paint the
// model into an element in the heading so both move in the same compositor pass.
let renderer: WebGLRenderer | undefined
let users = 0
function paint(canvas: HTMLCanvasElement, model: ReturnType<typeof createKeyModel>) {
  const scale = Math.min(devicePixelRatio, 2)
  const width = Math.round(canvas.clientWidth * scale)
  const height = Math.round(canvas.clientHeight * scale)
  const ctx = canvas.getContext('2d')
  if (!width || !height || !ctx) return
  const gl = (renderer ??= new WebGLRenderer({ alpha: true, antialias: true }))
  if (gl.getContext().isContextLost()) return
  gl.toneMapping = ACESFilmicToneMapping
  gl.setSize(width, height, false)
  const camera = new PerspectiveCamera(19, width / height, 0.1, 100)
  camera.position.z = 4
  const scene = new Scene()
  scene.add(model.root)
  gl.render(scene, camera)
  canvas.width = width
  canvas.height = height
  ctx.drawImage(gl.domElement, 0, 0)
  canvas.toggleAttribute('data-drawn', true)
}

export default function MobileKey({ label, kind }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    users++
    let frame = 0
    let model: ReturnType<typeof createKeyModel> | undefined
    const bounds = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        try {
          model ??= createKeyModel({ label, kind })
          paint(canvas, model)
        } catch {
          // The CSS key remains available if Safari cannot create a second context.
          canvas.toggleAttribute('data-drawn', false)
        }
      })
    })
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          bounds.observe(canvas)
          near.disconnect()
        }
      },
      { rootMargin: '280px' },
    )
    near.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      near.disconnect()
      bounds.disconnect()
      model?.dispose()
      if (--users === 0) {
        renderer?.dispose()
        renderer = undefined
      }
    }
  }, [label, kind])
  return <canvas ref={ref} className="keyScene absolute inset-0 size-full" />
}
