import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage, useBitmaps } from './stage'
import { INDORE, R, ll, earthVert, earthFrag, atmoVert, atmoFrag } from './earth'

// The visitor's message on real paper. Sending folds it into an envelope that
// flies to Indore. ctl: { text, name, dirty } letter content, { send } start flag,
// { nx, ny } pointer, { done } callback.

const { lerp, damp, smoothstep } = THREE.MathUtils
const W = 1.8, H = 2.4, T = H / 3 // sheet and one third of it
const EW = 1.96, EH = 1.06 // envelope
const GLOBE = new THREE.Vector3(0, -3.05, -0.9)
const REST = new THREE.Vector3(0, 0.72, 0.6)

function drawLetter(g, { text, name }) {
  const w = 720, h = 960
  g.fillStyle = '#faf6ec'; g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(90,70,40,.05)'
  for (let i = 0; i < 260; i++) g.fillRect((i * 197) % w, (i * 353) % h, 14 + (i % 22), 1) // paper fibre
  g.fillStyle = '#e8501f'; g.fillRect(64, 70, 46, 5)
  g.fillStyle = '#8b8378'; g.font = '600 29px Manrope, sans-serif'; g.fillText('To Ratnesh Ranve, Indore', 64, 122)
  g.fillStyle = text ? '#26222b' : '#b3aa9c'
  g.font = '500 41px Manrope, sans-serif'
  let y = 200
  const max = 760
  for (const para of (text || 'Start typing. Your message appears here.').split('\n')) {
    let line = ''
    const flush = () => { if (y < max) g.fillText(line, 64, y, 592); y += 56 }
    for (const word of para.split(' ')) {
      if (line && g.measureText(`${line} ${word}`).width > 592) { flush(); line = word } else line = line ? `${line} ${word}` : word
    }
    flush()
    if (y >= max) break
  }
  if (y > max) { g.fillStyle = '#8b8378'; g.fillText('…', 64, 790) }
  if (name) { g.fillStyle = '#e8501f'; g.font = 'italic 400 54px "Instrument Serif", serif'; g.fillText(name, 64, 872, 592) }
}

const flat = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ShapeGeometry(s) }

function Letter({ ctl }) {
  const [day, night, spec] = useBitmaps(['/textures/earth/earth_atmos_2048.jpg', '/textures/earth/earth_lights_2048.png', '/textures/earth/earth_specular_2048.jpg'])
  const r = { sheet: useRef(), top: useRef(), low: useRef(), env: useRef(), flap: useRef(), seal: useRef(), globe: useRef(), ring: useRef() }
  const k = useMemo(() => {
    day.colorSpace = night.colorSpace = THREE.SRGBColorSpace
    const c = document.createElement('canvas')
    c.width = 720; c.height = 960
    const g = c.getContext('2d')
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter
    const third = (n) => { // n: 0 bottom, 1 middle, 2 top
      const p = new THREE.PlaneGeometry(W, T)
      const uv = p.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setY(i, (n + uv.getY(i)) / 3)
      return p
    }
    const paper = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, side: THREE.DoubleSide, toneMapped: false, ...extra })
    const ew = EW / 2, eh = EH / 2
    return {
      g, map,
      thirds: [third(0), third(1).translate(0, 0, 0), third(2)],
      ink: new THREE.MeshStandardMaterial({ map, roughness: 0.85, envMapIntensity: 0.5, emissive: '#fff', emissiveMap: map, emissiveIntensity: 0.3, toneMapped: false }),
      blank: new THREE.MeshStandardMaterial({ color: '#f1ebdd', roughness: 0.9, side: THREE.BackSide, envMapIntensity: 0.55, toneMapped: false }),
      back: flat([[-ew, -eh], [ew, -eh], [ew, eh], [-ew, eh]]),
      pocket: flat([[-ew, -eh], [ew, -eh], [ew, eh], [0, -0.06], [-ew, eh]]),
      flap: flat([[-ew, 0], [ew, 0], [0, -0.64]]),
      inner: paper('#d9cdb6', { envMapIntensity: 0.5 }), outer: paper('#efe6d3', { envMapIntensity: 0.6 }), lid: paper('#e7dcc6', { envMapIntensity: 0.6 }),
      wax: new THREE.MeshPhysicalMaterial({ color: '#d8431a', roughness: 0.35, clearcoat: 0.6 }),
      earth: new THREE.ShaderMaterial({ uniforms: { dayMap: { value: day }, nightMap: { value: night }, specMap: { value: spec }, sunDir: { value: new THREE.Vector3(0.6, 0.75, 0.5).normalize() } }, vertexShader: earthVert, fragmentShader: earthFrag }),
      atmo: new THREE.ShaderMaterial({ vertexShader: atmoVert, fragmentShader: atmoFrag, side: THREE.BackSide, transparent: true, depthWrite: false }),
      indore: ll(...INDORE, R * 1.005),
    }
  }, [day, night, spec])
  // turn Indore to the top front of the globe
  const aim = useMemo(() => new THREE.Quaternion().setFromUnitVectors(ll(...INDORE).normalize(), new THREE.Vector3(0, 0.86, 0.51).normalize()), [])
  const v = useRef({ t: -1, back: 0, a: new THREE.Vector3(), b: new THREE.Vector3(), m: new THREE.Vector3() })

  useFrame(({ clock, camera, size }, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const c = ctl.current
    const s = v.current
    if (c.dirty) { drawLetter(k.g, c); k.map.needsUpdate = true; c.dirty = false }
    if (c.send) { c.send = false; s.t = 0 }
    if (s.t >= 0) s.t += dt
    const t = Math.max(s.t, 0)
    const E = (a, b) => smoothstep(t, a, b)
    const fold1 = E(0.1, 0.6), fold2 = E(0.35, 0.85), slide = E(1.0, 1.4), shut = E(1.4, 1.75), fly = E(1.9, 3.0)
    const time = clock.elapsedTime

    const half = Math.tan((camera.fov * Math.PI) / 360)
    camera.position.set(0, 0, Math.max(2.3 / half, 1.5 / (half * (size.width / size.height))))

    // folding: bottom third up, then the top third over it
    r.low.current.rotation.x = -fold1 * Math.PI * 0.985
    r.top.current.rotation.x = fold2 * Math.PI * 0.965
    const idle = s.t < 0 ? 1 : 1 - E(0, 0.3)
    const sh = r.sheet.current
    sh.visible = shut < 1
    sh.rotation.set((-0.1 + c.ny * 0.1 + Math.sin(time * 0.8) * 0.02) * idle, (0.16 + c.nx * 0.25 + Math.sin(time * 0.6) * 0.04) * idle, Math.sin(time * 0.5) * 0.015 * idle)
    sh.position.copy(REST)
    sh.position.y += Math.sin(time) * 0.03 * idle + E(0.6, 1.0) * 0.35 - slide * 0.86
    sh.position.z -= slide * 0.03

    // envelope: slides in, takes the letter, closes, then flies along an arc
    const en = r.env.current
    en.visible = t > 0.45 && fly < 1
    s.a.set(lerp(3.6, 0, E(0.45, 0.95)), REST.y - 0.52, REST.z)
    r.flap.current.rotation.x = lerp(Math.PI * 0.98, 0.02, shut)
    r.seal.current.scale.setScalar(E(1.7, 1.9))
    s.b.copy(k.indore).applyQuaternion(r.globe.current.quaternion).add(GLOBE)
    s.m.set(1.5, 0.9, 1.6)
    const u = 1 - fly
    en.position.set(0, 0, 0).addScaledVector(s.a, u * u).addScaledVector(s.m, 2 * u * fly).addScaledVector(s.b, fly * fly)
    en.scale.setScalar(lerp(1, 0.03, fly))
    en.rotation.set(-fly * 0.9, fly * Math.PI * 2, Math.sin(fly * Math.PI) * -0.5)

    const g = r.globe.current
    g.quaternion.copy(aim)
    const hit = s.t < 0 ? (time * 0.4) % 1 : fly >= 1 ? Math.min((t - 3.0) / 0.9, 1) : 0
    r.ring.current.scale.setScalar(0.03 + hit * (s.t < 0 ? 0.13 : 0.6))
    r.ring.current.material.opacity = (1 - hit) * 0.9

    if (s.t > 3.0 && !s.told) { s.told = true; c.done?.() }
    if (s.t > 4.3) { s.t = -1; s.told = false; s.back = 1 }
    // a fresh sheet fades up into place
    s.back = damp(s.back, 0, 4, dt)
    sh.position.y -= s.back * 2.6
  })

  const spot = useMemo(() => { const o = new THREE.Object3D(); o.position.copy(k.indore); o.lookAt(k.indore.clone().multiplyScalar(2)); return o.quaternion }, [k])
  return (
    <>
      <group ref={r.sheet}>
        <mesh geometry={k.thirds[1]} material={k.ink} /><mesh geometry={k.thirds[1]} material={k.blank} />
        <group ref={r.top} position-y={T / 2}><group position-y={T / 2}><mesh geometry={k.thirds[2]} material={k.ink} /><mesh geometry={k.thirds[2]} material={k.blank} /></group></group>
        <group ref={r.low} position-y={-T / 2}><group position-y={-T / 2}><mesh geometry={k.thirds[0]} material={k.ink} /><mesh geometry={k.thirds[0]} material={k.blank} /></group></group>
      </group>
      <group ref={r.env}>
        <mesh geometry={k.back} material={k.inner} position-z={-0.08} />
        <mesh geometry={k.pocket} material={k.outer} position-z={0.06} />
        <group ref={r.flap} position={[0, EH / 2, 0.065]}><mesh geometry={k.flap} material={k.lid} /></group>
        <mesh ref={r.seal} material={k.wax} position={[0, -0.1, 0.085]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.13, 0.14, 0.035, 40]} /></mesh>
      </group>
      <group ref={r.globe} position={GLOBE}>
        <mesh material={k.earth}><sphereGeometry args={[R, 96, 96]} /></mesh>
        <mesh position={k.indore}><sphereGeometry args={[0.028, 16, 16]} /><meshBasicMaterial color="#ff6a3d" toneMapped={false} /></mesh>
        <mesh ref={r.ring} position={k.indore} quaternion={spot}><ringGeometry args={[0.8, 1, 48]} /><meshBasicMaterial color="#ff8a5c" transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      </group>
      <mesh material={k.atmo} position={GLOBE} scale={1.1}><sphereGeometry args={[R, 64, 64]} /></mesh>
    </>
  )
}

export default function LetterScene({ ctl, active }) {
  useEffect(() => { ctl.current.dirty = true }, [ctl])
  return (
    <Stage active={active} env={0.75} camera={{ position: [0, 0, 8], fov: 32, near: 0.5, far: 40 }}>
      <directionalLight position={[-3, 5, 6]} intensity={1.3} />
      <Letter ctl={ctl} />
    </Stage>
  )
}
