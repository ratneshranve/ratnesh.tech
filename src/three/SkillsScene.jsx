import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as CANNON from 'cannon-es'
import { StageHint, Warmup } from './stage'

// ---------------------------------------------------------------------------
// The toolkit as real blocks: they fall, stack, and can be grabbed and thrown.
// Physics is cannon-es. `api` is a ref the section uses: api.current.sort / shake / hop.
// `over` is how many px the canvas reaches up behind the heading, as headroom.
// ---------------------------------------------------------------------------

const H = 0.62 // block height and depth
const DEPTH = 1.25 // half depth of the play area
const CELL = 128 // label height in the atlas, px
const clamp = THREE.MathUtils.clamp

const FINISH = {
  Frontend: { color: '#f0602f', metalness: 0.25, roughness: 0.32, ink: '#fff6ef' },
  Backend: { color: '#2b2b33', metalness: 0.6, roughness: 0.36, ink: '#ffffff' },
  Database: { color: '#e9e2d3', metalness: 0, roughness: 0.55, ink: '#1a181c' },
  DevOps: { color: '#c3c6cd', metalness: 0.35, roughness: 0.3, ink: '#16151a' },
  Integrations: { color: '#6a59f2', metalness: 0.25, roughness: 0.28, ink: '#ffffff' },
}

// All labels share one texture. Returns it plus each label's size and position.
function buildLabels(blocks) {
  const c = document.createElement('canvas')
  const rows = Math.ceil(blocks.length / 2)
  c.width = 1536
  c.height = rows * CELL
  const g = c.getContext('2d')
  g.font = '700 62px Manrope, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const out = blocks.map((b, i) => {
    const tw = Math.min(g.measureText(b.label).width, 760)
    const cx = (i % 2) * 768 + 384
    const cy = Math.floor(i / 2) * CELL + CELL / 2
    g.fillStyle = FINISH[b.group].ink
    g.fillText(b.label, cx, cy + 4, 760)
    return { tw, u0: (cx - tw / 2) / c.width, u1: (cx + tw / 2) / c.width, v0: 1 - (cy + CELL / 2) / c.height, v1: 1 - (cy - CELL / 2) / c.height }
  })
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return { map, labels: out }
}

// The same label on all four long sides, so every block reads however it lands.
function labelGeometry(l, w) {
  const pos = [], uv = [], nor = [], idx = []
  const hw = w / 2, hh = H / 2, d = H / 2 + 0.002
  for (let s = 0; s < 4; s++) {
    const a = (s * Math.PI) / 2, cos = Math.cos(a), sin = Math.sin(a)
    ;[[-hw, -hh, l.u0, l.v0], [hw, -hh, l.u1, l.v0], [hw, hh, l.u1, l.v1], [-hw, hh, l.u0, l.v1]].forEach(([x, y, u, v]) => {
      pos.push(x, y * cos + d * sin, d * cos - y * sin)
      nor.push(0, sin, cos)
      uv.push(u, v)
    })
    const n = s * 4
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

function Blocks({ blocks, api, active, over, onReady }) {
  const { camera, size, gl } = useThree()
  const meshes = useRef([])
  const st = useRef(null)
  const live = useRef(active)
  live.current = active

  const parts = useMemo(() => {
    const { map, labels } = buildLabels(blocks)
    const mats = Object.fromEntries(Object.entries(FINISH).map(([k, { ink, ...m }]) => [k, new THREE.MeshStandardMaterial(m)]))
    const text = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.45, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2 })
    const list = blocks.map((b, i) => {
      const tw = (labels[i].tw / CELL) * H
      const w = tw + 0.42
      return { w, geo: new RoundedBoxGeometry(w, H, H, 4, 0.07), label: labelGeometry(labels[i], tw), mat: mats[b.group] }
    })
    return { map, mats, text, list }
  }, [blocks])

  // visible width at the blocks, for any aspect ratio
  const stageH = Math.max(size.height - over, 200)
  const aspect = size.width / stageH
  const viewH = Math.max(5.6, 6.2 / aspect)
  const fullH = (viewH * size.height) / stageH // includes the headroom behind the heading
  const halfW = (viewH * aspect) / 2 - 0.15
  const bounds = useRef(halfW)
  bounds.current = halfW

  useEffect(() => {
    const y = fullH / 2 - viewH * 0.08
    camera.position.set(0, y + viewH * 0.2, fullH / 2 / Math.tan((camera.fov * Math.PI) / 360) + DEPTH)
    camera.lookAt(0, y, 0)
    camera.updateProjectionMatrix()
    st.current?.walls.forEach((b, i) => { b.position.x = (i ? 1 : -1) * halfW })
    st.current?.bodies.forEach((b) => b.wakeUp())
  }, [camera, viewH, fullH, halfW])

  useEffect(() => {
    const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -16, 0), allowSleep: true })
    world.solver.iterations = 20
    world.defaultContactMaterial.friction = 0.32
    world.defaultContactMaterial.restitution = 0.12
    // slippery sides, so blocks slide down to the floor instead of wedging between them
    const block = new CANNON.Material(), side = new CANNON.Material()
    world.addContactMaterial(new CANNON.ContactMaterial(block, side, { friction: 0, restitution: 0.1 }))
    const plane = (x, y, z, rx, ry, material = side) => {
      const b = new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Plane(), material })
      b.position.set(x, y, z)
      b.quaternion.setFromEuler(rx, ry, 0)
      world.addBody(b)
      return b
    }
    plane(0, 0, 0, -Math.PI / 2, 0, block)
    plane(0, 0, -DEPTH, 0, 0)
    plane(0, 0, DEPTH, 0, Math.PI)
    const walls = [-1, 1].map((k) => plane(k * bounds.current, 0, 0, 0, (-k * Math.PI) / 2))
    const bodies = parts.list.map(({ w }, i) => {
      const room = Math.max(0, bounds.current - w / 2 - 0.1)
      const b = new CANNON.Body({
        mass: w, material: block, shape: new CANNON.Box(new CANNON.Vec3(w / 2, H / 2, H / 2)),
        linearDamping: 0.08, angularDamping: 0.25, sleepSpeedLimit: 0.12, sleepTimeLimit: 0.8,
      })
      b.position.set((Math.random() * 2 - 1) * room, 5 + i * 0.75, (Math.random() - 0.5) * 0.8)
      b.quaternion.setFromEuler((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.6)
      world.addBody(b)
      return b
    })
    const s = st.current = { world, bodies, walls, acc: 0, grab: null, sort: null, held: false }

    const free = () => {
      s.sort = null
      bodies.forEach((b) => {
        if (s.held) { b.type = CANNON.Body.DYNAMIC; b.updateMassProperties(); b.velocity.setZero(); b.angularVelocity.setZero() }
        b.wakeUp()
      })
      s.held = false
    }
    api.current = {
      // build a neat wall, one group after another
      sort() {
        const maxW = Math.min(bounds.current * 2 - 0.3, 12.4)
        const rows = []
        let row = null, group = null
        blocks.forEach((b, i) => {
          const w = parts.list[i].w
          if (!row || group !== b.group || row.w + w + 0.05 > maxW) rows.push(row = { w: 0, items: [] })
          group = b.group
          row.items.push(i)
          row.w += w + 0.05
        })
        rows.sort((a, b) => b.w - a.w) // widest at the bottom, so it stands on its own
        const to = []
        rows.forEach((r, y) => {
          let x = -r.w / 2
          r.items.forEach((i) => { to[i] = new THREE.Vector3(x + parts.list[i].w / 2 + 0.025, H / 2 + y * (H + 0.002), 0); x += parts.list[i].w + 0.05 })
        })
        s.grab = null
        s.held = true
        s.sort = { t: 0, to, from: bodies.map((b) => {
          b.type = CANNON.Body.KINEMATIC
          b.updateMassProperties()
          b.velocity.setZero()
          b.angularVelocity.setZero()
          return { p: new THREE.Vector3().copy(b.position), q: new THREE.Quaternion().copy(b.quaternion) }
        }) }
      },
      shake() {
        free()
        bodies.forEach((b) => {
          b.velocity.set((Math.random() - 0.5) * 9, 6 + Math.random() * 5, (Math.random() - 0.5) * 3)
          b.angularVelocity.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 9)
        })
      },
      hop(group) {
        free()
        bodies.forEach((b, i) => { if (blocks[i].group === group) b.velocity.y = 8.5 })
      },
      free,
    }
    onReady()
    return () => { st.current = null; api.current = null }
  }, [parts, blocks, api, onReady])

  useEffect(() => () => {
    parts.list.forEach((p) => { p.geo.dispose(); p.label.dispose() })
    parts.map.dispose()
  }, [parts])

  // grabbing: a held block chases the pointer, and keeps its speed when released
  const ray = useMemo(() => ({ caster: new THREE.Raycaster(), ndc: new THREE.Vector2(), plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit: new THREE.Vector3() }), [])
  const aim = (e) => {
    const r = gl.domElement.getBoundingClientRect()
    ray.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    ray.caster.setFromCamera(ray.ndc, camera)
    return ray.caster.ray.intersectPlane(ray.plane, ray.hit)
  }
  useEffect(() => {
    const el = gl.domElement
    const move = (e) => {
      const g = st.current?.grab
      if (!g || e.pointerId !== g.id) return
      if (aim(e)) g.to.set(clamp(ray.hit.x + g.off.x, -bounds.current, bounds.current), clamp(ray.hit.y + g.off.y, H / 2, 40), 0)
    }
    const up = () => { if (st.current?.grab) { st.current.grab = null; document.body.style.cursor = '' } }
    // a touch that lands on a block moves the block; anywhere else it scrolls the page
    const touch = (e) => { if (st.current?.grab && e.cancelable) e.preventDefault() }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('touchstart', touch, { passive: false })
    el.addEventListener('touchmove', touch, { passive: false })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('touchstart', touch)
      el.removeEventListener('touchmove', touch)
      document.body.style.cursor = ''
    }
  }, [gl, camera]) // eslint-disable-line

  const grab = (e, i) => {
    e.stopPropagation()
    const s = st.current
    if (!s || s.sort) return
    api.current.free()
    const p = s.bodies[i].position
    ray.plane.constant = -e.point.z
    s.grab = { id: e.pointerId, i, off: new THREE.Vector3(p.x - e.point.x, p.y - e.point.y, 0), to: new THREE.Vector3(p.x, p.y, 0) }
    document.body.style.cursor = 'grabbing'
  }

  const tmp = useMemo(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), id: new THREE.Quaternion() }), [])
  useFrame((_, delta) => {
    const s = st.current
    if (!s || !live.current) return
    const dt = Math.min(delta, 1 / 20)
    if (s.sort) {
      s.sort.t += dt
      let done = true
      s.bodies.forEach((b, i) => {
        const k = clamp((s.sort.t - i * 0.035) / 0.8, 0, 1)
        if (k < 1) done = false
        const e = k * k * (3 - 2 * k)
        const f = s.sort.from[i]
        tmp.p.lerpVectors(f.p, s.sort.to[i], e)
        tmp.p.y += Math.sin(Math.PI * e) * 1.3
        b.position.copy(tmp.p)
        b.quaternion.copy(tmp.q.slerpQuaternions(f.q, tmp.id, e))
      })
      if (done) s.sort = null // stays put until someone grabs or shakes it
    }
    s.acc += dt
    while (s.acc >= 1 / 60) {
      s.acc -= 1 / 60
      if (s.grab) {
        const b = s.bodies[s.grab.i]
        const p = b.position
        b.wakeUp()
        tmp.p.set(s.grab.to.x - p.x, s.grab.to.y - p.y, -p.z * 0.5).multiplyScalar(15).clampLength(0, 22)
        b.velocity.copy(tmp.p)
        b.angularVelocity.scale(0.9, b.angularVelocity)
      }
      s.world.step(1 / 60)
    }
    s.bodies.forEach((b, i) => {
      const p = b.position
      if (p.y < -2 || Math.abs(p.x) > bounds.current + 3) { p.set(0, 6, 0); b.velocity.setZero(); b.wakeUp() }
      meshes.current[i].position.copy(p)
      meshes.current[i].quaternion.copy(b.quaternion)
    })
  })

  return (
    <>
      <directionalLight
        castShadow position={[-3.5, 9, 6]} intensity={2.1}
        shadow-mapSize={[1024, 1024]} shadow-radius={5} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-5} shadow-camera-far={24}
      />
      {parts.list.map((p, i) => (
        <group key={blocks[i].label} position-y={1} ref={(el) => (meshes.current[i] = el)}>
          <mesh
            castShadow receiveShadow geometry={p.geo} material={p.mat}
            onPointerDown={(e) => grab(e, i)}
            onPointerOver={() => { if (!st.current?.grab) document.body.style.cursor = 'grab' }}
            onPointerOut={() => { if (!st.current?.grab) document.body.style.cursor = '' }}
          />
          <mesh geometry={p.label} material={parts.text} raycast={() => null} />
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}>
        <planeGeometry args={[60, 12]} />
        <shadowMaterial opacity={0.32} />
      </mesh>
    </>
  )
}

export default function SkillsScene({ blocks, api, active, over, onReady }) {
  const max = Math.min(window.devicePixelRatio || 1, 1.6)
  const [dpr, setDpr] = useState(max)
  const [warm, setWarm] = useState(false)
  const onWarm = useCallback(() => setWarm(true), [])
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let off = false
    document.fonts.load('700 62px Manrope').catch(() => {}).then(() => !off && setReady(true))
    return () => { off = true }
  }, [])
  return (
    <>
    {!warm && <StageHint />}
    <Canvas
      shadows="percentage"
      frameloop={active && warm ? 'always' : 'never'}
      dpr={dpr}
      camera={{ fov: 28, near: 1, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y', opacity: warm ? 1 : 0, transition: 'opacity .5s' }}
    >
      <PerformanceMonitor onDecline={() => setDpr((v) => Math.max(0.85, v - 0.3))} />
      <Suspense fallback={null}>
        <Environment files="/hdri/studio.hdr" environmentIntensity={0.8} />
        {ready && <><Blocks blocks={blocks} api={api} active={active} over={over} onReady={onReady} /><Warmup active={active} onReady={onWarm} /></>}
      </Suspense>
    </Canvas>
    </>
  )
}
