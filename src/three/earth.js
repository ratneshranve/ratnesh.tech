import * as THREE from 'three'

// Earth maths and shaders shared by the build story and the contact letter.
export const INDORE = [22.72, 75.86]
export const R = 2

export function ll(lat, lon, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

export const earthVert = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`
export const earthFrag = /* glsl */ `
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
export const atmoVert = /* glsl */ `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
export const atmoFrag = /* glsl */ `varying vec3 vN; void main(){ float i = smoothstep(0.0, 0.42, -vN.z); gl_FragColor = vec4(0.38, 0.64, 1.0, i * i * 0.75); }`
