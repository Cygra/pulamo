import { Box3, Matrix4, Vector3 } from 'three'
import { ExtendedTriangle, MeshBVH } from 'three-mesh-bvh'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { plan, interpolate, matrix } from '../src/motion.js'
import { visibleAt } from '../src/steps.js'
import { stem } from '../src/model/wheels.js'

// 描画と同じ三角形を部品単位で索引化する。軸、ビス、透明部品、マークも含む。
function geometry(part) {
  const g = mergeGeometries(part.children.map((m) => m.geometry))
  const tree = new MeshBVH(g, { maxLeafSize: 5 })
  const stack = []
  const vertex = (i) => new Vector3().fromBufferAttribute(g.attributes.position, g.index.getX(i))
  tree.traverse((depth, leaf, bounds, offset, count) => {
    const box = new Box3(new Vector3().fromArray(bounds), new Vector3().fromArray(bounds, 3))
    const half = box.getSize(new Vector3()).multiplyScalar(0.5)
    const node = { half, center: box.getCenter(new Vector3()), radius: half.length(), children: [] }
    if (depth) stack[depth - 1].children.push(node)
    stack[depth] = node
    if (leaf) {
      node.triangles = []
      for (let i = offset * 3; i < (offset + count) * 3; i += 3)
        node.triangles.push([vertex(i), vertex(i + 1), vertex(i + 2)])
    }
  })
  return stack[0]
}
const axes = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]
const edgeVectors = () => axes.map(() => new Vector3())
const delta = new Vector3(),
  normal = new Vector3(),
  aNormal = new Vector3(),
  bNormal = new Vector3()
const edgeA = edgeVectors(),
  edgeB = edgeVectors(),
  moving = edgeVectors()
const eps = 0.0001

// 移動する区間の中点を基準に、各分離軸で投影が重なり得る時刻の共通部分を求める。
// 平行移動は連続時間で検査する。回転は中点からの最大変位で両側を広げて保守的に判定。
function sweep(a, b, start, end, pivot, inverse, depth = 0) {
  const angle = Math.abs(start[3] - end[3])
  const pose = matrix(interpolate(start, end, 0.5), pivot).premultiply(inverse)
  const e = pose.elements
  const velocity = new Vector3(end[0] - start[0], end[1] - start[1], end[2] - start[2])
  const inv = inverse.elements
  velocity.set(inv[0] * velocity.x + inv[4] * velocity.y, inv[1] * velocity.x + inv[5] * velocity.y, velocity.z)
  const radius = Math.hypot(a.center.x - pivot[0], a.center.y - pivot[1]) + a.radius
  const pad = eps + (radius * angle) / 2
  let lo, hi
  function overlap(min, max, speed) {
    if (speed === 0) return min <= 0 && max >= 0
    const l = -max / speed,
      r = -min / speed
    lo = Math.max(lo, Math.min(l, r))
    hi = Math.min(hi, Math.max(l, r))
    return lo <= hi
  }
  function projected(axis, t) {
    const a0 = axis.dot(moving[0]),
      a1 = axis.dot(moving[1]),
      a2 = axis.dot(moving[2])
    const b0 = axis.dot(t[0]),
      b1 = axis.dot(t[1]),
      b2 = axis.dot(t[2])
    const d = pad * axis.length()
    return overlap(
      Math.min(a0, a1, a2) - Math.max(b0, b1, b2) - d,
      Math.max(a0, a1, a2) - Math.min(b0, b1, b2) + d,
      velocity.dot(axis)
    )
  }
  function triangles(t) {
    for (const axis of axes) if (!projected(axis, t)) return false
    for (let i = 0; i < 3; i++) {
      edgeB[i].subVectors(t[(i + 1) % 3], t[i])
      edgeA[i].subVectors(moving[(i + 1) % 3], moving[i])
    }
    aNormal.crossVectors(edgeA[0], edgeA[1])
    bNormal.crossVectors(edgeB[0], edgeB[1])
    if (!projected(aNormal, t) || !projected(bNormal, t)) return false
    for (const u of edgeA) for (const v of edgeB) if (!projected(normal.crossVectors(u, v), t)) return false
    // 同一平面にある三角形、線分に退化した縁も投影する。
    for (const edge of [edgeA, edgeB])
      for (const u of edge) {
        if (!projected(normal.crossVectors(u, edge === edgeA ? aNormal : bNormal), t)) return false
      }
    // 丸みの境界には面積ゼロの三角形もある。点と辺を結ぶ垂線を追加する。
    for (const u of [...edgeA, ...edgeB])
      for (const v of moving)
        for (const w of t) {
          delta.subVectors(v, w)
          if (!projected(delta, t)) return false
          normal.crossVectors(delta, u).cross(u)
          if (!projected(normal, t)) return false
        }
    return true
  }
  function visit(p, q, l, h) {
    lo = l
    hi = h
    delta.copy(p.center).applyMatrix4(pose).sub(q.center)
    const x = Math.abs(e[0]) * p.half.x + Math.abs(e[4]) * p.half.y + q.half.x + pad
    const y = Math.abs(e[1]) * p.half.x + Math.abs(e[5]) * p.half.y + q.half.y + pad
    const z = p.half.z + q.half.z + pad
    if (
      !overlap(delta.x - x, delta.x + x, velocity.x) ||
      !overlap(delta.y - y, delta.y + y, velocity.y) ||
      !overlap(delta.z - z, delta.z + z, velocity.z)
    )
      return false
    l = lo
    h = hi
    if (!p.triangles && (q.triangles || p.radius > q.radius)) {
      return visit(p.children[0], q, l, h) || visit(p.children[1], q, l, h)
    }
    if (!q.triangles) return visit(p, q.children[0], l, h) || visit(p, q.children[1], l, h)
    for (const tri of p.triangles) {
      for (let i = 0; i < 3; i++) moving[i].copy(tri[i]).applyMatrix4(pose)
      for (const other of q.triangles) {
        lo = l
        hi = h
        if (triangles(other)) return true
      }
    }
    return false
  }
  if (!visit(a, b, -0.5, 0.5)) return false
  // 証明できない区間は二分。打ち切り時の不確定区間は失敗として報告する。
  if (angle === 0 || depth >= 18) return true
  const mid = interpolate(start, end, 0.5)
  return sweep(a, b, start, mid, pivot, inverse, depth + 1) || sweep(a, b, mid, end, pivot, inverse, depth + 1)
}

// 面同士が交差しなくても、片方が完全に埋まっている可能性を排除する。
// 2 点だけを取り出し、包囲箱が完全に離れるまで交差せずに移動できることを調べる。
// この補助検査の方向は実際に画面で再生する取付方向とは独立。
const directions = [...axes, new Vector3(...stem(0, 1)).sub(new Vector3(...stem(0, 0))).normalize()]
function separable(a, b, rest, origin, identity, candidates) {
  const extent = a.half.clone().add(b.half)
  const offset = a.center.clone().sub(b.center)
  const exits = []
  for (const axis of candidates) {
    // 箱の投影半径は、軸の各成分が負でも短くならない。
    const radius = extent.x * Math.abs(axis.x) + extent.y * Math.abs(axis.y) + extent.z * Math.abs(axis.z)
    for (const sign of [-1, 1]) {
      const d = radius - sign * offset.dot(axis)
      if (d < -eps) return true
      exits.push({ d, end: [...axis.clone().multiplyScalar(sign * (d + 2 * eps)), 0] })
    }
  }
  exits.sort((u, v) => u.d - v.d)
  return exits.some(({ end }) => !sweep(a, b, rest, end, origin, identity))
}

export function audit(parts, steps = Array.from({ length: 16 }, (_, i) => i + 1), assembly = { visibleAt, plan }) {
  const trees = new Map(parts.map((p) => [p, geometry(p)]))
  const candidates = directions.concat((assembly.separationAxes ?? []).map((v) => new Vector3(...v).normalize()))
  const collisions = []
  const unseparated = []
  let pairs = 0,
    segments = 0
  const identity = new Matrix4(),
    origin = [0, 0],
    rest = [0, 0, 0, 0]
  const check = (p, q, a, b, pivot, inv, where) => {
    if (sweep(trees.get(p), trees.get(q), a, b, pivot, inv)) collisions.push(where + ' ' + p.name + ' / ' + q.name)
  }
  for (const [i, p] of parts.entries())
    for (const q of parts.slice(0, i)) {
      pairs++
      const a = trees.get(p),
        b = trees.get(q)
      if (sweep(a, b, rest, rest, origin, identity)) collisions.push('完成 ' + p.name + ' / ' + q.name)
      else if (!separable(a, b, rest, origin, identity, candidates)) unseparated.push(p.name + ' / ' + q.name)
    }
  for (const n of steps) {
    const visible = parts.filter((p) => assembly.visibleAt(p.userData, n))
    const moves = assembly.plan(parts, n)
    const poses = new Map(visible.map((p) => [p, identity]))
    // 工程内で部組みしてから運ぶ場合は、最初の区間の始点を優先する。
    for (const move of [...moves].reverse()) {
      const inv = matrix(move.points[0], move.pivot).invert()
      for (const p of move.parts) poses.set(p, inv)
    }
    // 同じ剛体の中では相対位置は不変。先に動く側の検査に待機中の相手も含める。
    for (const { parts: group, points, pivot } of moves) {
      for (let j = 1; j < points.length; j++) {
        segments++
        for (const p of group)
          for (const q of visible)
            if (!group.includes(q)) {
              check(p, q, points[j - 1], points[j], pivot, poses.get(q), '工程 ' + n + ' 区間 ' + j)
            }
      }
      const end = matrix(points.at(-1), pivot).invert()
      for (const p of group) poses.set(p, end)
    }
  }
  return { pairs, segments, collisions, unseparated }
}

// 完成時に部品が浮いていないか、近接する別部品を経由して車体までたどる。
// 同じ最近点検索でステップと排気管の実際の面間距離も取得する。
export function distances(parts) {
  const trees = new Map(parts.map((p) => [p, geometry(p)]))
  const boxA = new Box3(),
    boxB = new Box3()
  const u = new ExtendedTriangle(),
    v = new ExtendedTriangle()
  return (p, q, threshold = 0) => {
    let best = threshold || Infinity
    let result = Infinity
    function visit(a, b) {
      if (result <= threshold) return
      const x = Math.max(0, Math.abs(a.center.x - b.center.x) - a.half.x - b.half.x)
      const y = Math.max(0, Math.abs(a.center.y - b.center.y) - a.half.y - b.half.y)
      const z = Math.max(0, Math.abs(a.center.z - b.center.z) - a.half.z - b.half.z)
      if (x * x + y * y + z * z > best * best) return
      if (!a.triangles && (b.triangles || a.radius > b.radius)) {
        for (const sub of a.children) visit(sub, b)
      } else if (!b.triangles) {
        for (const sub of b.children) visit(a, sub)
      } else {
        for (const t of a.triangles) {
          u.set(...t)
          u.needsUpdate = true
          boxA.setFromPoints(t)
          for (const other of b.triangles) {
            if (!boxB.setFromPoints(other).expandByScalar(best).intersectsBox(boxA)) continue
            v.set(...other)
            v.needsUpdate = true
            const d = u.distanceToTriangle(v)
            if (d <= best) result = best = d
            if (result <= threshold) return
          }
        }
      }
    }
    visit(trees.get(p), trees.get(q))
    return result
  }
}
