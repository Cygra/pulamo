import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { kotetsu, inputs, visibleAt as truckVisibleAt, plan as truckPlan } from './kotetsu/index.js'
import { machining } from './kotetsu/cuts.js'
import { truckEffects } from './kotetsu/lights.js'
import { wheelX } from './kotetsu/parts.js'
import { motorcycle } from './model/index.js'
import { VehicleEffects } from './effects.js'
import { visibleAt } from './steps.js'
import { plan, applyPlan } from './motion.js'
import { palette, pi, tau } from './model/tools.js'

function platform() {
  const table = new T.Group()
  const add = (geo, m, y) => {
    const o = new T.Mesh(geo, m)
    o.position.y = y
    table.add(o)
    return o
  }
  const side = (rt, rb, y, h, color, metalness = 0.32) => {
    const o = add(
      new T.CylinderGeometry(rt, rb, h, 180),
      new T.MeshStandardMaterial({ color, roughness: 0.46, metalness }),
      y
    )
    o.receiveShadow = true
  }
  side(666, 660, -45, 14, 0x2e3032)
  side(681, 681, -35, 11, 0x9a9b9e)
  side(688, 687, -17, 28, 0xdadbdb)
  side(685, 688, -1.7, 3, 0xe8e8e7)
  const top = add(
    new T.CircleGeometry(685, 192),
    new T.MeshStandardMaterial({ color: 0xbfc0c1, roughness: 0.66, metalness: 0.07 }),
    0
  )
  top.rotation.x = -pi / 2
  top.receiveShadow = true
  for (const r of [646, 679]) {
    const line = add(new T.RingGeometry(r, r + 1.25, 192), new T.MeshBasicMaterial({ color: 0xc6c7c7 }), 0.45)
    line.rotation.x = -pi / 2
  }
  const ticks = new T.InstancedMesh(new T.BoxGeometry(1.5, 1, 1), new T.MeshBasicMaterial({ color: 0xb4b5b6 }), 120)
  for (let i = 0; i < 120; i++) {
    const obj = new T.Object3D()
    obj.rotation.y = (i * tau) / 120
    obj.translateZ(664)
    obj.position.y = 0.56
    obj.scale.z = i % 10 ? 6 : 15
    obj.updateMatrix()
    ticks.setMatrixAt(i, obj.matrix)
  }
  table.add(ticks)
  const mark = add(new T.BoxGeometry(9, 27, 6), new T.MeshStandardMaterial({ color: 0xe9311c }), -16)
  mark.position.z = 686
  return table
}
function contact(x, y, z, a, b, opacity, hardness = 1) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (let i = 0; i <= 50; i++) grad.addColorStop(i / 50, 'rgba(26,23,27,' + (1 - (i / 50) ** hardness) ** 2 + ')')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity, depthWrite: false })
  const obj = new T.Mesh(new T.PlaneGeometry(a, b), m)
  obj.rotation.x = -pi / 2
  obj.position.set(x, y, z)
  return obj
}

export class Studio {
  constructor(canvas, selection = false, { fullLighting = false } = {}) {
    const truck = selection === true
    const kit = (this.kit = typeof selection === 'object' ? selection : null)
    this.canvas = canvas
    const renderer = (this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    }))
    const gl = renderer.getContext()
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    const software = debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
    this.software = software
    renderer.setPixelRatio(Math.min(software ? 1 : 2, window.devicePixelRatio || 1))
    renderer.toneMapping = T.NeutralToneMapping
    renderer.toneMappingExposure = 0.87
    renderer.shadowMap.enabled = !software
    renderer.shadowMap.type = T.PCFSoftShadowMap
    const scene = (this.scene = new T.Scene())
    const generator = new T.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    // ソフトウェア描画時は室内の反射マップだけを小さくし、パーツの形状は保つ。
    const size = software && !fullLighting ? 128 : 256
    scene.environment = generator.fromScene(room, 0.035, 0.1, 100, { size }).texture
    room.dispose()
    generator.dispose()
    const fill = new T.HemisphereLight(0xfffaff, 0xf3eff1)
    const light = new T.DirectionalLight(0xfff8ea)
    light.position.set(-700, 2140, 990)
    light.castShadow = true
    light.shadow.mapSize.set(2048, 2048)
    Object.assign(light.shadow.camera, { left: -930, right: 930, top: 930, bottom: -930, near: 200, far: 4200 })
    light.shadow.bias = -0.00026
    light.shadow.normalBias = 1.65
    light.shadow.intensity = 0.72
    const rim = new T.DirectionalLight(0xe4efff)
    rim.position.set(540, 830, -1400)
    scene.add(fill, light, rim)
    // ランプの発光と光のにじみはそのままに、展示用の照明だけを絞る。
    this.dimming = 0
    this.setLighting = (level) => {
      scene.environmentIntensity = 0.76 * level
      fill.intensity = 0.47 * level
      light.intensity = 1.7 * level
      rim.intensity = 1.72 * level
      this.effects.smoke.material.uniforms.lighting.value = level
    }
    this.stage = new T.Group()
    this.truck = truck
    this.scale = kit ? kit.view.scale : truck ? 3.25 : 1
    this.visibleAt = kit ? kit.visibleAt : truck ? truckVisibleAt : visibleAt
    const vehicle = kit ? kit.build() : truck ? kotetsu() : motorcycle()
    vehicle.scale.setScalar(this.scale)
    this.parts = vehicle.children
      .slice()
      .sort((a, b) => a.userData.step - b.userData.step || a.name.localeCompare(b.name, 'ja', { numeric: true }))
    this.plans = Array.from({ length: kit ? kit.steps.length : truck ? inputs.length : 16 }, (_, i) =>
      (kit ? kit.plan : truck ? truckPlan : plan)(this.parts, i + 1)
    )
    this.table = platform()
    this.table.add(contact(0, 0.6, 0, 1340, 492, 0.36, 1.1), contact(0, 1, 0, 1070, 318, 0.26, 1.6))
    for (const [x, z] of kit
      ? kit.view.contacts.map(([x, z]) => [x * this.scale, z * this.scale])
      : truck
        ? wheelX.flatMap((x) => [-96, 96].map((z) => [x * this.scale, z]))
        : [
            [-414, 0],
            [405, 0],
            [109, 82],
            [109, -82],
          ]) {
      this.table.add(contact(x, 1, z, 262, 122, 0.58), contact(x, 1, z, 144, 74, 0.85))
    }
    this.shadow = contact(0, -54, 0, 1680, 1680, 0.6, 7)
    this.stage.add(vehicle, this.table, this.shadow)
    scene.add(this.stage)
    this.camera = new T.PerspectiveCamera(15, 1, 1, 14000)
    this.center = new T.Vector3(0, 304, 0)
    this.span = 1190
    this.minWidth = 1540
    this.offsetY = 0
    this.pan = new T.Vector2()
    this.hits = new T.Raycaster()
    this.setupPaint()
    if (truck)
      for (const part of this.parts) {
        part.cut = machining(part)
        if (part.cut) part.add(part.cut.stock)
      }
    this.effects = new VehicleEffects(
      this.stage,
      this.parts,
      kit ? kit.effects(this.scale) : truck ? truckEffects(this.scale) : null
    )
    this.setLighting(1)
    this.yaw = 0.59
    this.pitch = 0.167
    this.zoom = 1
  }
  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
  }
  update(dt) {
    const changed = this.effects.update(dt)
    const target = this.effects.lightsOn ? 1 : 0
    if (this.dimming === target) return changed
    const step = dt / 0.32
    this.dimming = T.MathUtils.clamp(target, this.dimming - step, this.dimming + step)
    this.setLighting(1 - 0.39 * this.dimming)
    return true
  }
  render() {
    const { camera, center, scene } = this
    const span = Math.max(this.span, this.minWidth / camera.aspect) / this.zoom
    const d = span / (2 * Math.tan((camera.fov * pi) / 360))
    this.stage.rotation.y = this.yaw
    this.stage.position
      .copy(center)
      .applyAxisAngle(new T.Vector3(0, 1, 0), this.yaw)
      .negate()
    camera.near = Math.max(4, d - 1650)
    camera.far = d + 1650
    camera.position.set(0, Math.sin(this.pitch) * d, Math.cos(this.pitch) * d)
    camera.lookAt(0, 0, 0)
    camera.setViewOffset(
      this.canvas.width,
      this.canvas.height,
      -this.pan.x * this.canvas.width,
      -(this.offsetY + this.pan.y) * this.canvas.height,
      this.canvas.width,
      this.canvas.height
    )
    camera.updateProjectionMatrix()
    this.renderer.render(scene, camera)
  }
  setupPaint() {
    // ランナーの写真に合わせ、A と別体カウルは白、B・C は黒、E はメッキ、F は透明。
    const colors = { A: palette.raw[1], B: 0x222328, C: 0x222328, D: 0xadb0b6, E: 0xe0e4e9, F: 0xbcd1dc }
    for (const p of this.parts) {
      const { center, size, code, mould } = p.userData
      const uniforms = {
        mould: { value: new T.Color(mould ? mould[0] : code === 'CW' ? colors.A : colors[code[0]] || 0x87858a) },
        mouldFinish: {
          value: new T.Vector3(
            ...(mould
              ? mould.slice(1)
              : code[0] === 'E'
                ? [0.92, 0.16, 1]
                : code[0] === 'F'
                  ? [0.1, 0.14, 0.4]
                  : [0, 0.45, 1])
          ),
        },
        paintLevel: { value: 2 },
        cutY: { value: new T.Vector2(center.y, Math.max(1, size.y)) },
        selectLevel: { value: 0 },
      }
      p.paint = uniforms
      for (const mesh of p.children) {
        const material = (mesh.material = mesh.material.clone())
        if (this.kit && material.map && material.name === palette.decal[0])
          material.userData.decalStep ??= p.userData.step
        if (mould ? mould[3] < 1 : code[0] === 'F') material.transparent = true
        material.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, uniforms)
          shader.uniforms.lacquer = { value: this.truck && material.name === palette.brown[0] ? 1 : 0 }
          shader.vertexShader =
            'varying float partY;\n' +
            shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npartY = position.y;')
          shader.fragmentShader =
            `varying float partY;
uniform vec3 mould;
uniform vec3 mouldFinish;
uniform vec2 cutY;
uniform float paintLevel;
uniform float selectLevel;
uniform float lacquer;
` +
            shader.fragmentShader
              .replace(
                '#include <map_fragment>',
                `#include <map_fragment>
  float f = smoothstep(-0.06,0.06,paintLevel - (0.5+(partY-cutY.x)/cutY.y));
  if(lacquer>0.)f=smoothstep(-0.06,0.06,paintLevel*1.8-(0.5+(partY-cutY.x)/cutY.y));
  diffuseColor.rgb = mix(mould,diffuseColor.rgb,f);
  diffuseColor.a *= mix(mouldFinish.z,1.,f);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(1.0,0.18,0.04),selectLevel*0.52);
`
              )
              .replace(
                '#include <metalnessmap_fragment>',
                `#include <metalnessmap_fragment>
  metalnessFactor = mix(mouldFinish.x,metalnessFactor,f);
  roughnessFactor = mix(mouldFinish.y,roughnessFactor,f);
  if(lacquer>0.)roughnessFactor=mix(0.52,roughnessFactor,smoothstep(0.51,1.,paintLevel));
  totalEmissiveRadiance += selectLevel*vec3(.62,.035,.005);
`
              )
        }
      }
    }
  }
  display({ mode, number, paint, spread, solo, compact, topInset = 0 }) {
    const finished = mode === 'show' && !solo
    this.effects.setEnabled(finished)
    this.table.visible = this.shadow.visible = finished
    const bounds = new T.Box3(),
      box = new T.Box3()
    for (const p of this.parts) {
      p.position.set(0, 0, 0)
      p.quaternion.identity()
      p.scale.setScalar(1)
    }
    if (!finished && !solo) applyPlan(this.plans[number - 1], 1 - spread)
    for (const p of this.parts) {
      const data = p.userData
      p.visible = solo ? p === solo : finished || this.visibleAt(data, number)
      if (!p.visible) continue
      const current = !solo && !finished && data.step === number
      p.paint.paintLevel.value = current && (data.paints.length || data.marks.length) ? paint : 2
      if (this.truck || this.kit) {
        if (p.cut)
          p.cut.stock.visible = !finished && !solo && (number < p.cut.cutAt || (number === p.cut.cutAt && paint < 0))
        for (const mesh of p.children) {
          if (!mesh.isMesh) continue
          const { decalStep, tip } = mesh.material.userData
          if (decalStep)
            mesh.visible = !!solo || finished || number > decalStep || (number === decalStep && paint >= 0.94)
          if (tip) mesh.position.x = current ? -35.5 * (1 - T.MathUtils.smoothstep(paint, 0, 0.35)) : 0
        }
      }
      p.updateMatrix()
      box.setFromCenterAndSize(data.center, data.size).applyMatrix4(p.matrix)
      if (current && data.code === 'T-N1' && this.truck) box.min.x -= 35.5
      bounds.union(box)
    }
    bounds.min.multiplyScalar(this.scale)
    bounds.max.multiplyScalar(this.scale)
    const size = bounds.getSize(new T.Vector3())
    bounds.getCenter(this.center)
    this.offsetY = compact ? 0.025 : 0
    if (finished && this.kit) {
      const { centerY, span } = this.kit.view
      this.center.set(0, centerY, 0)
      this.span = span
      this.minWidth = compact ? 1470 : 1530
      this.offsetY = compact ? 0.02 : 0
    } else if (finished) {
      this.center.set(0, this.truck ? 173 : 304, 0)
      this.span = this.truck ? 945 : 1200
      this.minWidth = this.truck ? (compact ? 1450 : 1530) : compact ? 1510 : 1570
      this.offsetY = compact ? 0.02 : 0
    } else {
      const diameter = Math.hypot(size.x, size.z)
      this.span = Math.max(diameter * 0.71, size.y + diameter * 0.22) * 1.22
      this.minWidth = diameter * 1.21
      if (compact) this.minWidth *= 0.94
      // 単体では、計器盤を上からのぞき込む向きでも全体が入るよう対角長を確保。
      this.span = Math.max(this.kit ? 6 : this.truck ? 9 : 40, this.span, solo ? size.length() * 1.06 : 0)
      if (compact && solo) {
        this.offsetY = topInset / 2
        this.span /= 1 - topInset
      }
    }
  }
  pick(x, y) {
    const b = this.canvas.getBoundingClientRect()
    this.hits.setFromCamera({ x: (2 * (x - b.left)) / b.width - 1, y: 1 - (2 * (y - b.top)) / b.height }, this.camera)
    const hit = this.hits
      .intersectObjects(
        this.parts.filter((p) => p.visible),
        true
      )
      .find(({ object }) => object.visible && object.parent.visible)
    let part = hit?.object
    while (part && !part.userData.code) part = part.parent
    return part
  }
  highlight(p) {
    if (this.selected) this.selected.paint.selectLevel.value = 0
    this.selected = p
    if (p) p.paint.selectLevel.value = 1
  }
}
