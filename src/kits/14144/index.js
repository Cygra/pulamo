import { model } from '../../model/tools.js'
import { engine } from './engine.js'
import { frame } from './frame.js'
import { running } from './running.js'
import { exhaust } from './exhaust.js'
import { frontEnd } from './front.js'
import { body } from './body.js'
export { paintRefs } from './kit.js'
export { info, steps } from './guide.js'
export { effects } from './lights.js'
export const customCode = (code) => /^[PRSTV]/.test(code)
export const separationAxes = [
  [1, Math.tan(0.422), 0],
  [Math.tan((25 * Math.PI) / 180), 1, 0],
]
export const view = {
  scale: 1220 / 178,
  contacts: [
    [-64, 0],
    [57.25, 0],
  ],
  yaw: 2.61,
  pitch: 0.168,
  span: 1130,
  centerY: 318,
}
export function build() {
  return model(
    () => {
      engine()
      frame()
      running()
      exhaust()
      frontEnd()
      body()
    },
    {},
    null
  )
}

// 部組みを作業台で組む工程では、未接合の本体は待機させる。
const inputs = {
  1: [],
  6: [],
  8: [5, 7],
  9: [],
  11: [],
  12: [10],
  13: [11, 12],
  14: [8, 13],
  20: [],
  21: [19, 20],
  22: [],
  23: [21, 22],
  24: [],
  29: [23, 28],
  30: [],
  31: [29, 30],
  35: [],
  36: [34, 35],
  39: [],
  40: [38, 39],
}
const assemblies = []
for (let n = 1; n <= 40; n++)
  assemblies.push(new Set([n, ...(inputs[n] || [n - 1]).flatMap((i) => [...assemblies[i - 1]])]))
export const visibleAt = ({ step }, n) => assemblies[n - 1].has(step)
const joins = {
  8: [[5, 1, 0, -50, 0]],
  10: [[9, 4, 0, 18, 0]],
  13: [[11, 1, 35, 0, 0]],
  14: [[13, 1, 54, 0, 0]],
  21: [[20, 3, 0, -38, 0]],
  23: [[22, 1, -19, 0, 0]],
  29: [[28, 1, -17, -36, 0]],
  31: [[30, 3, -23, 0, 0]],
  36: [[35, 1, 0, 0, 18, true]],
  40: [[39, 1, 0, 20, 0]],
}
export function workingParts(parts, n) {
  const unit = joins[n]?.[0][0]
  return parts.filter((p) => p.userData.step === n || (unit && visibleAt(p.userData, unit)))
}
export function plan(parts, n) {
  const moves = []
  const add = (ps, [order, x, y, z]) => {
    if (ps.length) moves.push({ parts: ps, order, offset: [x, y, z, 0] })
  }
  const fresh = parts.filter((p) => p.userData.step === n)
  const byMove = new Map()
  for (const p of fresh) {
    const m = p.userData.move
    if (!m) continue
    if (!byMove.has(m.join())) byMove.set(m.join(), [])
    byMove.get(m.join()).push(p)
  }
  for (const ps of byMove.values()) add(ps, ps[0].userData.move)
  for (const [id, order, x, y, z, split] of joins[n] || []) {
    const ps = parts.filter((p) => visibleAt(p.userData, id))
    if (split)
      for (const s of [1, -1])
        add(
          ps.filter((p) => Math.sign(p.userData.center.z) === s),
          [order, x, y, z * s]
        )
    else add(ps, [order, x, y, z])
  }
  const carry = (codes, ...move) =>
    add(
      parts.filter((p) => codes.split(' ').includes(p.userData.code)),
      move
    )
  if (n === 11) carry('B39', 2.5, 0, 0, -12)
  if (n === 12) carry('D1 D2 C10', 4, 14, 0, 0)
  if (n === 17) add(fresh, [6, 22, -16, 0])
  if (n === 15) carry('C3 C4 D21', 3, 0, 23, 0)
  if (n === 21) moves.find((m) => m.order === 3).parts.push(...fresh.filter((p) => p.userData.code === 'E1'))
  if (n === 31) moves.find((m) => m.order === 3).parts.push(...fresh)
  // 取付順は、部品一覧の並べ替えに影響されないよう変位も含めて確定する。

  moves.sort(
    (a, b) => a.order - b.order || a.offset[2] - b.offset[2] || a.offset[1] - b.offset[1] || a.offset[0] - b.offset[0]
  )
  const positions = new Map()
  for (const m of [...moves].reverse()) {
    const end = positions.get(m.parts[0]) || [0, 0, 0, 0]
    const start = m.offset.map((d, i) => d + end[i])
    for (const p of m.parts) positions.set(p, start)
    m.points = [start, end]
    m.pivot = [0, 0]
    m.lengths = [0, Math.hypot(...m.offset)]
  }
  let time = 0
  for (const m of moves) {
    m.start = time
    m.seconds = Math.min(1.82, 0.52 + 0.026 * m.lengths[1])
    time += m.seconds
  }
  return moves
}
