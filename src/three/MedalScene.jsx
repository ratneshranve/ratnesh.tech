import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage } from './stage'

// Engraved medals on ribbons, hung from a steel rail. They swing with scrolling
// and touch, and turn over when picked. ctl: { v } scroll speed, { pick } index.

const RAD = 0.72
const DROP = 1.55 // rail to medal centre
const METALS = [['#c98a5a', '#8c3f22'], ['#c6c9d0', '#4a3fb8'], ['#d3ae6c', '#1d6b52'], ['#b9bdc6', '#1f5f86'], ['#a98a78', '#8a5a14']]

function wrap(g, text, max) {
  const lines = ['']
  text.split(' ').forEach((w) => {
    const next = `${lines[lines.length - 1]} ${w}`.trim()
    if (g.measureText(next).width > max && lines[lines.length - 1]) lines.push(w)
    else lines[lines.length - 1] = next
  })
  return lines
}
function ringText(g, text, r) {
  const total = g.measureText(text).width / r
  let a = -Math.PI / 2 - total / 2
  for (const ch of text) {
    const w = g.measureText(ch).width / r
    a += w / 2
    g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, 0); g.restore()
    a += w / 2
  }
}

// White = raised, black = cut into the metal. Also used to darken the cuts.
function engraving(a, back) {
  const c = document.createElement('canvas')
  c.width = c.height = 768
  const g = c.getContext('2d')
  g.fillStyle = '#fff'; g.fillRect(0, 0, 768, 768)
  g.translate(384, 384)
  g.fillStyle = g.strokeStyle = '#120d0a'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.lineWidth = 5
  g.beginPath(); g.arc(0, 0, 344, 0, Math.PI * 2); g.stroke()
  g.lineWidth = 3
  g.beginPath(); g.arc(0, 0, 262, 0, Math.PI * 2); g.stroke()
  g.font = '700 40px "JetBrains Mono", monospace'
  ringText(g, a.tag.toUpperCase(), 304)
  g.save(); g.rotate(Math.PI); ringText(g, '•  •  •', 304); g.restore()
  const body = back ? a.text : a.title
  let px = back ? 54 : 104
  let lines
  do { px -= 2; g.font = `${back ? 600 : 800} ${px}px Manrope, sans-serif`; lines = wrap(g, body, back ? 400 : 420) } while (lines.some((l) => g.measureText(l).width > 430) || lines.length * px > 300)
  const lh = px * 1.15
  const top = -((lines.length - 1) * lh) / 2 - (back ? 0 : 28)
  lines.forEach((l, i) => g.fillText(l, 0, top + i * lh))
  if (!back) {
    let s = 48
    do { s -= 2; g.font = `600 ${s}px Manrope, sans-serif` } while (g.measureText(a.sub).width > 420)
    g.fillText(a.sub, 0, top + lines.length * lh + 8)
  }
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

function Medals({ items, ctl, onPick }) {
  const rows = useRef([])
  const discs = useRef([])
  const rails = useRef([])
  const sw = useRef(items.map(() => ({ x: 0, vx: 0, z: 0, vz: 0, y: 0, vy: 0 })))
  const kit = useMemo(() => {
    const prof = [[0, -0.05], [RAD - 0.03, -0.05], [RAD, -0.03], [RAD, 0.03], [RAD - 0.03, 0.05], [RAD - 0.07, 0.05], [RAD - 0.085, 0.034], [0, 0.034]].map(([r, z]) => new THREE.Vector2(r, z))
    const rib = new THREE.PlaneGeometry(0.42, DROP - RAD - 0.1, 1, 12)
    const p = rib.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getY(i) + 0.4) * 5) * 0.012)
    rib.computeVertexNormals()
    const stripe = document.createElement('canvas')
    stripe.width = 64; stripe.height = 64
    const g = stripe.getContext('2d')
    g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64)
    g.fillStyle = '#d8d8d8'; for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 64, 1) // weave
    g.fillStyle = '#222'; g.fillRect(8, 0, 5, 64); g.fillRect(51, 0, 5, 64)
    const weave = new THREE.CanvasTexture(stripe)
    weave.wrapT = THREE.RepeatWrapping; weave.repeat.y = 3; weave.colorSpace = THREE.SRGBColorSpace
    return {
      coin: new THREE.LatheGeometry(prof, 96).rotateX(Math.PI / 2), face: new THREE.CircleGeometry(RAD - 0.085, 80), rib,
      loop: new THREE.TorusGeometry(0.1, 0.022, 12, 36), clasp: new THREE.CylinderGeometry(0.035, 0.035, 0.5, 16).rotateZ(Math.PI / 2),
      steel: new THREE.MeshStandardMaterial({ color: '#c4c7ce', metalness: 1, roughness: 0.28 }),
      sets: items.map((a, i) => {
        const [metal, cloth] = METALS[i % METALS.length]
        const face = (back) => { const t = engraving(a, back); return new THREE.MeshStandardMaterial({ color: metal, metalness: 0.92, roughness: 0.34, bumpMap: t, bumpScale: 1.4, map: t }) }
        return { metal: new THREE.MeshStandardMaterial({ color: metal, metalness: 1, roughness: 0.27 }), front: face(false), back: face(true), cloth: new THREE.MeshStandardMaterial({ color: cloth, map: weave, roughness: 0.85, side: THREE.DoubleSide }) }
      }),
    }
  }, [items])
  useEffect(() => () => {
    ;[kit.coin, kit.face, kit.rib, kit.loop, kit.clasp, kit.steel].forEach((x) => x.dispose())
    kit.sets.forEach((s) => Object.values(s).forEach((m) => { m.map?.dispose(); m.dispose() }))
  }, [kit])

  useFrame(({ camera, size, clock }, delta) => {
    const dt = Math.min(delta, 1 / 40)
    const c = ctl.current
    const aspect = size.width / size.height
    const narrow = aspect < 1.1
    const half = Math.tan((camera.fov * Math.PI) / 360)
    const [w, h] = narrow ? [2.65, 2.65] : [4.75, 1.45]
    camera.position.set(0, 0, Math.max(h / half, w / (half * aspect)))
    c.v *= Math.exp(-5 * dt)
    items.forEach((_, i) => {
      const s = sw.current[i]
      // pendulum on two axes, plus a sprung turn-over
      s.vx += (-s.x * 24 - s.vx * 1.5 + c.v * (0.9 + i * 0.06) + Math.sin(clock.elapsedTime * 0.9 + i) * 0.12) * dt
      s.vz += (-s.z * 24 - s.vz * 1.5 + Math.cos(clock.elapsedTime * 0.7 + i * 2) * 0.12) * dt
      s.x = THREE.MathUtils.clamp(s.x + s.vx * dt, -0.6, 0.6)
      s.z = THREE.MathUtils.clamp(s.z + s.vz * dt, -0.6, 0.6)
      const turn = (c.turns[i] || 0) * Math.PI
      s.vy += ((turn - s.y) * 46 - s.vy * 7.5) * dt
      s.y += s.vy * dt
      const g = rows.current[i]
      if (narrow) g.position.set(i < 3 ? (i - 1) * 1.72 : (i - 3.5) * 1.72, i < 3 ? 2.35 : -0.25, 0)
      else g.position.set((i - 2) * 1.86, 1.22, 0)
      g.rotation.set(s.x, 0, s.z)
      discs.current[i].rotation.y = s.y
      const k = c.pick === i ? 1.08 : 1
      discs.current[i].scale.setScalar(THREE.MathUtils.damp(discs.current[i].scale.x, k, 8, dt))
    })
    rails.current[0].position.y = narrow ? 2.35 : 1.22
    rails.current[1].position.y = -0.25
    rails.current[1].visible = narrow
  })

  return (
    <>
      {[0, 1].map((n) => (
        <mesh key={n} ref={(el) => (rails.current[n] = el)} rotation-z={Math.PI / 2} material={kit.steel}>
          <cylinderGeometry args={[0.045, 0.045, 30, 24]} />
        </mesh>
      ))}
      {items.map((a, i) => {
        const m = kit.sets[i]
        return (
          <group
            key={a.title} ref={(el) => (rows.current[i] = el)}
            onClick={(e) => { e.stopPropagation(); if (e.delta < 7) { sw.current[i].vz += e.point.x > rows.current[i].position.x ? -1.6 : 1.6; onPick(i) } }}
            onPointerOver={(e) => { sw.current[i].vz += THREE.MathUtils.clamp((e.nativeEvent.movementX || 0) * 0.08, -1.6, 1.6); document.body.style.cursor = 'pointer' }}
            onPointerOut={() => { document.body.style.cursor = '' }}
          >
            <mesh geometry={kit.rib} material={m.cloth} position-y={-(DROP - RAD - 0.1) / 2} />
            <mesh geometry={kit.clasp} material={m.metal} position-y={-(DROP - RAD - 0.12)} />
            <group ref={(el) => (discs.current[i] = el)} position-y={-DROP}>
              <mesh geometry={kit.loop} material={m.metal} position-y={RAD + 0.06} rotation-y={Math.PI / 2} />
              <mesh geometry={kit.coin} material={m.metal} />
              <mesh geometry={kit.face} material={m.front} position-z={0.0352} />
              <mesh geometry={kit.face} material={m.back} position-z={-0.0505} rotation-y={Math.PI} />
            </group>
          </group>
        )
      })}
    </>
  )
}

export default function MedalScene({ items, ctl, active, onPick }) {
  useEffect(() => () => { document.body.style.cursor = '' }, [])
  return (
    <Stage active={active} env={1.05} camera={{ position: [0, 0, 9], fov: 28, near: 0.5, far: 60 }}>
      <directionalLight position={[-3, 5, 6]} intensity={1.8} />
      <Medals items={items} ctl={ctl} onPick={onPick} />
    </Stage>
  )
}
