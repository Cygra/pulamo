import { model } from '../model/tools.js'
import { tractor } from './tractor.js'
import { cab } from './cab.js'
import { trim } from './trim.js'
import { trailer } from './trailer.js'

export function kotetsu() {
  return model(
    () => {
      tractor()
      cab()
      trim()
      trailer()
    },
    {},
    null
  )
}

// 説明書の黒丸の参照番号。先の工程で作ったユニットは合流するまで別の台で待機。
export const inputs = [
  [],
  [],
  [1, 2],
  [3],
  [4],
  [],
  [6],
  [7],
  [],
  [8, 9],
  [10],
  [],
  [],
  [],
  [11, 12, 14],
  [],
  [],
  [],
  [13, 15, 16, 17, 18],
  [5, 19],
  [20],
  [],
  [],
  [22, 23],
  [],
  [24, 25],
  [],
  [26, 27],
  [21, 28],
]
const assemblies = []
inputs.forEach((ids, i) => assemblies.push(new Set([i + 1, ...ids.flatMap((n) => [...assemblies[n - 1]])])))
export const visibleAt = ({ step }, n) => assemblies[n - 1].has(step)
export function workingParts(parts, n) {
  const id = { 10: 9, 20: 19, 29: 28 }[n]
  return parts.filter((p) => (id ? visibleAt(p.userData, id) : p.userData.step === n))
}
// 工程番号、実際に運ぶ部組み、取付順、初期変位 (mm)。
const joins = {
  3: [[2, 1, 0, 0, 22]],
  10: [[9, 1, 0, -47, 0]],
  15: [
    [12, 1, -24, 0, 0],
    [14, 2, -23, 0, 0],
  ],
  19: [
    [13, 1, -29, 0, 0],
    [16, 2, 0, 0, 28],
    [17, 3, 0, 0, 29],
    [18, 4, 0, 26, 0],
  ],
  20: [[19, 1, 0, 57, 0]],
  24: [[22, 1, 0, -49, 0]],
  26: [[25, 4, 0, -24, 0]],
  28: [[27, 1, 0, -25, 0]],
  29: [[28, 1, 0, 61, 0]],
}
export function plan(parts, n) {
  const motions = []
  const add = (set, [order, x, y, z]) => {
    if (set.length) motions.push({ parts: set, order, offset: [x, y, z, 0] })
  }
  const split = (set, move) => {
    for (const s of [-1, 1])
      add(
        set.filter((p) => Math.sign(p.userData.center.z) === s),
        move.map((v, i) => (i === 3 ? v * s : v))
      )
  }
  const fresh = parts.filter((p) => p.userData.step === n)
  const moves = new Map()
  for (const p of fresh) {
    const a = p.userData.move
    if (!a) continue
    const side = p.userData.unit || n === 21 || n === 24 || n === 5 ? Math.sign(p.userData.center.z) : 0
    const key = a.join() + '/' + side
    if (!moves.has(key)) moves.set(key, [])
    moves.get(key).push(p)
  }
  for (const group of moves.values()) add(group, group[0].userData.move)
  for (const [id, ...move] of joins[n] || []) {
    const unit = parts.filter((p) => visibleAt(p.userData, id))
    if (move[3]) split(unit, move)
    else add(unit, move)
  }
  // 先にタイヤとポリキャップを組み、組み上がった車輪を軸の両端から差し込む。
  if (n === 4 || n === 26)
    split(
      fresh.filter((p) => p.userData.unit),
      [6, 0, 0, 30]
    )
  if (n === 2) split(fresh, [8, 0, 0, 19])
  // 小組みを先に作り、取付先までまとめて運ぶ。左右の部材は車体の外側から入れる。
  const select = (...codes) => fresh.filter((p) => codes.includes(p.userData.code))
  if (n === 5) {
    add(select('I21', 'I22'), [2, 0, -17, 0])
    split(select('T-N6', 'ML-f'), [7.5, 0, 0, 19])
    add(select('GKM6', 'GKM7', 'GKM8'), [7.5, 12, 0, 0])
  }
  if (n === 13) add(select('WB-D5', 'WB-D6'), [2.5, -9, 0, 0])
  if (n === 15) add(select('F#M15', 'F#M25'), [4.5, 0, 14, 0])
  if (n === 19) add(select('F#N1', 'F#N4', 'F#N5'), [6.5, 0, 19, 0])
  if (n === 27) add(select('T-N4', 'F#N51'), [2.5, 12, 0, 0])
  if (n === 7) add(fresh, [3, 0, -33, 0])
  if (n === 21)
    split(
      fresh.filter((p) => /^MMG-G(?!12)/.test(p.userData.code)),
      [4.5, 0, 0, 23]
    )
  if (n === 24)
    split(
      fresh.filter((p) => p.userData.code.startsWith('K2N')),
      [2.5, 0, 0, 32]
    )
  if (n === 9) add(select('A4', 'A12', 'FU-C23'), [3, 0, 30, 0])
  if (n === 22)
    add(
      fresh.filter((p) => ['T16', 'T17'].includes(p.userData.code)),
      [5.5, 0, -9, 0]
    )
  // 選択用の名前順と製作順で配列が違っても、検査と描画で同一の経路をたどる。
  motions.sort(
    (a, b) => a.order - b.order || a.offset[2] - b.offset[2] || a.offset[1] - b.offset[1] || a.offset[0] - b.offset[0]
  )
  // 逆順に変位を足し、同じ部品が二度動く場合にも前区間の終点と次の始点を一致させる。
  const offsets = new Map()
  for (const m of [...motions].reverse()) {
    const end = offsets.get(m.parts[0]) || [0, 0, 0, 0]
    const start = end.map((v, i) => v + m.offset[i])
    m.points = [start, end]
    m.pivot = [0, 0]
    m.lengths = [0, Math.hypot(...m.offset)]
    for (const p of m.parts) offsets.set(p, start)
  }
  let time = 0
  for (const m of motions) {
    m.start = time
    m.seconds = n === 29 ? 3.4 : Math.min(1.7, 0.46 + m.lengths[1] * 0.014)
    time += m.seconds
  }
  return motions
}
