// 説明書で枠や丸に囲まれた組立済みユニットの参照関係。
const inputs = [
  [],
  [],
  [],
  [],
  [4],
  [1, 2, 3, 5],
  [6],
  [7],
  [8],
  [9],
  [],
  [11],
  [],
  [13],
  [14],
  [],
  [15, 16],
  [],
  [18],
  [19],
  [20],
  [10, 12],
  [17, 22],
  [21, 23],
  [24],
  [25],
  [],
  [26, 27],
  [28],
]
const units = []
for (const refs of inputs) units.push(new Set([units.length + 1, ...refs.flatMap((n) => [...units[n - 1]])]))
export const visibleAt = ({ step }, n) => units[n - 1].has(step)
export function workingParts(parts, n) {
  return parts.filter((p) => (n === 23 ? visibleAt(p.userData, 17) : p.userData.step === n))
}
// 部組みの取付順と待機位置。座標は模型のmm。
const joins = {
  5: [[4, 7, -25, 0, 0]],
  6: [
    [1, 2, 0, -24, 0],
    [2, 2, 0, -24, 0],
    [3, 2, 0, -24, 0],
  ],
  14: [[13, 11, 0, 35, 0]],
  17: [[16, 2, 0, 0, 25]],
  22: [[12, 4, 0, 43, 0]],
  23: [[17, 1, 0, 48, 0]],
  24: [[21, 1, -12, 62, 0]],
  28: [[27, 1, 0, -26, 0]],
}
export function plan(parts, n) {
  const groups = new Map()
  function push(items, a) {
    if (!a || !items.length) return
    const k = a.join()
    if (!groups.has(k)) groups.set(k, { order: a[0], parts: [], offset: [...a.slice(1), 0] })
    groups.get(k).parts.push(...items)
  }
  const fresh = parts.filter((p) => p.userData.step === n)
  for (const p of fresh) {
    const move = p.userData.move
    if (Array.isArray(move?.[0])) for (const a of move) push([p], a)
    else push([p], move)
  }
  for (const [ref, order, x, y, z] of joins[n] || []) {
    const set = parts.filter((p) => visibleAt(p.userData, ref))
    if (z)
      for (const side of [-1, 1])
        push(
          set.filter((p) => Math.sign(p.userData.center.z + 15) === side),
          [order, x, y, z * side]
        )
    else push(set, [order, x, y, z])
  }
  if (n === 19)
    for (let i = 1; i <= 5; i++)
      push(
        parts.filter((p) => p.userData.segment >= i),
        [6 - i, -29, -29 * 0.15, 0]
      )
  if (n === 7)
    for (const s of [-1, 1])
      push(
        fresh.filter((p) => Math.sign(p.userData.center.z) === s),
        [5, 0, 0, s * 26]
      )
  const motions = [...groups.values()].sort(
    (a, b) => a.order - b.order || a.offset[2] - b.offset[2] || a.offset[1] - b.offset[1] || a.offset[0] - b.offset[0]
  )
  const offsets = new Map()
  for (const m of [...motions].reverse()) {
    const end = offsets.get(m.parts[0]) || [0, 0, 0, 0]
    const start = end.map((v, i) => v + m.offset[i])
    m.points = [start, end]
    m.lengths = [0, Math.hypot(...m.offset)]
    m.pivot = [0, 0]
    for (const p of m.parts) offsets.set(p, start)
  }
  let time = 0
  for (const m of motions) {
    m.start = time
    m.seconds = Math.min(2.4, 0.42 + m.lengths[1] * 0.018)
    time += m.seconds
  }
  return motions
}
