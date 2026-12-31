const inputs = [
  [],
  [1],
  [2],
  [3],
  [],
  [4, 5],
  [6],
  [],
  [8],
  [7, 9],
  [10],
  [11],
  [12],
  [13],
  [14],
  [],
  [15, 16],
  [],
  [17, 18],
  [],
  [19, 20],
  [],
  [21, 22],
  [23],
  [24],
  [25],
  [26],
]
const units = []
for (const parents of inputs) units.push(new Set([units.length + 1, ...parents.flatMap((p) => [...units[p - 1]])]))
export const visibleAt = ({ step }, n) => units[n - 1].has(step)
export function workingParts(parts, n) {
  return parts.filter(
    ({ userData: d }) => d.step === n || (n === 6 && d.step === 5) || unitsAt[n]?.some(([ref]) => visibleAt(d, ref))
  )
}
const unitsAt = {
  10: [[9, 1, 40, -30, 0]],
  17: [[16, 2, 22, -32, 0]],
  19: [[18, 5, 8, 16, 0]],
  21: [[20, 4, 0, -44, 0]],
  23: [[22, 1, 0, 32, 0]],
}
export function plan(parts, n) {
  // 同じ工程で組み上げてからまとめて移す部品は、移動を二回以上持つ。
  const groups = new Map()
  const push = (items, move) => {
    if (!move) return
    const [order, x, y, z] = move
    const k = move.join()
    if (!groups.has(k)) groups.set(k, { parts: [], order, offset: [x, y, z, 0] })
    groups.get(k).parts.push(...items)
  }
  for (const p of parts.filter((p) => p.userData.step === n)) {
    const move = p.userData.move
    if (Array.isArray(move?.[0])) for (const a of move) push([p], a)
    else push([p], move)
  }
  for (const [ref, ...m] of unitsAt[n] || [])
    push(
      parts.filter((p) => visibleAt(p.userData, ref)),
      m
    )
  const choose = (...codes) => parts.filter((p) => codes.includes(p.userData.code))
  if (n === 9) push(choose('J14', 'UB3', 'J29'), [5, 0, 17, 0])
  if (n === 6) {
    push(choose('C23', 'A18'), [1, 8, 3, 0])
    push(choose('J33', 'J34', 'J37', 'M1', 'J17', 'L1', 'J43'), [3, 0, 0, -28])
  }
  const result = [...groups.values()].sort(
    (a, b) => a.order - b.order || a.offset[2] - b.offset[2] || a.offset[0] - b.offset[0] || a.offset[1] - b.offset[1]
  )
  // 先に上がる部組みの移動量を逆順で積算し、下位部品の開始位置を決める。
  const map = new Map()
  for (const m of [...result].reverse()) {
    const end = map.get(m.parts[0]) || [0, 0, 0, 0]
    const start = end.map((v, i) => v + m.offset[i])
    m.points = [start, end]
    m.pivot = [0, 0]
    m.lengths = [0, Math.hypot(...m.offset)]
    for (const p of m.parts) map.set(p, start)
  }
  let clock = 0
  for (const m of result) {
    m.start = clock
    m.seconds = 0.57 + Math.min(1.6, m.lengths[1] * 0.018)
    clock += m.seconds
  }
  return result
}
