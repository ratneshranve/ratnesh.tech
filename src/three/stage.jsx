import { useEffect, useMemo, useRef } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Shared start-up for every 3D scene. All slow work happens before a scene is
// first drawn and off the main thread where possible, so scrolling never stalls.

// Like drei's useTexture, but images are decoded in the background instead of on upload.
const options = (l) => l.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' })
export function useBitmaps(urls) {
  const images = useLoader(THREE.ImageBitmapLoader, urls, options)
  return useMemo(() => images.map((img) => {
    const t = new THREE.Texture(img)
    t.flipY = false // already flipped while decoding
    t.needsUpdate = true
    return t
  }), [images])
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// One scene warms up at a time; a scene that is already on screen goes first.
const jobs = []
let busy = false
async function next() {
  if (busy || !jobs.length) return
  busy = true
  const [job] = jobs.splice(Math.max(0, jobs.findIndex((j) => j.urgent())), 1)
  try { await job.run() } finally { busy = false; next() }
}

// Put this last inside a scene and keep `frameloop="never"` until onReady fires.
export function Warmup({ active, onReady }) {
  const { gl, scene, camera } = useThree()
  const live = useRef(active)
  live.current = active
  useEffect(() => {
    let off = false
    const pause = (ms) => wait(live.current ? 0 : ms) // no need to be gentle once it's on screen
    gl.debug.checkShaderErrors = import.meta.env.DEV // the check forces a synchronous wait
    const run = async () => {
      if (off) return
      const pmrem = new THREE.PMREMGenerator(gl)
      pmrem.compileEquirectangularShader()
      await pause(120)

      const tex = new Set()
      scene.traverse((o) => [].concat(o.material || []).forEach((m) => {
        Object.values(m).forEach((v) => v?.isTexture && tex.add(v))
        Object.values(m.uniforms || {}).forEach((u) => u.value?.isTexture && tex.add(u.value))
      }))
      for (const t of tex) {
        if (off) break
        gl.initTexture(t)
        await pause(24)
      }

      const hidden = []
      const reveal = () => scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true } })
      const restore = () => hidden.splice(0).forEach((o) => { o.visible = false })
      if (!off) {
        reveal()
        const compiled = gl.compileAsync(scene, camera)
        restore()
        await compiled
      }
      if (!off) {
        reveal()
        gl.render(scene, camera)
        restore()
        await pause(30)
      }
      pmrem.dispose()
      if (!off) onReady?.()
    }
    const job = { urgent: () => live.current, run: () => run().catch(() => { if (!off) onReady?.() }) }
    jobs.push(job)
    next()
    return () => {
      off = true
      const i = jobs.indexOf(job)
      if (i >= 0) jobs.splice(i, 1)
    }
  }, [gl, scene, camera, onReady])
  return null
}

// Shown over a stage until its first frame is ready.
export function StageHint() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center">
      <span className="mono animate-pulse text-[11px] uppercase tracking-widest text-[var(--muted)]">Setting the stage</span>
    </div>
  )
}
