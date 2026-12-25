import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { Environment, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { calm } from '../hooks/smooth'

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
    // between steps, wait for a still page; no need to be gentle once it's on screen
    const pause = async (ms) => { await wait(live.current ? 0 : ms); await calm(() => live.current || off) }
    gl.debug.checkShaderErrors = import.meta.env.DEV // the check forces a synchronous wait
    const run = async () => {
      await pause(0)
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

// Canvas with the shared start-up, studio lighting and resolution control.
export function Stage({ active, camera, env = 0.9, onReady, children }) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 1.6))
  const [warm, setWarm] = useState(false)
  const done = useCallback(() => { setWarm(true); onReady?.() }, [onReady])
  return (
    <>
      {!warm && <StageHint />}
      <Canvas
        frameloop={active && warm ? 'always' : 'never'}
        dpr={dpr}
        camera={camera}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ touchAction: 'pan-y', opacity: warm ? 1 : 0, transition: 'opacity .5s' }}
      >
        <PerformanceMonitor onDecline={() => setDpr((v) => Math.max(0.85, v - 0.3))} />
        <Suspense fallback={null}>
          {env > 0 && <Environment files="/hdri/studio.hdr" environmentIntensity={env} />}
          {children}
          <Warmup active={active} onReady={done} />
        </Suspense>
      </Canvas>
    </>
  )
}
