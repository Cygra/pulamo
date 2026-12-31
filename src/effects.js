import * as T from 'three'
import { muffler } from './model/engine.js'
import { face } from './model/fairing.js'
import { palette, sides, vec } from './model/tools.js'

const blinkPeriod = 0.72

function glowTexture() {
  const size = 128
  const pixels = new Uint8Array(size * size * 4).fill(255)
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) + 0.5 - size / 2
    const y = Math.floor(i / size) + 0.5 - size / 2
    pixels[i * 4 + 3] = 255 * Math.max(0, 1 - (2 * Math.hypot(x, y)) / size) ** 2.5
  }
  const texture = new T.DataTexture(pixels, size, size)
  texture.magFilter = texture.minFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

// 発光はレンズの材質に、にじみは正面から見たときだけ重ねる。曲面で光が途切れないようにする。
function lamp(group, texture, position, direction, diameter, color, materials) {
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: texture,
      color,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    })
  )
  halo.position.fromArray(position)
  halo.scale.setScalar(diameter)
  halo.renderOrder = 1
  const normal = vec(direction).normalize()
  const view = new T.Vector3()
  let intensity = 0
  halo.onBeforeRender = (_, scene, camera) => {
    group.worldToLocal(view.copy(camera.position)).sub(halo.position).normalize()
    halo.material.opacity = intensity * T.MathUtils.smoothstep(view.dot(normal), 0, 0.7)
  }
  group.add(halo)
  for (const m of materials) m.emissive.setHex(color)
  return (level) => {
    for (const m of materials) m.emissiveIntensity = level
    halo.visible = level > 0
    intensity = Math.min(0.94, level * 0.54)
  }
}

// レンズから少し下向きに広がる光束。視線が光束を通る区間だけを積分する。
function headlightBeam(origin) {
  const geometry = new T.BoxGeometry(380, 220, 400).translate(-190, -30, 0)
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { low: { value: min }, high: { value: max } },
    vertexShader: `
      varying vec3 entry, ray;
      void main() {
        entry = position;
        ray = position - inverse(modelViewMatrix)[3].xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform vec3 low, high;
      varying vec3 entry, ray;
      void main() {
        vec3 dir = normalize(ray);
        vec3 end = mix(low, high, step(vec3(0.), dir));
        vec3 limits = abs(end - entry) / max(abs(dir), vec3(.00001));
        float stride = min(limits.x, min(limits.y, limits.z)) / 20.;
        float light = 0.;
        for (int i = 0; i < 20; i++) {
          vec3 p = entry + dir * ((float(i) + .5) * stride);
          float d = -p.x;
          vec2 radius = vec2(33., 79.) + d * vec2(.12, .26);
          vec2 q = (p.yz + vec2(.08 * d, 0.)) / radius;
          float fade = 1. - d / -low.x;
          light += (1. - smoothstep(0., 1., dot(q, q))) * fade * fade;
        }
        gl_FragColor = vec4(1., .88, .59, light * stride * .0025);
        #include <colorspace_fragment>
      }`,
  })
  const beam = new T.Mesh(geometry, material)
  beam.position.fromArray(origin)
  return beam
}

// 左右の噴出口から出る粒子をまとめて描画する。中心は車体座標、煙の面だけがカメラを向く。
function exhaustSmoke(truck) {
  const geometry = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  geometry.instanceCount = 80
  const axis = truck
    ? (truck.axis ?? new T.Vector3(0, 1, 0))
    : new T.Vector3(Math.cos(muffler.angle), Math.sin(muffler.angle), 0)
  const outlets = truck ? truck.outlets : sides.map((s) => vec(muffler.origin(s)).addScaledVector(axis, muffler.end))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    defines: { PARTICLES: geometry.instanceCount, OUTLETS: outlets.length },
    uniforms: { time: { value: 0 }, outlets: { value: outlets }, axis: { value: axis }, lighting: { value: 1 } },
    vertexShader: `
      uniform float time;
      uniform vec3 outlets[OUTLETS], axis;
      varying vec2 vUv;
      varying float opacity;
      void main() {
        int side = gl_InstanceID % OUTLETS;
        float id = float(gl_InstanceID);
        float age = time / 2.2 - id / float(PARTICLES);
        float t = fract(age);
        float seed = id * 2.4;
        float distance = 320. * t * (1. - 0.24 * t);
        vec3 p = outlets[side] + axis * distance;
        p.y += 122. * t*t + t * (18. * sin(seed) + 16. * sin(12.*t - time*3.));
        p.z += t * (31. * cos(seed) + 19. * sin(time*2. + t*8.));
        vec4 center = modelViewMatrix * vec4(p, 1.);
        float angle = seed + time * cos(seed);
        mat2 turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
        center.xy += turn * position.xy * (28. + (160. + 31. * sin(seed)) * t);
        gl_Position = projectionMatrix * center;
        vUv = uv;
        opacity = step(0., age) * smoothstep(0., .04, t) * (1.-t) * (1.-t);
      }`,
    fragmentShader: `
      uniform float lighting;
      varying vec2 vUv;
      varying float opacity;
      float hash(vec2 p) {
        vec3 v = fract(vec3(p.xyx) * .1031);
        v += dot(v, v.yzx + 33.33);
        return fract((v.x + v.y) * v.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = smoothstep(vec2(0.), vec2(1.), fract(p));
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
                   mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      void main() {
        float cloud = .6*noise(vUv*5.) + .3*noise(vUv*11.) + .1*noise(vUv*23.);
        float edge = 1. - smoothstep(.03, .5, length(vUv-.5));
        gl_FragColor = vec4(vec3(.27, .31, .36) * lighting, opacity * edge * cloud * .44);
        #include <colorspace_fragment>
      }`,
  })
  const smoke = new T.Mesh(geometry, material)
  smoke.frustumCulled = false
  return smoke
}

function bikeLights(parts, group, texture) {
  const lights = {}
  const lenses = (code, ...finishes) =>
    parts
      .find((p) => p.userData.code === code)
      .children.map((mesh) => mesh.material)
      .filter((m) => !finishes.length || finishes.some((key) => m.color.getHex() === palette[key][1]))
  const headlight = face(539, 0, 3.8)
  lights.beam = headlightBeam(headlight)
  group.add(lights.beam)
  lights.head = lamp(group, texture, headlight, [-1, 0, 0], 298, 0xffe3a1, [
    ...lenses('F6'),
    ...lenses('E12', 'mirror', 'silver'),
  ])
  lights.rear = lamp(group, texture, [602, 430, 0], [1, 0, 0], 186, 0xff1005, lenses('F7'))
  lights.indicators = sides.map((s) => {
    const front = lamp(
      group,
      texture,
      [-338, 589, s * 157],
      [-0.58, 0.1, s],
      106,
      0xff9305,
      lenses(s > 0 ? 'F3' : 'F1', 'amber')
    )
    const rear = lamp(group, texture, [576, 389, s * 123], [1, 0, 0.2 * s], 96, 0xff9305, lenses(s > 0 ? 'F5' : 'F4'))
    return (on) => {
      front(on ? 2.1 : 0)
      rear(on ? 2.1 : 0)
    }
  })
  return lights
}

export class VehicleEffects {
  constructor(stage, parts, truck) {
    const group = new T.Group()
    const texture = glowTexture()
    if (truck) Object.assign(this, truck.lights(parts, group, texture, lamp, headlightBeam))
    else Object.assign(this, bikeLights(parts, group, texture))
    this.smoke = exhaustSmoke(truck)
    group.add(this.smoke)
    stage.add(group)
    this.switches = { headlight: false, tail: false, brake: false, smoke: false }
    this.signal = null
    this.phase = 0
    this.setEnabled(false)
  }
  setEnabled(enabled) {
    if (this.enabled === enabled) return
    this.enabled = enabled
    this.apply()
  }
  active(name) {
    return this.signal === name || this.switches[name] === true
  }
  // ウインカーの消灯区間も、スイッチを切るまでは展示照明を落としたままにする。
  get lightsOn() {
    const { headlight, tail, brake } = this.switches
    return this.enabled && (headlight || tail || brake || this.signal !== null)
  }
  get flashing() {
    return this.phase < blinkPeriod / 2
  }
  toggle(name) {
    if (name in this.switches) this.switches[name] = !this.switches[name]
    else {
      this.signal = this.signal === name ? null : name
      this.phase = 0
    }
    this.apply()
  }
  apply() {
    const { headlight, tail, brake, smoke } = this.switches
    this.beam.visible = this.enabled && headlight
    this.head(this.beam.visible ? 2.45 : 0)
    this.rear(this.enabled ? (brake ? 2.05 : tail ? 0.65 : 0) : 0)
    const flashing = this.enabled && this.flashing
    this.indicators[0](flashing && (this.signal === 'left' || this.signal === 'hazard'))
    this.indicators[1](flashing && (this.signal === 'right' || this.signal === 'hazard'))
    this.smoke.visible = this.enabled && smoke
    if (!this.smoke.visible) this.smoke.material.uniforms.time.value = 0
  }
  update(dt) {
    if (!this.enabled) return false
    let changed = false
    if (this.signal) {
      const wasOn = this.flashing
      this.phase = (this.phase + dt) % blinkPeriod
      if (wasOn !== this.flashing) {
        this.apply()
        changed = true
      }
    }
    if (this.smoke.visible) {
      this.smoke.material.uniforms.time.value += dt
      changed = true
    }
    return changed
  }
}
