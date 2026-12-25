import { Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Environment, useProgress } from '@react-three/drei'
import * as THREE from 'three'
import { useBitmaps, Warmup } from './stage'

// ---------------------------------------------------------------------------
// Scroll-driven "how a website is built" story with real assets:
//   • MacBook model (pmndrs examples, MIT) lit by a Poly Haven studio HDRI (CC0)
//   • Laptop screen cycles through real UI: design file → code → live site → server terminal
//   • Floating app panels (API, MongoDB, payment, map, push) rendered from HTML
//   • Earth with NASA-derived day / night / specular / cloud maps (three.js examples)
// A single `progress` ref (0..1) from ScrollTrigger drives everything — no React
// re-renders while scrolling.
// ---------------------------------------------------------------------------

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const E = (p, a, b) => ease(clamp01((p - a) / (b - a)))
const lerp = THREE.MathUtils.lerp
const v3 = (a) => new THREE.Vector3(...a)

const CAM = [
  { p: 0.0, pos: v3([0, 3.4, 7.8]), tgt: v3([0, 0.5, 0]) },
  { p: 0.2, pos: v3([-2.4, 2.1, 5.6]), tgt: v3([0, 1.0, -0.6]) },
  { p: 0.4, pos: v3([0.7, 1.55, 4.3]), tgt: v3([0.25, 1.05, -1.0]) },
  { p: 0.6, pos: v3([1.6, 2.5, 8.2]), tgt: v3([0, 1.55, -0.3]) },
  { p: 0.8, pos: v3([-0.5, 2.7, 9.6]), tgt: v3([0.2, 2.05, -0.3]) },
  { p: 1.0, pos: v3([0, 1.5, 8.2]), tgt: v3([0.6, 1.25, -0.8]) },
]

const PANELS = [
  { id: 'api', w: 1.9, pos: [-2.7, 1.25, 0.1], ry: 0.38, at: 0.44 },
  { id: 'db', w: 1.8, pos: [2.55, 1.2, 0.0], ry: -0.38, at: 0.48 },
  { id: 'pay', w: 1.3, pos: [-2.0, 2.85, -0.4], ry: 0.3, at: 0.6 },
  { id: 'map', w: 1.55, pos: [2.2, 2.95, -0.6], ry: -0.3, at: 0.64 },
  { id: 'push', w: 1.7, pos: [0.1, 3.0, -1.6], ry: 0, at: 0.68 },
]

const INDORE = [22.72, 75.86]
// London, Frankfurt, Dubai, Nairobi, Singapore, Tokyo, Hong Kong, Moscow
const CITIES = [
  [51.5, -0.13], [50.1, 8.7], [25.2, 55.3], [-1.29, 36.8],
  [1.35, 103.8], [35.7, 139.7], [22.3, 114.2], [55.75, 37.6],
]
const R = 2

function ll(lat, lon, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

// great-circle arcs from Indore, lifted above the surface
function buildArcs() {
  const a = ll(...INDORE).normalize()
  return CITIES.map(([lat, lon]) => {
    const b = ll(lat, lon).normalize()
    const ang = a.angleTo(b)
    const pts = []
    for (let i = 0; i <= 64; i++) {
      const t = i / 64
      const p = a.clone().multiplyScalar(Math.sin((1 - t) * ang)).add(b.clone().multiplyScalar(Math.sin(t * ang))).divideScalar(Math.sin(ang))
      p.normalize().multiplyScalar(R * (1.004 + Math.sin(Math.PI * t) * Math.min(0.05 + 0.06 * ang, 0.14)))
      pts.push(p)
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    return { curve, geo: new THREE.TubeGeometry(curve, 64, 0.0075, 6, false), end: ll(lat, lon, R * 1.004) }
  })
}

// ---------------------------------------------------------------- laptop
const screenVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const screenFrag = /* glsl */ `
  uniform sampler2D t0; uniform sampler2D t1; uniform sampler2D t2; uniform sampler2D t3;
  uniform float m; uniform float on; varying vec2 vUv;
  void main(){
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    vec3 c = texture2D(t0, uv).rgb;
    c = mix(c, texture2D(t1, uv).rgb, clamp(m, 0.0, 1.0));
    c = mix(c, texture2D(t2, uv).rgb, clamp(m - 1.0, 0.0, 1.0));
    c = mix(c, texture2D(t3, uv).rgb, clamp(m - 2.0, 0.0, 1.0));
    gl_FragColor = vec4(c * on, 1.0);
    #include <colorspace_fragment>
  }`

function Laptop({ lid, screenUniforms }) {
  const { nodes, materials } = useGLTF('/models/mac-draco.glb', '/draco/')
  const screenMat = useMemo(
    () => new THREE.ShaderMaterial({ uniforms: screenUniforms, vertexShader: screenVert, fragmentShader: screenFrag, toneMapped: false }),
    [screenUniforms]
  )
  return (
    <group scale={0.4} position={[0, 0, -1.36]} dispose={null}>
      <group ref={lid} position={[0.0025, -0.038, 0.414]} rotation-x={1.575}>
        <group position={[0, 2.965, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={materials.aluminium} geometry={nodes['Cube008'].geometry} />
          <mesh material={materials['matte.001']} geometry={nodes['Cube008_1'].geometry} />
          <mesh material={screenMat} geometry={nodes['Cube008_2'].geometry} />
        </group>
      </group>
      <mesh material={materials.keys} geometry={nodes.keyboard.geometry} position={[1.793, 0, 3.451]} />
      <group position={[0, -0.1, 3.394]}>
        <mesh material={materials.aluminium} geometry={nodes['Cube002'].geometry} />
        <mesh material={materials.trackpad} geometry={nodes['Cube002_1'].geometry} />
      </group>
      <mesh material={materials.touchbar} geometry={nodes.touchbar.geometry} position={[0, -0.027, 1.201]} />
    </group>
  )
}

// Soft shadow under the laptop, drawn once instead of re-rendered every frame.
function DeskShadow() {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 192
    const g = c.getContext('2d')
    for (const [blur, a] of [[34, 0.4], [12, 0.45]]) {
      g.shadowColor = `rgba(0,0,0,${a})`
      g.shadowBlur = blur
      g.shadowOffsetX = 1000 // draw only the blur, not the rectangle itself
      g.fillRect(48 - 1000, 40, 160, 112)
    }
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.075, 0]}>
      <planeGeometry args={[5.8, 4.35]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

// ---------------------------------------------------------------- earth
const earthVert = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`
const earthFrag = /* glsl */ `
  uniform sampler2D dayMap; uniform sampler2D nightMap; uniform sampler2D specMap; uniform vec3 sunDir;
  varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vec3 n = normalize(vN);
    vec3 v = normalize(cameraPosition - vW);
    float d = dot(n, sunDir);
    float dayMix = smoothstep(-0.2, 0.3, d);
    vec3 day = texture2D(dayMap, vUv).rgb * (0.18 + 1.05 * max(d, 0.0));
    vec3 night = texture2D(nightMap, vUv).rgb * vec3(1.0, 0.82, 0.55) * 1.6;
    vec3 col = mix(night, day, dayMix);
    vec3 h = normalize(sunDir + v);
    col += pow(max(dot(n, h), 0.0), 60.0) * texture2D(specMap, vUv).r * 0.55 * dayMix;
    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    col += vec3(0.35, 0.62, 1.0) * fres * (0.25 + 0.7 * dayMix);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`
const atmoVert = /* glsl */ `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const atmoFrag = /* glsl */ `varying vec3 vN; void main(){ float i = smoothstep(0.0, 0.42, -vN.z); gl_FragColor = vec4(0.38, 0.64, 1.0, i * i * 0.75); }`

function Earth({ group, spin, arcs, arcRefs, pulseRefs, markerRefs, mobile }) {
  const [day, night, spec, clouds] = useBitmaps([
    '/textures/earth/earth_atmos_2048.jpg',
    '/textures/earth/earth_lights_2048.png',
    '/textures/earth/earth_specular_2048.jpg',
    '/textures/earth/earth_clouds_1024.png',
  ])
  useMemo(() => {
    ;[day, night, clouds].forEach((t) => (t.colorSpace = THREE.SRGBColorSpace))
    ;[day, night, spec, clouds].forEach((t) => (t.anisotropy = 4))
  }, [day, night, spec, clouds])

  const earthMat = useMemo(
    () => new THREE.ShaderMaterial({
      uniforms: { dayMap: { value: day }, nightMap: { value: night }, specMap: { value: spec }, sunDir: { value: new THREE.Vector3(0.9, 0.35, 0.55).normalize() } },
      vertexShader: earthVert, fragmentShader: earthFrag,
    }),
    [day, night, spec]
  )
  const atmoMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: atmoVert, fragmentShader: atmoFrag, side: THREE.BackSide, transparent: true, depthWrite: false }),
    []
  )
  const indore = useMemo(() => ll(...INDORE, R * 1.004), [])

  return (
    <group ref={group} position={[0, 1.35, -14]} scale={0.001} visible={false}>
      <group rotation-x={((INDORE[0] * Math.PI) / 180) * 0.75}>
        <group ref={spin}>
          <mesh material={earthMat}>
            <sphereGeometry args={[R, mobile ? 64 : 96, mobile ? 64 : 96]} />
          </mesh>
          <mesh scale={1.012}>
            <sphereGeometry args={[R, 64, 64]} />
            <meshStandardMaterial map={clouds} alphaMap={clouds} transparent opacity={0.55} depthWrite={false} />
          </mesh>
          {arcs.map((a, i) => (
            <group key={i}>
              <mesh ref={(el) => (arcRefs.current[i] = el)} geometry={a.geo}>
                <meshBasicMaterial color="#ffb07a" transparent opacity={0.9} toneMapped={false} />
              </mesh>
              <mesh ref={(el) => (pulseRefs.current[i] = el)} scale={0}>
                <sphereGeometry args={[0.028, 12, 12]} />
                <meshBasicMaterial color="#ffffff" toneMapped={false} />
              </mesh>
              <mesh ref={(el) => (markerRefs.current[i] = el)} position={a.end} scale={0}>
                <sphereGeometry args={[0.03, 12, 12]} />
                <meshBasicMaterial color="#ff8a5c" toneMapped={false} />
              </mesh>
            </group>
          ))}
          <mesh position={indore}>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshBasicMaterial color="#ff6a3d" toneMapped={false} />
          </mesh>
        </group>
      </group>
      <mesh material={atmoMat} scale={1.11}>
        <sphereGeometry args={[R, 64, 64]} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- panels
function Panels({ refs }) {
  const tex = useBitmaps(PANELS.map((p) => `/textures/ui/panel-${p.id}.webp`))
  useMemo(() => tex.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8 }), [tex])
  return PANELS.map((p, i) => {
    const h = (p.w * tex[i].image.height) / tex[i].image.width
    return (
      <mesh key={p.id} ref={(el) => (refs.current[i] = el)} position={p.pos} rotation-y={p.ry} visible={false}>
        <planeGeometry args={[p.w, h]} />
        <meshBasicMaterial map={tex[i]} transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>
    )
  })
}

// ---------------------------------------------------------------- story
function Story({ progress, mobile }) {
  const p = useRef(0)
  const lid = useRef()
  const laptopGroup = useRef()
  const shadowGroup = useRef()
  const panelRefs = useRef([])
  const earth = useRef()
  const spin = useRef()
  const arcRefs = useRef([])
  const pulseRefs = useRef([])
  const markerRefs = useRef([])
  const camPos = useMemo(() => new THREE.Vector3(), [])
  const camTgt = useMemo(() => new THREE.Vector3(), [])
  const arcs = useMemo(buildArcs, [])

  const screens = useBitmaps(['/textures/ui/screen-design.webp', '/textures/ui/screen-code.webp', '/textures/ui/screen-site.webp', '/textures/ui/screen-terminal.webp'])
  const screenUniforms = useMemo(() => {
    screens.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8 })
    return { t0: { value: screens[0] }, t1: { value: screens[1] }, t2: { value: screens[2] }, t3: { value: screens[3] }, m: { value: 0 }, on: { value: 0 } }
  }, [screens])

  // y-rotation that turns Indore toward the camera
  const faceIndore = useMemo(() => { const v = ll(...INDORE); return Math.atan2(-v.x, v.z) }, [])

  useFrame((state, dt) => {
    p.current = THREE.MathUtils.damp(p.current, progress.current, 4.5, dt)
    const P = p.current
    const t = state.clock.elapsedTime

    // camera along keyframes + gentle mouse parallax
    let k = 0
    while (k < CAM.length - 2 && P > CAM[k + 1].p) k++
    const a = CAM[k], b = CAM[k + 1]
    const f = ease(clamp01((P - a.p) / (b.p - a.p)))
    camPos.lerpVectors(a.pos, b.pos, f)
    camTgt.lerpVectors(a.tgt, b.tgt, f)
    camPos.x += state.pointer.x * 0.35
    camPos.y += state.pointer.y * 0.2
    state.camera.position.lerp(camPos, 0.1)
    state.camera.lookAt(camTgt)

    // 1. lid opens, screen wakes on the design file
    if (lid.current) lid.current.rotation.x = lerp(1.575, -0.32, E(P, 0.02, 0.13))
    screenUniforms.on.value = E(P, 0.08, 0.15)
    // 2–3. design → code → live site → server terminal
    screenUniforms.m.value = E(P, 0.22, 0.26) + E(P, 0.33, 0.37) + E(P, 0.44, 0.48)

    // 3–4. floating panels
    const leave = E(P, 0.8, 0.86)
    panelRefs.current.forEach((m, i) => {
      if (!m) return
      const pn = PANELS[i]
      const s = E(P, pn.at, pn.at + 0.06)
      const o = s * (1 - leave)
      m.visible = o > 0.001
      m.material.opacity = o
      m.position.set(pn.pos[0], pn.pos[1] - (1 - s) * 0.6 + Math.sin(t * 1.1 + i * 1.3) * 0.04 * s, pn.pos[2] - (1 - s) * 0.8)
      m.rotation.y = pn.ry + (1 - s) * 0.4 * (pn.ry < 0 ? -1 : 1)
    })

    // 5. laptop drops away, Earth flies in
    const drop = E(P, 0.8, 0.9)
    laptopGroup.current.position.set(0, lerp(0, -4.5, drop), lerp(0, 1.5, drop))
    laptopGroup.current.rotation.x = drop * 0.5
    laptopGroup.current.visible = drop < 0.999
    shadowGroup.current.visible = drop < 0.05

    const g = E(P, 0.82, 0.95)
    earth.current.position.set(lerp(0, 1.0, g), 1.25, lerp(-14, -0.8, g))
    earth.current.scale.setScalar(Math.max(lerp(0.25, 0.82, g), 0.001))
    earth.current.visible = g > 0.001
    spin.current.rotation.y = faceIndore + (1 - g) * 2.2 + Math.sin(t * 0.1) * 0.05

    arcRefs.current.forEach((m, i) => {
      if (!m) return
      const draw = E(P, 0.9 + i * 0.008, 0.96 + i * 0.008)
      m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * draw))
      const pulse = pulseRefs.current[i]
      pulse.position.copy(arcs[i].curve.getPointAt((t * 0.35 + i * 0.13) % 1))
      pulse.scale.setScalar(draw >= 0.999 ? 1 : 0)
      markerRefs.current[i].scale.setScalar(E(P, 0.94 + i * 0.006, 0.97 + i * 0.006))
    })
  })

  return (
    <>
      <Environment files="/hdri/studio.hdr" environmentIntensity={0.9} />
      <directionalLight position={[4, 6, 4]} intensity={1.2} />

      <group ref={laptopGroup}>
        <Laptop lid={lid} screenUniforms={screenUniforms} />
        <Panels refs={panelRefs} />
      </group>
      <group ref={shadowGroup}>
        <DeskShadow />
      </group>

      <Earth group={earth} spin={spin} arcs={arcs} arcRefs={arcRefs} pulseRefs={pulseRefs} markerRefs={markerRefs} mobile={mobile} />
    </>
  )
}

function Loader() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-px w-40 overflow-hidden bg-[var(--line)]">
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
        <span className="mono text-[11px] uppercase tracking-widest text-[var(--muted)]">Loading 3D · {Math.round(progress)}%</span>
      </div>
    </div>
  )
}

export default function BuildScene({ progress, active }) {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768
  const [warm, setWarm] = useState(false)
  const onWarm = useCallback(() => setWarm(true), [])
  return (
    <>
      <Canvas
        frameloop={active && warm ? 'always' : 'never'}
        dpr={[1, mobile ? 1.25 : 1.6]}
        camera={{ position: [0, 3.4, 7.8], fov: mobile ? 50 : 36, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Story progress={progress} mobile={mobile} />
          <Warmup active={active} onReady={onWarm} />
        </Suspense>
      </Canvas>
      <Loader />
    </>
  )
}
