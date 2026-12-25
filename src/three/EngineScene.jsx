import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Stage } from './stage'

// A machined engine that comes apart into six pieces, one per service.
// ctl: { p } scroll progress, { nx, ny } pointer. All parts share one axis (local z).

const { damp, lerp, smoothstep, clamp } = THREE.MathUtils
const SPAN = [0.16, 0.92] // same as in Services.jsx: the part of the scroll that visits the six pieces
const FACE = [0.02, 0.62, 0.45, 0.55, 0.6, 0.6] // how far each piece turns towards you
const SLOT = [2, 0, 1, 3, 4, 5] // service index → place along the axis, front to back

const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg).rotateX(Math.PI / 2)
const ringOf = (n, make) => mergeGeometries(Array.from({ length: n }, (_, i) => make(i, (i / n) * Math.PI * 2)))
const tube = (ro, ri, z0, z1, b = 0.02) => lathe([[ri, z0], [ro - b, z0], [ro, z0 + b], [ro, z1 - b], [ro - b, z1], [ri + b, z1], [ri, z1 - b], [ri, z0]])

function gear(teeth, r, depth) {
  const s = new THREE.Shape()
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    ;[[0, r], [0.22, r], [0.32, r + 0.12], [0.62, r + 0.12], [0.72, r]].forEach(([f, rr], j) => {
      const x = Math.cos(a + f * step) * rr, y = Math.sin(a + f * step) * rr
      i || j ? s.lineTo(x, y) : s.moveTo(x, y)
    })
  }
  s.closePath()
  const hole = new THREE.Path().absarc(0, 0, r - 0.3, 0, Math.PI * 2, true)
  s.holes.push(hole)
  return new THREE.ExtrudeGeometry(s, { depth, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 2, curveSegments: 64 }).translate(0, 0, -depth / 2)
}

function dialTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')
  g.fillStyle = '#101015'; g.fillRect(0, 0, 1024, 1024)
  g.translate(512, 512)
  for (let i = 0; i <= 60; i++) {
    const a = (-225 + i * 4.5) * (Math.PI / 180), big = i % 10 === 0
    g.strokeStyle = i >= 48 ? '#ff6a3d' : '#f2efe9'
    g.lineWidth = big ? 11 : 4
    g.beginPath()
    g.moveTo(Math.cos(a) * 440, Math.sin(a) * 440)
    g.lineTo(Math.cos(a) * (big ? 372 : 404), Math.sin(a) * (big ? 372 : 404))
    g.stroke()
  }
  g.lineWidth = 20; g.lineCap = 'round'
  g.strokeStyle = '#2b2b33'; g.beginPath(); g.arc(0, 0, 318, -Math.PI * 1.25, Math.PI * 0.25); g.stroke()
  g.strokeStyle = '#8b7dff'; g.beginPath(); g.arc(0, 0, 318, -Math.PI * 1.25, -Math.PI * 0.32); g.stroke()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function usePieces() {
  const kit = useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 1, roughness: 0.26 })
    const dark = new THREE.MeshStandardMaterial({ color: '#4a4a54', metalness: 0.85, roughness: 0.4 })
    const orange = new THREE.MeshStandardMaterial({ color: '#f2622f', metalness: 0.7, roughness: 0.3 })
    const brass = new THREE.MeshStandardMaterial({ color: '#d9a864', metalness: 1, roughness: 0.25 })
    const violet = new THREE.MeshStandardMaterial({ color: '#6a59f2', metalness: 0.6, roughness: 0.3 })
    const dial = new THREE.MeshStandardMaterial({ map: dialTexture(), roughness: 0.5, metalness: 0.1 })
    const glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.03, metalness: 0, clearcoat: 1, depthWrite: false })

    const fins = [[0.72, -0.4], [1.0, -0.4]]
    for (let i = 0; i < 7; i++) { const z = -0.36 + i * 0.105; fins.push([1.24, z], [1.24, z + 0.045], [1.05, z + 0.055], [1.05, z + 0.095]) }
    fins.push([1.0, 0.4], [0.72, 0.4], [0.72, -0.4])

    const blade = (_, a) => {
      const g = new THREE.BoxGeometry(0.3, 0.66, 0.035, 3, 8, 1)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) + 0.33, tw = 1.05 - y * 0.75, x = p.getX(i) * (0.75 + y * 0.5), z = p.getZ(i)
        p.setXYZ(i, x * Math.cos(tw) - z * Math.sin(tw), y + 0.24, x * Math.sin(tw) + z * Math.cos(tw))
      }
      g.computeVertexNormals()
      return g.rotateZ(a)
    }
    const pin = (r, rad, len) => (_, a) => new THREE.CylinderGeometry(rad, rad, len, 20).rotateX(Math.PI / 2).translate(Math.cos(a) * r, Math.sin(a) * r, 0)
    const bolt = (_, a) => mergeGeometries([
      new THREE.CylinderGeometry(0.115, 0.115, 0.1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.17),
      new THREE.CylinderGeometry(0.15, 0.15, 0.025, 28).rotateX(Math.PI / 2).translate(0, 0, 0.11),
      new THREE.CylinderGeometry(0.055, 0.055, 0.6, 16).rotateX(Math.PI / 2).translate(0, 0, -0.1),
    ]).translate(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0)

    return [
      // full-stack: the finned housing everything sits in
      [[lathe(fins), dark], [tube(1.07, 0.7, 0.36, 0.46), steel], [tube(1.07, 0.7, -0.46, -0.36), steel], [tube(0.73, 0.68, -0.38, 0.38, 0.005), orange]],
      // dashboards: an instrument dial
      [[tube(1.12, 0.96, -0.12, 0.14), steel], [new THREE.CircleGeometry(0.98, 72), dial], [new THREE.CylinderGeometry(0.075, 0.075, 0.1, 32).rotateX(Math.PI / 2), steel], [new THREE.CircleGeometry(0.97, 72).translate(0, 0, 0.12), glass], [new THREE.CylinderGeometry(1, 1, 0.04, 72).rotateX(Math.PI / 2).translate(0, 0, -0.03), dark]],
      // shops and food: the drive gear
      [[gear(32, 1.08, 0.16), brass], [tube(0.86, 0.72, -0.14, 0.14), steel], [ringOf(12, pin(0.94, 0.035, 0.24)), dark]],
      // integrations: a connector ring
      [[tube(1.08, 0.6, -0.1, 0.06), dark], [ringOf(16, pin(0.86, 0.045, 0.42)), brass], [ringOf(8, pin(0.68, 0.028, 0.34)), brass], [tube(1.14, 1.06, -0.12, 0.1), violet]],
      // deployment: the rotor that keeps running
      [[ringOf(11, blade), steel], [lathe([[0, 0.34], [0.12, 0.3], [0.22, 0.16], [0.27, 0], [0.27, -0.16], [0, -0.16]], 48), orange], [tube(1.06, 0.95, -0.16, 0.16), dark]],
      // fixes: back plate and its bolts
      [[tube(1.14, 0.34, -0.09, 0.06), steel], [ringOf(6, bolt), dark], [tube(0.42, 0.28, -0.14, 0.12), orange]],
    ]
  }, [])
  useEffect(() => () => kit.flat().forEach(([g, m]) => { g.dispose(); m.map?.dispose(); m.dispose() }), [kit])
  return kit
}

function Engine({ ctl }) {
  const kit = usePieces()
  const root = useRef()
  const parts = useRef([])
  const needle = useRef()
  const s = useRef({ p: 0, spin: 0 })

  useFrame(({ camera, size, clock }, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const c = ctl.current
    const v = s.current
    v.p = damp(v.p, c.p, 6, dt)
    const t = clock.elapsedTime
    const open = smoothstep(v.p, 0.03, SPAN[0]) * (1 - smoothstep(v.p, SPAN[1], 0.99))

    // which piece is being shown, resting on each one
    const raw = clamp((v.p - SPAN[0]) / (SPAN[1] - SPAN[0]), 0, 1) * 6 - 0.5
    const i0 = clamp(Math.floor(raw), 0, 5), i1 = Math.min(i0 + 1, 5)
    const f = raw < 0 ? 0 : smoothstep(raw - i0, 0.25, 0.75)
    const at = lerp(2.5, lerp(SLOT[i0], SLOT[i1], f), open)

    const narrow = size.width < 768
    parts.current.forEach((g, i) => {
      const d = SLOT[i] - at
      const near = Math.max(0, 1 - Math.abs(d)) * open
      const closed = (2.5 - SLOT[i]) * 0.3
      // a clear gap around the piece in focus; the ones already shown close up again,
      // which keeps them clear of the text
      const far = Math.max(0, Math.abs(d) - 1) * (d < 0 ? 0.2 : 0.6)
      const wide = -Math.sign(d) * (Math.min(1, Math.abs(d)) * 1.2 + far)
      g.position.z = lerp(closed, wide, open)
      // the piece in focus turns to face you
      g.rotation.y = near * FACE[i]
      g.rotation.x = -near * 0.12
      g.scale.setScalar(1 + near * 0.12)
    })
    v.spin += dt * (0.5 + open * 2)
    parts.current[4].children[0].rotation.z = v.spin
    parts.current[4].children[1].rotation.z = v.spin
    parts.current[2].children[0].rotation.z = -v.spin * 0.12 + v.p * 3
    needle.current.rotation.z = -0.9 + Math.sin(t * 0.9) * 0.18 + smoothstep(v.p, 0, 0.4) * -0.6
    root.current.rotation.set(0.24 + c.ny * 0.08, -0.92 + c.nx * 0.16 + (1 - open) * Math.sin(t * 0.3) * 0.1, 0)
    root.current.position.y = Math.sin(t * 0.7) * 0.03

    const aspect = size.width / size.height
    const half = Math.tan((camera.fov * Math.PI) / 360)
    camera.position.set(0, 0, narrow ? Math.max(1.95 / (half * aspect), 3.3 / half) : Math.max(2.05 / half, 3.5 / (half * aspect)))
    camera.lookAt(0, 0, 0)
    // text sits on the left on wide screens, underneath on phones
    camera.setViewOffset(size.width, size.height, narrow ? 0 : -size.width * 0.19, narrow ? size.height * 0.07 : 0, size.width, size.height)
  })

  return (
    <group ref={root}>
      {kit.map((meshes, i) => (
        <group key={i} ref={(el) => (parts.current[i] = el)}>
          {meshes.map(([g, m], j) => <mesh key={j} geometry={g} material={m} />)}
          {i === 1 && (
            <group ref={needle} position-z={0.045}>
              <mesh position-y={0.3}><boxGeometry args={[0.035, 0.78, 0.02]} /><meshStandardMaterial color="#ff6a3d" roughness={0.4} /></mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  )
}

export default function EngineScene({ ctl, active }) {
  return (
    <Stage active={active} env={1} camera={{ position: [0, 0, 9], fov: 30, near: 0.5, far: 40 }}>
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-6, -1, 2]} intensity={1.1} color="#8b7dff" />
      <Engine ctl={ctl} />
    </Stage>
  )
}
