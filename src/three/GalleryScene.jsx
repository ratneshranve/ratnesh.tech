import { Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { useBitmaps, StageHint, Warmup } from './stage'

// ---------------------------------------------------------------------------
// Curved gallery: each project is a phone (the app) in front of a tablet (the
// admin panel). `ctl` is a mutable ref shared with FeaturedWork.jsx:
//   p         scroll progress 0..1        nx, ny  pointer (-1..1)
//   spin,vel  drag rotation of the front device    drag  currently dragging
//   open      index being opened: the camera dives into that phone's screen
// ---------------------------------------------------------------------------

const { damp, lerp } = THREE.MathUtils
const RADIUS = 6.6
const STEP = 0.74
const PHONE = [1.18, 2.5, 0.17]
const TABLET = [3.3, 2.26, 0.2]

function roundedRect(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
const body = (w, h, r) => {
  const b = 0.018, d = 0.055
  const g = new THREE.ExtrudeGeometry(roundedRect(w - b * 2, h - b * 2, r - b), { depth: d, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 14 })
  return g.translate(0, 0, -d / 2)
}
const face = (w, h, r) => {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 14)
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

function useParts() {
  return useMemo(() => {
    const [pw, ph, pr] = PHONE, [tw, th, tr] = TABLET
    return {
      phone: body(pw, ph, pr), phoneGlass: face(pw - 0.03, ph - 0.03, pr - 0.015), phoneScreen: face(pw - 0.09, ph - 0.09, pr - 0.045),
      tablet: body(tw, th, tr), tabletGlass: face(tw - 0.03, th - 0.03, tr - 0.015), tabletScreen: face(tw - 0.19, th - 0.19, tr - 0.095),
      island: face(0.3, 0.085, 0.0424), bump: body(0.52, 0.56, 0.13), lens: new THREE.CylinderGeometry(0.1, 0.105, 0.05, 32).rotateX(Math.PI / 2),
      eye: new THREE.CircleGeometry(0.062, 32), button: new THREE.BoxGeometry(0.018, 0.24, 0.032),
      metal: new THREE.MeshStandardMaterial({ color: '#8d8a88', metalness: 1, roughness: 0.27 }),
      back: new THREE.MeshPhysicalMaterial({ color: '#26262b', metalness: 0.4, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
      glass: new THREE.MeshStandardMaterial({ color: '#050507', metalness: 0, roughness: 0.12 }),
      lensGlass: new THREE.MeshPhysicalMaterial({ color: '#0a0d18', metalness: 0.6, roughness: 0.06, clearcoat: 1 }),
    }
  }, [])
}

// lit pixels with real reflections of the studio on top
const screenMaterial = (map) => new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: map, roughness: 0.16, metalness: 0, envMapIntensity: 0.55, toneMapped: false })

function Phone({ parts, screen }) {
  return (
    <>
      <mesh geometry={parts.phone} material={parts.metal} />
      <mesh geometry={parts.phoneGlass} material={parts.glass} position-z={0.0475} />
      <mesh geometry={parts.phoneScreen} material={screen} position-z={0.049} />
      <mesh geometry={parts.island} material={parts.glass} position={[0, PHONE[1] / 2 - 0.135, 0.0505]} />
      <mesh geometry={parts.phoneGlass} material={parts.back} position-z={-0.0475} rotation-y={Math.PI} />
      <mesh geometry={parts.bump} material={parts.back} position={[0.27, 0.9, -0.056]} />
      {[[0.38, 1.03], [0.38, 0.77], [0.15, 0.9]].map(([x, y]) => (
        <group key={y + x} position={[x, y, -0.115]}>
          <mesh geometry={parts.lens} material={parts.metal} />
          <mesh geometry={parts.eye} material={parts.lensGlass} position-z={-0.027} rotation-y={Math.PI} />
        </group>
      ))}
      <mesh geometry={parts.button} material={parts.metal} position={[PHONE[0] / 2 + 0.004, 0.35, 0]} />
      <mesh geometry={parts.button} material={parts.metal} position={[-PHONE[0] / 2 - 0.004, 0.5, 0]} />
    </>
  )
}

function Gallery({ items, ctl, onPick }) {
  const parts = useParts()
  const phoneTex = useBitmaps(items.map((p) => `/images/work/${p.slug}-phone.webp`))
  const adminTex = useBitmaps(items.map((p) => `/images/work/${p.slug}-admin.webp`))
  const mats = useMemo(() => {
    ;[...phoneTex, ...adminTex].forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8 })
    return items.map((_, i) => [screenMaterial(phoneTex[i]), screenMaterial(adminTex[i])])
  }, [items, phoneTex, adminTex])
  const groups = useRef([])
  const phones = useRef([])
  const tablets = useRef([])
  const glow = useRef()
  const rim = useRef()
  const hues = useMemo(() => items.map((p) => new THREE.Color(p.hue[0])), [items])
  const s = useRef({ p: 0, dive: 0, target: new THREE.Vector3(), look: new THREE.Vector3(), from: new THREE.Vector3() })

  useFrame(({ camera, size, clock }, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const c = ctl.current
    const v = s.current
    const t = clock.elapsedTime
    v.p = damp(v.p, c.p, 7, dt)

    // rest on each project for a moment, then swing to the next
    const raw = v.p * (items.length - 1)
    const base = Math.min(Math.floor(raw), items.length - 1)
    const at = base + THREE.MathUtils.smootherstep(raw - base, 0.18, 0.82)
    const front = Math.round(at)

    if (!c.drag) { // drag spin settles back on the nearest full turn
      c.vel += (Math.round(c.spin / (Math.PI * 2)) * Math.PI * 2 - c.spin) * 14 * dt
      c.vel *= Math.exp(-3.4 * dt)
      c.spin += c.vel * dt
    }

    // the canvas fills the screen; the devices sit in the band between the texts
    const aspect = size.width / size.height
    const [bandTop, bandBottom] = size.width < 768 ? [0.2, 0.26] : [0.16, 0.19]
    const band = 1 - bandTop - bandBottom
    const narrow = aspect / band < 1.05
    const spread = narrow ? 0.92 : 1
    items.forEach((_, i) => {
      const g = groups.current[i]
      const o = i - at
      const near = Math.max(0, 1 - Math.abs(o))
      const a = o * STEP * spread
      g.visible = Math.abs(o) < 2.6
      if (!g.visible) return
      g.position.set(Math.sin(a) * RADIUS, Math.sin(t * 0.8 + i) * 0.035, (Math.cos(a) - 1) * RADIUS)
      const mine = i === front && c.open < 0
      g.rotation.set(mine ? c.ny * 0.07 * near : 0, a * 1.25 + c.nx * 0.16 * near, 0)
      // the pair closes up at the sides and opens out in the middle
      const ph = phones.current[i], tb = tablets.current[i]
      ph.position.set(lerp(0.25, narrow ? 0.42 : 1.45, near), lerp(0, narrow ? -0.55 : -0.08, near), lerp(0.2, 0.75, near))
      ph.rotation.y = lerp(o > 0 ? 1.1 : -1.1, -0.16, near) + (i === front ? c.spin : 0)
      tb.position.set(lerp(0, narrow ? -0.1 : -0.75, near), lerp(0, narrow ? 0.72 : 0.1, near), lerp(-0.1, -0.15, near))
      tb.rotation.y = lerp(0, 0.2, near)
      tb.scale.setScalar(narrow ? 0.82 : 1)
      if (c.open === i) { ph.rotation.y = damp(ph.rotation.y, 0, 100, dt) * (1 - v.dive); g.rotation.y *= 1 - v.dive; g.rotation.x = 0 }
    })
    rim.current.color.lerp(hues[front], 1 - Math.exp(-4 * dt))
    glow.current.color.copy(rim.current.color)

    // camera: fit any aspect ratio, light parallax, or dive into a phone
    const half = Math.tan((camera.fov * Math.PI) / 360)
    const z = Math.max(2.05 / (half * band), (narrow ? 1.72 : 3.1) / (half * aspect))
    v.target.set(c.nx * 0.3, 0.1 - c.ny * 0.15, z)
    v.look.set(0, 0, 0)
    if (c.open >= 0) {
      v.dive = Math.min(1, v.dive + dt / 0.85)
      const k = v.dive * v.dive * (3 - 2 * v.dive)
      phones.current[c.open].getWorldPosition(v.from)
      v.look.lerp(v.from, k)
      v.from.z += 0.75
      v.target.lerp(v.from, k)
      camera.position.copy(v.target)
    } else {
      camera.position.x = damp(camera.position.x, v.target.x, 4, dt)
      camera.position.y = damp(camera.position.y, v.target.y, 4, dt)
      camera.position.z = z
    }
    camera.lookAt(v.look)
    camera.setViewOffset(size.width, size.height, 0, ((bandBottom - bandTop) / 2) * size.height * (1 - v.dive), size.width, size.height)
  })

  return (
    <>
      <pointLight ref={rim} position={[0, 2.4, -2.2]} intensity={60} color={items[0].hue[0]} />
      <mesh position={[0, 0, -3.4]} scale={[13, 8, 1]} raycast={() => null} renderOrder={-1}>
        <planeGeometry />
        <Glow mat={glow} color={items[0].hue[0]} />
      </mesh>
      {items.map((p, i) => (
        <group
          key={p.slug}
          ref={(el) => (groups.current[i] = el)}
          onClick={(e) => { e.stopPropagation(); if (e.delta < 7) onPick(i) }}
          onPointerOver={() => { document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { document.body.style.cursor = '' }}
        >
          <group ref={(el) => (tablets.current[i] = el)}>
            <mesh geometry={parts.tablet} material={parts.metal} />
            <mesh geometry={parts.tabletGlass} material={parts.glass} position-z={0.0475} />
            <mesh geometry={parts.tabletScreen} material={mats[i][1]} position-z={0.049} />
            <mesh geometry={parts.tabletGlass} material={parts.back} position-z={-0.0475} rotation-y={Math.PI} />
          </group>
          <group ref={(el) => (phones.current[i] = el)}>
            <Phone parts={parts} screen={mats[i][0]} />
          </group>
        </group>
      ))}
    </>
  )
}

function Glow({ mat, color }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let i = 0; i <= 8; i++) r.addColorStop(i / 8, `rgba(255,255,255,${(1 - i / 8) ** 2})`)
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  return <meshBasicMaterial ref={mat} map={map} color={color} transparent opacity={0.42} depthWrite={false} toneMapped={false} />
}

export default function GalleryScene({ items, ctl, active, onPick }) {
  const max = Math.min(window.devicePixelRatio || 1, 1.6)
  const [dpr, setDpr] = useState(max)
  const [warm, setWarm] = useState(false)
  const onWarm = useCallback(() => setWarm(true), [])
  return (
    <>
    {!warm && <StageHint />}
    <Canvas
      frameloop={active && warm ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 0.1, 9], fov: 30, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y', opacity: warm ? 1 : 0, transition: 'opacity .5s' }}
    >
      <PerformanceMonitor onDecline={() => setDpr((v) => Math.max(0.85, v - 0.3))} />
      <Suspense fallback={null}>
        <Environment files="/hdri/studio.hdr" environmentIntensity={1} />
        <directionalLight position={[3, 5, 6]} intensity={1.1} />
        <Gallery items={items} ctl={ctl} onPick={onPick} />
        <Warmup active={active} onReady={onWarm} />
      </Suspense>
    </Canvas>
    </>
  )
}
