import { Group, Vector3 } from 'three'
import {
  model,
  part,
  mat,
  print,
  patch,
  bar,
  disc,
  vec,
  group,
  label,
  pi,
  tau,
  spline,
  box,
  palette,
} from '../../model/tools.js'
export * from '../../model/tools.js'

Object.assign(palette, {
  enamel: ['ホワイト（光沢）', 0xf9f9f6, 0.11, 0.27],
  rotor: ['ディスク面', 0xc3c4c5, 0.78, 0.3],
  metalblack: ['ミュート・ブラック・メタリック', 0x565658, 0.54, 0.27],
  graphite: ['フレーム色', 0x36353b, 0.46, 0.33],
  deepblue: ['ブルー', 0x0854b1, 0.14, 0.32],
  lightgrey: ['グレー', 0x424757, 0.04, 0.61],
  ink: ['タイヤの溝', 0x0a0a0c, 0, 0.91],
  signal: ['クリヤーオレンジ', 0xff6206, 0.25, 0.21, 0.89],
  brake: ['クリヤーレッド', 0xe41710, 0.22, 0.18, 0.89],
  prism: ['レンズ', 0xe4eff4, 0.41, 0.15, 0.56],
  bikeChrome: ['メッキ', 0xdee0e3, 0.97, 0.13],
  magnesium: ['キャリパー', 0x928272, 0.59, 0.35],
})
export const refs = (table) => new Map(Object.entries(table).map(([k, v]) => [palette[k][0], v]))
export const lr = (s) => (s > 0 ? '左' : '右')
export const pos = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export function make(build, raw) {
  const result = model(build, {}, null)
  const copies = {}
  for (const p of result.children) {
    const d = p.userData
    const i = (copies[d.code] = (copies[d.code] || 0) + 1)
    d.id = d.code + (i === 1 ? '' : '.' + i)
    const material = d.raw ?? raw(d.code)
    d.mould = Array.isArray(material) ? material : [...palette[material].slice(1, 4), palette[material][4] ?? 1]
    const used = new Set(p.children.map((m) => m.material))
    d.paints = Object.keys(palette).filter((k) => !['decal', 'ink'].includes(k) && used.has(mat(k)))
  }
  return result
}
export function piece(step, code, name, fn, marks = [], details = {}) {
  const o = part(step, String(code), name, fn)
  Object.assign(o.userData, { marks, ...details })
  return o
}
// 取付前の部組みは独立した作業台に置く。工程の参照は一段ずつ遡る。
export function sequence(inputs, routes, select = (p) => true) {
  const sets = []
  for (const [i, a] of inputs.entries()) sets.push(new Set([i + 1, ...a.flatMap((n) => [...sets[n - 1]])]))
  function visibleAt(d, n) {
    return sets[n - 1].has(d.step) && select(d, n)
  }
  function moving(parts, n, id) {
    return parts.filter(
      ({ userData: d }) => visibleAt(d, n) && (typeof id === 'number' ? visibleAt(d, id) : d.id === id)
    )
  }
  function workingParts(parts, n) {
    const fresh = parts.filter((p) => p.userData.step === n)
    return fresh.length ? fresh : moving(parts, n, inputs[n - 1].at(-1))
  }
  function plan(parts, n) {
    let start = 0
    // 部組みは先に離れた位置で作る。後でユニットとして動く分だけ各部品の経路を平行移動。
    const paths = routes[n] ?? []
    const parked = new Map()
    const moves = [...paths]
      .reverse()
      .map(([id, ...path]) => {
        const set = (Array.isArray(id) ? id : [id]).flatMap((key) => moving(parts, n, key))
        const end = parked.get(set[0]) ?? [0, 0, 0]
        const points = [...path, [0, 0, 0]].map((v) => [...v.map((x, i) => x + end[i]), 0])
        for (const p of set) parked.set(p, points[0])
        return { parts: set, pivot: [0, 0], points }
      })
      .reverse()
    return moves.map(({ parts: set, points, pivot }) => {
      const lengths = [0]
      for (let j = 1; j < points.length; j++)
        lengths.push(lengths.at(-1) + vec(points[j]).distanceTo(vec(points[j - 1])))
      const seconds = 0.46 + Math.min(1.25, lengths.at(-1) * 0.016)
      const move = { parts: set, pivot, points, lengths, seconds, start }
      start += seconds
      return move
    })
  }
  return { visibleAt, workingParts, plan }
}
export function lights(scale, outlets, direction = [1, 0.22, 0]) {
  return {
    axis: vec(direction).normalize(),
    outlets: outlets.map((a) => vec(a).multiplyScalar(scale)),
    lights(parts, root, texture, lamp, beamAt) {
      const beam = new Group()
      root.add(beam)
      function channel(key, color, size) {
        const bulbs = parts
          .filter((p) => p.userData.lamp === key)
          .map((p) => {
            const d = p.userData
            const at = (d.source ? vec(d.source) : d.center.clone()).multiplyScalar(scale).toArray()
            const normal = [d.center.x < 0 ? -1 : 1, 0.05, 0.19 * Math.sign(d.center.z)]
            if (key === 'head') beam.add(beamAt(at))
            const materials = p.children
              .filter((m) => ['signal', 'brake', 'prism'].some((k) => m.material.name === palette[k][0]))
              .map((m) => m.material)
            return lamp(root, texture, at, normal, size, color, materials)
          })
        return (v) => bulbs.forEach((f) => f(v))
      }
      const indicators = ['left', 'right'].map((k) => {
        const light = channel(k, 0xff8504, 79)
        return (on) => light(on ? 2 : 0)
      })
      return { head: channel('head', 0xffedbc, 213), rear: channel('rear', 0xff1308, 143), indicators, beam }
    },
  }
}
export const turn = (s) => ({ lamp: s === 1 ? 'left' : 'right' })
export function screws(step, code, name, x, y, z, r, depth, s, m = 'silver') {
  piece(
    step,
    code,
    name,
    () => {
      disc(x, y, z, r, depth, m, 16)
      const end = z + s * (depth / 2 + 0.37)
      disc(x, y, end, r * 1.72, 0.72, m, 24)
      for (const t of [0, pi / 2]) box([x, y, end + s * 0.37], [r * 2.4, 0.2, 0.035], 'gun', 0, [0, 0, t])
    },
    [],
    { raw: 'steel' }
  )
}
export function letters(title, color = '#fff', sub = '', style = 'bold italic', base = 'decal') {
  return print(
    512,
    172,
    (c, w, h) => {
      c.textAlign = 'center'
      c.fillStyle = color
      c.font = style + ' 134px Arial, sans-serif'
      c.fillText(title, w / 2, sub ? 110 : 135, w - 8)
      if (sub) {
        c.fillStyle = '#d61f21'
        c.font = 'bold italic 49px Arial'
        c.fillText(sub, w / 2, 161, w - 12)
      }
    },
    base
  )
}
export function emblem(x, y, z, w, h, m, s = 1, tilt = 0) {
  label([x, y, z], w, h, m, s === 1 ? 0 : pi, tilt * s)
}
export function rod(a, b, w, h, m, r = 0.1) {
  const v = vec(b).sub(vec(a))
  const o = box(pos(a, b, 0.5), [v.length(), h, w], m, r)
  o.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), v.normalize())
  return o
}
export function studs(x, y, z, r, n, size, m = 'silver', phase = 0) {
  for (let i = 0; i < n; i++) {
    const t = phase + (i * tau) / n
    disc(x + r * Math.cos(t), y + r * Math.sin(t), z, size, size * 0.72, m, 6)
  }
}
// 車体の長手方向に直交する断面。順に X・下面・上面・半幅・Z 中心。
const power = (value, k) => Math.sign(value) * Math.abs(value) ** k
export function surface(rows, round = 0.72) {
  return (u, v) => {
    const [x, b, t, w, c = 0] = spline(rows, u)
    return [x, (b + t + (t - b) * power(Math.sin(v), round)) / 2, c + power(Math.cos(v), round) * w]
  }
}
export function hull(rows, m, round = 0.72, from = -pi / 2, to = pi * 1.5) {
  const at = surface(rows, round)
  patch((rows.length - 1) * 5, 36, (u, v) => at(u, from + (to - from) * v), m)
  for (const u of [0, 1]) {
    const p = at(u, 0),
      e = at(u, pi)
    patch(1, 36, (a, b) => pos(pos(p, e, 0.5), at(u, from + b * (to - from)), a), m)
  }
  return at
}
// 曲面の上に密着するマーク。左右で読む向きを変える。
export function transfer(at, s, a, b, lo, hi, m) {
  patch(
    32,
    14,
    (u, v) => {
      const angle = lo + (hi - lo) * v
      const p = at(s === 1 ? a + (b - a) * u : b - (b - a) * u, s === 1 ? angle : pi - angle)
      p[2] += 0.045 * s
      return p
    },
    m
  )
}
export function winding(a, b, r, turns) {
  const axis = vec(b).sub(vec(a))
  const v = axis
    .clone()
    .cross(vec([0, 0, 1]))
    .normalize()
  const points = Array.from({ length: turns * 16 + 1 }, (_, i) => {
    const t = (i * pi) / 8
    return vec(a)
      .addScaledVector(axis, i / (turns * 16))
      .addScaledVector(v, r * Math.cos(t))
      .add(new Vector3(0, 0, r * Math.sin(t)))
      .toArray()
  })
  return points
}
export function gauge(r, x, y, z, km = true, max = km ? 180 : 14) {
  group([x, y, z], [0, 0, -0.48], () => {
    bar([0, -2.4, 0], [0, 0, 0], r, 'bikeChrome')
    bar([0, 0.01, 0], [0, 0.1, 0], r - 0.33, 'flat')
    label(
      [0, 0.13, 0],
      r * 1.83,
      r * 1.83,
      print(256, 256, (c) => {
        c.translate(128, 128)
        c.font = 'bold 21px Arial'
        c.textAlign = 'center'
        const ticks = km ? max / 20 : max
        for (let i = 0; i <= ticks * 5; i++) {
          const t = (i / (ticks * 5) - 0.5) * 4.9
          c.save()
          c.rotate(t)
          c.fillStyle = i > ticks * 4 && !km ? '#e55' : 'white'
          c.fillRect(-2, -122, 4, i % 5 === 0 ? 19 : 9)
          if (i % 5 === 0) c.fillText(i * (km ? 4 : 0.2), 0, -78)
          c.restore()
        }
        c.fillStyle = 'white'
        c.fillText(km ? 'km/h' : '×1000', 0, 43)
        c.fillStyle = '#ff4331'
        c.rotate(-2.32)
        c.fillRect(-4, -101, 8, 120)
      }),
      0,
      0,
      -pi / 2
    )
  })
}
