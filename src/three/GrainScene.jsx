import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage } from './stage'

// Thousands of small metal beads that settle into words. Everything moves in the
// vertex shader. ctl: { p } scroll progress 0..1, { x, y, on } pointer.

const WIDTH = 9 // world width the words are fitted to

const vert = /* glsl */ `
  attribute vec3 a1; attribute vec3 a2; attribute vec3 a3; attribute vec4 rnd;
  uniform float k; uniform float time; uniform float size; uniform vec2 mouse; uniform float push;
  varying float vTint; varying float vShade;
  float seg(float s){ float x = clamp(k - s, 0.0, 1.0); return smoothstep(rnd.x * 0.45, rnd.x * 0.45 + 0.55, x); }
  void main(){
    float f1 = seg(0.0), f2 = seg(1.0), f3 = seg(2.0);
    vec3 p = mix(mix(mix(position, a1, f1), a2, f2), a3, f3);
    // loose while travelling, almost still once settled
    float loose = sin(3.14159 * f1) + sin(3.14159 * f2) + sin(3.14159 * f3);
    vec3 drift = vec3(sin(time * 0.7 + rnd.y * 40.0), cos(time * 0.6 + rnd.z * 40.0), sin(time * 0.5 + rnd.w * 40.0));
    p += drift * (0.012 + 0.75 * loose * (0.35 + rnd.y)) ;
    vec2 d = p.xy - mouse;
    float hit = push * exp(-dot(d, d) * 1.5);
    p.xy += normalize(d + 0.0001) * hit * (0.5 + rnd.z);
    p.z += hit * (rnd.w - 0.2) * 2.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * (0.6 + rnd.w * 0.8) / -mv.z;
    vTint = step(0.86, rnd.y);
    vShade = 0.72 + 0.28 * smoothstep(-0.6, 0.4, p.z);
  }`
const frag = /* glsl */ `
  uniform vec3 ink; uniform vec3 accent; varying float vTint; varying float vShade;
  void main(){
    vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y;
    float r = dot(q, q); if (r > 1.0) discard;
    vec3 n = vec3(q, sqrt(1.0 - r));
    vec3 l = normalize(vec3(-0.45, 0.75, 0.55));
    float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0);
    float rim = pow(1.0 - n.z, 2.0) * max(n.x, 0.0);
    vec3 c = mix(ink, accent, vTint);
    c = c * (0.3 + 0.8 * max(dot(n, l), 0.0)) + spec * 0.85 + rim * 0.25 * accent;
    gl_FragColor = vec4(c * vShade, 1.0);
    #include <colorspace_fragment>
  }`

function wordPoints(word, n, fontPx) {
  const c = document.createElement('canvas')
  c.width = 1000; c.height = 300
  const g = c.getContext('2d', { willReadFrequently: true })
  g.font = `800 ${fontPx}px Manrope, sans-serif`
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(word, 500, 150)
  const d = g.getImageData(0, 0, 1000, 300).data
  const hits = []
  for (let y = 0; y < 300; y += 2) for (let x = 0; x < 1000; x += 2) if (d[(y * 1000 + x) * 4 + 3] > 128) hits.push(x, y)
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const h = Math.floor(Math.random() * (hits.length / 2)) * 2
    out[i * 3] = ((hits[h] + Math.random() * 2) / 1000 - 0.5) * WIDTH
    out[i * 3 + 1] = -((hits[h + 1] + Math.random() * 2) / 1000 - 0.15) * WIDTH
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.5
  }
  return out
}

function Beads({ words, ctl }) {
  const { gl, size } = useThree()
  const group = useRef()
  const { geo, mat } = useMemo(() => {
    const n = window.innerWidth < 768 ? 8000 : 19000
    const g = new THREE.BufferGeometry()
    const start = new Float32Array(n * 3), rnd = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 6
      start.set([Math.cos(a) * r, (Math.random() - 0.5) * 7, Math.sin(a) * r * 0.5], i * 3)
      rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
    }
    g.setAttribute('position', new THREE.BufferAttribute(start, 3))
    g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4))
    words.forEach((w, i) => g.setAttribute(`a${i + 1}`, new THREE.BufferAttribute(wordPoints(w, n, 215), 3)))
    return {
      geo: g,
      mat: new THREE.ShaderMaterial({
        vertexShader: vert, fragmentShader: frag, toneMapped: false,
        uniforms: { k: { value: 0 }, time: { value: 0 }, size: { value: 60 }, mouse: { value: new THREE.Vector2(99, 99) }, push: { value: 0 }, ink: { value: new THREE.Color() }, accent: { value: new THREE.Color('#ff6a3d') } },
      }),
    }
  }, [words])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  useEffect(() => {
    const root = document.documentElement
    const paint = () => mat.uniforms.ink.value.set(root.dataset.theme === 'light' ? '#3b3742' : '#e4ded3')
    paint()
    const mo = new MutationObserver(paint)
    mo.observe(root, { attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [mat])

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const u = mat.uniforms
    const c = ctl.current
    const half = Math.tan((camera.fov * Math.PI) / 360)
    const z = Math.max(5.2, (WIDTH * 0.53) / (half * (size.width / size.height)))
    camera.position.z = z
    // hold each word for a while
    const raw = c.p * words.length
    const b = Math.min(Math.floor(raw), words.length - 1)
    u.k.value = THREE.MathUtils.damp(u.k.value, b + THREE.MathUtils.smoothstep(raw - b, 0, 0.62), 6, dt)
    u.time.value += dt
    u.size.value = 0.053 * size.height * gl.getPixelRatio() / (2 * half)
    const vh = half * z, vw = vh * (size.width / size.height)
    u.mouse.value.set(c.x * vw, c.y * vh)
    u.push.value = THREE.MathUtils.damp(u.push.value, c.on ? 0.75 : 0, 5, dt)
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, c.on ? c.x * 0.14 : Math.sin(u.time.value * 0.4) * 0.08, 3, dt)
  })
  return <group ref={group}><points geometry={geo} material={mat} frustumCulled={false} /></group>
}

export default function GrainScene({ words, ctl, active }) {
  return <Stage active={active} env={0} camera={{ position: [0, 0, 8], fov: 35, near: 0.1, far: 60 }}><Beads words={words} ctl={ctl} /></Stage>
}
