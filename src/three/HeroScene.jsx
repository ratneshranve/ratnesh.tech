import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { Font } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { useBitmaps, Warmup } from './stage'
import letterData from './letters.typeface.json'

// ---------------------------------------------------------------------------
// Hero stage: Ratnesh's photo on a metal plinth with a ring light behind it, his name as a ring of metal
// letters, and four billiard balls for the stack.
//
// `ctl` is a mutable ref shared with Character.jsx — no React renders per frame:
//   nx, ny    pointer relative to the photo (-1..1)     idle  no pointer yet
//   spin,vel  drag tilt of the photo                   drag  currently dragging
//   act, t0   current performance + its start time     only  single ball to head
// ---------------------------------------------------------------------------

const OFFSET = 0.12 // balances the photo, whose head sits left of centre
const HEAD_TOP = new THREE.Vector3(-0.2, 2.93, 0.36)
export const DURATIONS = { assemble: 5, header: 4.6, launch: 4.2 }

const clamp = THREE.MathUtils.clamp
const lerp = THREE.MathUtils.lerp
const smooth = (t, a, b) => THREE.MathUtils.smoothstep(t, a, b)

function softDisc() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const r = g.createRadialGradient(64, 64, 20, 64, 64, 64)
  r.addColorStop(0, 'rgba(0,0,0,.6)')
  r.addColorStop(0.55, 'rgba(0,0,0,.32)')
  r.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

// ---------------------------------------------------------------- portrait
// The real photo, unaltered and unlit. It only tilts as a whole; clicks and
// headers give it a small springy bounce.
const PX = 2.75 / 720 // photo pixels → scene units
const PW = 766 * PX

function Portrait({ ctl }) {
  const group = useRef()
  const [map] = useBitmaps(['/images/ratnesh-hero.webp'])
  const contact = useMemo(softDisc, [])
  useMemo(() => { map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8 }, [map])
  const sp = useRef({ yaw: 0, yv: 0, pitch: 0, pv: 0, dip: 0, dv: 0 })

  useFrame((state, delta) => {
    const c = ctl.current
    const dt = Math.min(delta, 1 / 30)
    const t = state.clock.elapsedTime
    const s = sp.current
    if (!c.drag) { // spring back to the front after a drag
      c.vel += -c.spin * 30 * dt
      c.vel *= Math.exp(-6 * dt)
      c.spin += c.vel * dt
    }
    let ty, tp
    if (c.look) { ty = c.look[0] * 0.3; tp = c.look[1] * 0.15 }
    else if (c.idle) { ty = Math.sin(t * 0.55) * 0.07; tp = 0 }
    else { ty = c.nx * 0.15; tp = c.ny * 0.035 }
    ty += Math.tanh(c.spin) * 0.3
    if (c.kick) { s.dv -= c.kick * 0.2; c.kick = 0 }
    s.yv += ((ty - s.yaw) * 70 - s.yv * 14) * dt
    s.yaw += s.yv * dt
    s.pv += ((tp - s.pitch) * 70 - s.pv * 14) * dt
    s.pitch += s.pv * dt
    s.dv += (-s.dip * 190 - s.dv * 13) * dt
    s.dip += s.dv * dt
    group.current.rotation.set(s.pitch, s.yaw, 0)
    group.current.position.y = Math.min(s.dip, 0.02)
  })

  return (
    <>
      <mesh position={[0, 0.004, 0.1]} rotation-x={-Math.PI / 2} scale={[3.3, 1.7, 1]} raycast={() => null}>
        <planeGeometry />
        <meshBasicMaterial map={contact} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={group}>
        <mesh
          position={[OFFSET, 1.375, 0.35]}
          renderOrder={2}
          onClick={(e) => { e.stopPropagation(); if (e.delta < 6) ctl.current.kick = 4 }}
        >
          <planeGeometry args={[PW, 2.75]} />
          <meshBasicMaterial map={map} transparent alphaTest={0.01} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

// Studio ring light: separates the dark jacket from the dark theme.
function RingLight({ ctl }) {
  const tube = useRef()
  useFrame((_, dt) => {
    tube.current.emissiveIntensity = THREE.MathUtils.damp(tube.current.emissiveIntensity, ctl.current.act ? 1.9 : 1.25, 4, dt)
  })
  return (
    <group position={[0, 1.62, -0.75]}>
      <mesh raycast={() => null}>
        <torusGeometry args={[1.42, 0.075, 16, 128]} />
        <meshStandardMaterial color="#1d1d21" metalness={0.9} roughness={0.35} />
      </mesh>
      <mesh position-z={0.05} raycast={() => null}>
        <torusGeometry args={[1.42, 0.045, 16, 128]} />
        <meshStandardMaterial ref={tube} color="#fff1e4" emissive="#ffd9bd" emissiveIntensity={1.25} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- plinth
function Plinth({ ctl }) {
  const light = useRef()
  const profile = useMemo(() => [
    [0, 0], [1.46, 0], [1.5, -0.015], [1.515, -0.05], [1.515, -0.17], [1.48, -0.19], [1.48, -0.225], [1.53, -0.245], [1.56, -0.28], [1.56, -0.46], [1.53, -0.5], [0, -0.5],
  ].map(([x, y]) => new THREE.Vector2(x, y)), [])
  const shadow = useMemo(softDisc, [])
  useFrame((_, dt) => {
    const on = ctl.current.act ? 3.2 : 1.3
    light.current.emissiveIntensity = THREE.MathUtils.damp(light.current.emissiveIntensity, on, 4, dt)
  })
  return (
    <group scale={[1.08, 1, 1.08]}>
      <mesh>
        <latheGeometry args={[profile, 96]} />
        <meshStandardMaterial color="#26262b" metalness={0.95} roughness={0.32} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={-0.207} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.492, 0.014, 8, 128]} />
        <meshStandardMaterial ref={light} color="#ff6a3d" emissive="#ff5a28" emissiveIntensity={1.3} toneMapped={false} />
      </mesh>
      <mesh position-y={-0.505} rotation-x={-Math.PI / 2} scale={[4, 3.7, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- name ring
const FIRST = 'RATNESH'
const LAST = 'RANVE'
const SLOTS = 14

function Letters({ ctl }) {
  const refs = useRef([])
  const items = useMemo(() => {
    const font = new Font(letterData)
    const cache = {}
    const geo = (ch) => {
      if (!cache[ch]) {
        cache[ch] = new TextGeometry(ch, { font, size: 0.34, depth: 0.09, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.012, bevelSegments: 3 })
        cache[ch].center()
      }
      return cache[ch]
    }
    return [...FIRST, ' ', ...LAST].flatMap((ch, slot) => {
      if (ch === ' ') return []
      const last = slot > FIRST.length
      const i = last ? slot - FIRST.length - 1 : slot
      const x = (i - ((last ? LAST : FIRST).length - 1) / 2) * 0.43
      return [{
        ch, slot, last, geometry: geo(ch),
        home: last ? new THREE.Vector3(x, 0.42, 1.55) : new THREE.Vector3(x, 3.42 - x * x * 0.14, 0.35),
        tilt: last ? 0 : -x * 0.24,
        out: new THREE.Vector3(Math.sin(slot * 2.4) * 0.5, 0.5 + (slot % 3) * 0.25, 0.5 + (slot % 2) * 0.4),
      }]
    })
  }, [])
  const mats = useMemo(() => [
    new THREE.MeshStandardMaterial({ color: '#e9e4db', metalness: 0.62, roughness: 0.24 }),
    new THREE.MeshStandardMaterial({ color: '#ff6231', metalness: 0.55, roughness: 0.28 }),
  ], [])
  const turn = useRef(0)

  useFrame((state, delta) => {
    const c = ctl.current
    const dt = Math.min(delta, 1 / 30)
    const t = c.act ? state.clock.elapsedTime - c.t0 : 0
    const up = c.act === 'launch' ? smooth(t, 0.1, 1.5) * (1 - smooth(t, 3.2, 4.2)) : 0
    turn.current += dt * (0.22 + up * 9)

    items.forEach((it, i) => {
      const m = refs.current[i]
      if (!m) return
      const a = turn.current + (it.slot / SLOTS) * Math.PI * 2
      const r = lerp(1.88, 1.2, up)
      const x = Math.sin(a) * r, z = Math.cos(a) * r
      const y = 0.02 + Math.sin(a * 2 + state.clock.elapsedTime) * 0.03 + up * (0.6 + it.slot * 0.2)
      if (c.act !== 'assemble') {
        m.position.set(x, y, z)
        m.rotation.set(0, a, 0)
        return
      }
      const d = i * 0.07
      const k = smooth(t, 0.1 + d, 1.05 + d) * (1 - smooth(t, 3.6 + d * 0.5, 4.4 + d * 0.5))
      const b = Math.sin(k * Math.PI) // flies outwards on its way
      m.position.set(lerp(x, it.home.x, k) + it.out.x * b, lerp(y, it.home.y, k) + it.out.y * b, lerp(z, it.home.z, k) + it.out.z * b)
      // shortest way round to facing front
      const near = Math.atan2(Math.sin(a), Math.cos(a))
      m.rotation.set(b * 1.4, near * (1 - k), it.tilt * k + b * 0.6)
    })
  })
  return items.map((it, i) => (
    <mesh key={it.slot} ref={(el) => (refs.current[i] = el)} geometry={it.geometry} material={mats[it.last ? 1 : 0]} raycast={() => null} />
  ))
}

// ---------------------------------------------------------------- stack balls
const BALLS = [
  { t: 'React', c: '#1479a8' },
  { t: 'Node', c: '#2f7d3b' },
  { t: 'Mongo', c: '#11151c' },
  { t: 'Nginx', c: '#d9481c' },
]

function ballTexture({ t, c }) {
  const cv = document.createElement('canvas')
  cv.width = 1024; cv.height = 512
  const g = cv.getContext('2d')
  g.fillStyle = c
  g.fillRect(0, 0, 1024, 512)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const x of [256, 768]) {
    g.fillStyle = '#f3eee4'
    g.beginPath(); g.arc(x, 256, 104, 0, 7); g.fill()
    g.fillStyle = '#16141a'
    g.font = `800 ${t.length > 4 ? 62 : 70}px Manrope, Arial, sans-serif`
    g.fillText(t, x, 262)
  }
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function Balls({ ctl, onHeader }) {
  const refs = useRef([])
  const hit = useRef([])
  const turn = useRef(0)
  const v = useMemo(() => new THREE.Vector3(), [])
  const mats = useMemo(() => BALLS.map((b) => new THREE.MeshPhysicalMaterial({ map: ballTexture(b), roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05 })), [])

  useFrame((state, delta) => {
    const c = ctl.current
    const dt = Math.min(delta, 1 / 30)
    const time = state.clock.elapsedTime
    const t = c.act ? time - c.t0 : 0
    const up = c.act === 'launch' ? smooth(t, 0.1, 1.5) * (1 - smooth(t, 3.2, 4.2)) : 0
    turn.current -= dt * (0.3 + up * 8)
    let look = null

    BALLS.forEach((_, i) => {
      const m = refs.current[i]
      if (!m) return
      const a = turn.current + (i / 4) * Math.PI * 2
      const r = lerp(1.5, 0.95, up)
      // tilted orbit: low across the chest, high behind the head, never over the face
      v.set(Math.sin(a) * r, 1.8 - Math.cos(a) * 0.98 * (1 - up) + Math.sin(time * 1.1 + i * 1.7) * 0.06 + up * (0.5 + i * 0.25), Math.cos(a) * r)
      m.rotation.set(Math.sin(time * 0.6 + i) * 0.15, Math.sin(time * 0.7 + i * 2) * 0.35 + up * time * 6, 0)

      if (c.act === 'header' && (c.only == null || c.only === i)) {
        const q = (t - 0.15 - (c.only == null ? i * 0.95 : 0)) / 0.7 // 0→1 falls to the head, 1→2 returns
        if (q > 0 && q < 2) {
          const k = q < 1 ? q : 2 - q
          v.lerp(HEAD_TOP, k)
          v.y += 4 * k * (1 - k) * 0.55
          m.rotation.x += q * Math.PI * 2
          if (q < 1.25) look = [clamp(v.x * 0.35, -0.5, 0.5), -0.24]
          if (q >= 1 && hit.current[i] !== c.t0) { hit.current[i] = c.t0; c.kick = 5.5 }
        }
      }
      m.position.copy(v)
    })

    if (c.act === 'assemble') look = t < 1.9 ? [0, -0.24] : t < 3.1 ? [0, 0.2] : null
    if (c.act === 'launch') look = t < 2.4 ? [Math.sin(t * 6) * 0.12, -0.26] : null
    c.look = look
    if (c.act && t > DURATIONS[c.act]) { c.act = null; c.only = null }
  })

  return BALLS.map((b, i) => (
    <mesh
      key={b.t}
      ref={(el) => (refs.current[i] = el)}
      material={mats[i]}
      onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onHeader(i) }}
    >
      <sphereGeometry args={[0.215, 40, 28]} />
    </mesh>
  ))
}

// ---------------------------------------------------------------- camera
// Fits the stage to any aspect ratio, with a little parallax.
function Rig({ ctl }) {
  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const half = Math.tan((camera.fov * Math.PI) / 360)
    const d = Math.max(2.4 / half, 2.28 / (half * (size.width / size.height))) + 0.3
    const c = ctl.current
    camera.position.x = THREE.MathUtils.damp(camera.position.x, c.idle ? 0 : c.nx * 0.35, 3, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.9 - (c.idle ? 0 : c.ny * 0.2), 3, dt)
    camera.position.z = d
    camera.lookAt(0, 1.44, 0)
  })
  return null
}

export default function HeroScene({ ctl, active, onReady, onHeader }) {
  const max = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 1.75)
  const [dpr, setDpr] = useState(max)
  const [warm, setWarm] = useState(false)
  const clock = useRef(null)
  const onWarm = useCallback(() => {
    ctl.current.now = () => clock.current.elapsedTime
    setWarm(true)
    onReady()
  }, [ctl, onReady])
  return (
    <Canvas
      frameloop={active && warm ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 1.9, 10], fov: 28, near: 1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      onCreated={(s) => { clock.current = s.clock }}
    >
      {/* sheds resolution before it ever drops frames */}
      <PerformanceMonitor onDecline={() => setDpr((v) => Math.max(0.85, v - 0.3))} />
      <Rig ctl={ctl} />
      <Suspense fallback={null}>
        <Environment files="/hdri/studio.hdr" environmentIntensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={1.4} />
        <directionalLight position={[-5, 2, -3]} intensity={1.2} color="#8b7dff" />
        <RingLight ctl={ctl} />
        <Portrait ctl={ctl} />
        <Plinth ctl={ctl} />
        <Letters ctl={ctl} />
        <Balls ctl={ctl} onHeader={onHeader} />
        <Warmup active={active} onReady={onWarm} />
      </Suspense>
    </Canvas>
  )
}
