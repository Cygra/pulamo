import { Group } from 'three'
import { model, vec, palette } from '../../model/tools.js'
import { hull, structures, stand, rakeBow } from './hull.js'
import { bridge, boats, towers } from './bridge.js'
import { foredeck, fittings } from './rig.js'
import { etching } from './etch.js'
import { aircraft } from './aircraft.js'
export { paintRefs } from './parts.js'
export { steps, info } from './guide.js'

export const view = {
  scale: 1220 / 239,
  contacts: [
    [-39, 0],
    [0, 0],
    [39, 0],
  ],
  yaw: 0.64,
  pitch: 0.25,
  span: 930,
  centerY: 234,
}
// 船尾の舵とスクリューは下から、甲板上の機器は取り付ける側から見る。
export const angles = {
  1: [0.52, 0.54],
  2: [0.46, 0.56],
  3: [-0.83, 0.49],
  4: [-1.02, -0.34],
  5: [-0.74, 0.56],
  6: [2.49, 0.53],
  7: [0.68, 0.39],
  8: [0.74, 0.43],
  9: [0.76, 0.19],
  10: [0.58, 0.36],
  11: [-0.65, 0.26],
  12: [0.85, 0.59],
  13: [0.54, 0.44],
  14: [0.57, 0.49],
  15: [0.87, 0.37],
  16: [0.75, 0.36],
  17: [2.52, 0.47],
  18: [-0.93, 0.31],
  19: [-0.62, 0.5],
  20: [0.38, 0.36],
  21: [-2.63, 0.47],
  22: [0.63, 0.21],
}
export function build() {
  return rakeBow(
    model(
      () => {
        hull()
        structures()
        boats()
        bridge()
        towers()
        foredeck()
        aircraft()
        fittings()
        etching()
        stand()
      },
      {},
      null
    )
  )
}

// 40123 の黒丸参照。舟艇・機体などは先に組み、左右舷の工程で別々に搭載する。
const joins = {
  12: [
    ['bridge', 1, 0, 21, 0],
    ['vent', 2, 0, 21, 0],
  ],
  15: [['rack', 1, 0, 26, 0]],
  16: [['radar', 3, 0, 27, 0]],
  17: [['stack', 2, 0, 22, 0]],
  18: [['gate', 2, 0, 28, 0]],
  20: [
    ['port', 4, 0, 0, 26],
    ['beaver', 5, 0, 29, 0],
  ],
  21: [
    ['starboard', 4, 0, 0, -26],
    ['folded', 5, 16, 10, 0],
    ['open', 6, 0, 38, 0],
  ],
}
const units = { 7: 'bridge', 8: 'bridge', 9: 'radar', 10: 'stack', 11: 'gate', 14: 'rack' }
const unit = (data) => data.unit || units[data.step]
const fitted = new Map()
for (const [n, sets] of Object.entries(joins)) for (const [id] of sets) fitted.set(id, +n)
export function visibleAt(d, n) {
  if (d.step === n || (n === 8 && d.step === 7)) return true
  if (d.step > n || units[n] || n === 6 || n === 19) return false
  return !unit(d) || fitted.get(unit(d)) <= n
}
export function workingParts(parts, n) {
  return parts.filter((p) => p.userData.step === n || fitted.get(unit(p.userData)) === n)
}
export function plan(parts, n) {
  const moves = new Map()
  function add(p, m) {
    if (!m) return
    const key = m.join()
    if (!moves.has(key))
      moves.set(key, {
        parts: [],
        order: m[0],
        points: [
          [...m.slice(1), 0],
          [0, 0, 0, 0],
        ],
        pivot: [0, 0],
        lengths: [0, Math.hypot(...m.slice(1))],
      })
    moves.get(key).parts.push(p)
  }
  for (const p of parts) if (p.userData.step === n) add(p, p.userData.move)
  for (const [id, ...m] of joins[n] || []) for (const p of parts) if (unit(p.userData) === id) add(p, m)
  // 最後は完成した船を水平に保ったまま、先に組んだ展示台へ降ろす。
  if (n === 22) for (const p of parts) if (p.userData.step < 22) add(p, [4, 0, 31, 0])
  let time = 0
  return [...moves.values()]
    .sort(
      (a, b) =>
        a.order - b.order ||
        a.points[0][2] - b.points[0][2] ||
        a.points[0][1] - b.points[0][1] ||
        a.points[0][0] - b.points[0][0]
    )
    .map((m) => {
      m.start = time
      m.seconds = 0.48 + Math.min(1.54, m.lengths[1] * 0.025)
      time += m.seconds
      return m
    })
}
export function effects(scale) {
  return {
    outlets: [vec([2.6, 79.55, 0]).multiplyScalar(scale)],
    lights(parts, group, texture, lamp) {
      const beam = new Group()
      group.add(beam)
      const light = (key, p, v, color, size) => {
        const materials = parts
          .flatMap((p) => p.children)
          .filter((m) => m.material.name === palette[key][0])
          .map((m) => m.material)
        return lamp(
          group,
          texture,
          p.map((x) => x * scale),
          v,
          size,
          color,
          materials
        )
      }
      const port = light('sPort', [-20, 67, 22.25], [-0.36, 0, 1], 0xff250a, 57)
      const stbd = light('sStbd', [-20, 67, -22.25], [-0.36, 0, -1], 0x11ff85, 57)
      const mast = light('sLamp', [-60.6, 90, 0], [-1, 0, 0], 0xffefb8, 43)
      const rear = light('sStern', [114, 59.4, 0], [1, 0, 0], 0xffe7b8, 56)
      return {
        beam,
        head: (level) => {
          port(level)
          stbd(level)
          mast(level)
        },
        rear,
        indicators: [() => {}, () => {}],
      }
    },
  }
}
