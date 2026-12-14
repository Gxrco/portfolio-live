import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'

// Fiber 9.8 creates a deprecated Clock per root. Keep its public clock contract
// while measuring frames with Timer. Remove when Fiber adopts Timer upstream.
const fiberTimer = {
  name: 'fiber-timer',
  transform(code: string, id: string) {
    if (!id.includes('/@react-three/fiber/dist/events-') || !code.includes('new THREE.Clock()')) return
    return code.replace(
      'new THREE.Clock()',
      `new class {
timer=new THREE.Timer()
elapsedTime=0
running=false
start(){this.timer.reset();this.elapsedTime=0;this.running=true}
stop(){this.running=false}
getDelta(){if(!this.running)this.start();this.timer.update();const dt=this.timer.getDelta();this.elapsedTime+=dt;return dt}
getElapsedTime(){this.getDelta();return this.elapsedTime}
}()`,
    )
  },
}
export default defineConfig({
  define: { __CV__: existsSync('public/Gerson_Ramirez_CV.pdf'), __PHOTO__: existsSync('public/me.jpg') },
  worker: { format: 'es', plugins: () => [fiberTimer] },
  plugins: [tailwind(), fiberTimer],
  optimizeDeps: { rolldownOptions: { plugins: [fiberTimer] } },
  build: { chunkSizeWarningLimit: 1100 },
})
