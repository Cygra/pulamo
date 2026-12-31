import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { finishes } from './finishes.js'

// 座標は車体中央を基準に、前方 -X、上 +Y、車体左側 +Z。
// タミヤ公称 180 mm。前輪のトレッド前端からリヤフェンダー後端まで。
export const mm = 1243.5 / 180
export const vec = (p) => new T.Vector3(...p)
export const pi = Math.PI,
  tau = pi * 2,
  sides = [1, -1]
export const mid = (a, b, t = 0.5) => a.map((x, i) => x + (b[i] - x) * t)
export const palette = {
  pearl: ['パールホワイト', 0xf6f5ef, 0.23, 0.22],
  silver: ['クロームシルバー', 0xc6cbd1, 0.84, 0.22],
  al: ['フラットアルミ', 0xa6a9ac, 0.62, 0.43],
  steel: ['メタリックグレイ', 0x73757d, 0.78, 0.32],
  gun: ['ガンメタル', 0x40434b, 0.72, 0.31],
  gold: ['ゴールド', 0xd6a054, 0.72, 0.27],
  black: ['ブラック', 0x15161b, 0.26, 0.27],
  satin: ['セミグロスブラック', 0x23242a, 0.27, 0.38],
  flat: ['フラットブラック', 0x17181c, 0.04, 0.71],
  rubber: ['タイヤゴム', 0x19191c, 0, 0.77],
  seat: ['セミグロスブラック', 0x292831, 0.07, 0.54],
  white: ['ホワイト', 0xffffff, 0.05, 0.47],
  red: ['レッド', 0xec2713, 0.19, 0.21],
  amber: ['オレンジ', 0xff6e0d, 0.32, 0.21],
  ruby: ['レッド', 0xc0100d, 0.31, 0.18],
  smoke: ['スモーク', 0x536070, 0.19, 0.13, 0.56],
  glass: ['クリヤー', 0xd5efff, 0.22, 0.14, 0.29],
  mirror: ['クロームシルバー', 0xe3ebf6, 0.96, 0.1],
  decal: ['スライドマーク', 0xffffff, 0.21, 0.34],
  raw: ['成形色', 0xe9e6de, 0, 0.45],
  darkraw: ['成形色', 0x56555a, 0.06, 0.54],
  clear: ['透明部品', 0xe3ebf3, 0.1, 0.2, 0.48],
}
const cache = {}
export const mat = (key) => {
  if (typeof key !== 'string') return key
  if (!cache[key]) {
    const [name, color, metalness, roughness, opacity = 1] = palette[key]
    const material = new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      side: T.DoubleSide,
      opacity,
      transparent: opacity < 1,
      depthWrite: opacity === 1,
    })
    material.name = name
    cache[key] = material
  }
  return cache[key]
}
export function print(w, h, draw, base = 'decal') {
  if (typeof document === 'undefined') return mat(base).clone()
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  draw(ctx, w, h)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  const m = mat(base).clone()
  m.map = texture
  m.alphaTest = 0.38
  return m
}
let parent
export function model(build, marks = {}, finishTable = finishes) {
  const root = new T.Group()
  parent = root
  build()
  // 同じパーツの同じ塗色をまとめ、細かなボルトやトレッドの描画回数を抑える。
  for (const p of root.children) {
    p.updateMatrixWorld(true)
    const buckets = new Map()
    p.traverse((child) => {
      if (!child.isMesh) return
      const g = child.geometry
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      g.applyMatrix4(child.matrixWorld)
      if (!buckets.has(child.material)) buckets.set(child.material, [])
      buckets.get(child.material).push(g)
    })
    p.clear()
    const bounds = new T.Box3()
    for (const [m, geos] of buckets) {
      const geo = mergeGeometries(geos)
      geo.computeBoundingBox()
      bounds.union(geo.boundingBox)
      const mesh = new T.Mesh(geo, m)
      mesh.castShadow = mesh.receiveShadow = !m.transparent
      p.add(mesh)
    }
    p.userData.center = bounds.getCenter(new T.Vector3())
    p.userData.size = bounds.getSize(new T.Vector3())
    p.userData.marks ??= marks[p.userData.code] || []
    Object.assign(p.userData, finishTable?.get(p.userData.code))
  }
  return root
}
export function group(pos, rot, fn) {
  const g = new T.Group(),
    prev = parent
  g.position.set(...pos)
  g.rotation.set(...rot)
  parent.add(g)
  parent = g
  fn(g)
  parent = prev
  return g
}
export function part(step, code, name, build) {
  const p = group([0, 0, 0], [0, 0, 0], build)
  // 番号のない別体カウルや付属品は検索用の記号で区別する。
  p.name = code + ' ' + name
  p.userData = { step, code, name }
  return p
}
export function mesh(geo, m, p = [0, 0, 0], r = [0, 0, 0]) {
  const o = new T.Mesh(geo, mat(m))
  o.position.set(...p)
  o.rotation.set(...r)
  parent.add(o)
  return o
}
export function box(p, s, m, r = 0, rot) {
  return mesh(r ? new RoundedBoxGeometry(...s, 2, r) : new T.BoxGeometry(...s), m, p, rot)
}
export function bar(a, b, rad, m, r2 = rad, n = 24) {
  const v = vec(b).sub(vec(a))
  const o = mesh(new T.CylinderGeometry(r2, rad, v.length(), n), m, mid(a, b))
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return o
}
export function disc(x, y, z, r, d, m, n = 48) {
  return bar([x, y, z - d / 2], [x, y, z + d / 2], r, m, r, n)
}
export function bolt(x, y, z, r = 4, m = 'silver') {
  disc(x, y, z, r * 1.32, r * 0.56, 'steel', 16)
  disc(x, y, z, r, r * 1.26, m, 6)
}
export function ring(x, y, z, r, t, m, rot = [0, 0, 0], n = 64) {
  return mesh(new T.TorusGeometry(r, t, 8, n), m, [x, y, z], rot)
}
export function tube(points, r, m, n = 0, radial = 10) {
  const curve = new T.CatmullRomCurve3(points.map(vec))
  // 成形面からサンプリング済みの長い縁取りは元の分割数を用いる。
  const segments = n || (points.length >= 24 ? points.length - 1 : points.length * 4)
  return mesh(new T.TubeGeometry(curve, segments, r, radial, false), m)
}
export function hose(step, length, name, points, r) {
  let line
  const item = part(step, 'V' + length, name + ' ' + length / 10 + ' cm', () => {
    line = tube(points, r, 'flat', 96)
  })
  item.userData.centerline = line.geometry.parameters.path.getLength()
}
export function plate(points, z, d, m, b = 1, holes = []) {
  const shape = new T.Shape(points.map((p) => new T.Vector2(...p)))
  for (const [x, y, r] of holes) {
    const path = new T.Path()
    path.absarc(x, y, r, 0, tau, true)
    shape.holes.push(path)
  }
  const geo = new T.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: !!b,
    bevelSegments: 2,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 8,
  })
  return mesh(geo, m, [0, 0, z - d / 2])
}
export function patch(n, k, get, m, uv, bore) {
  const points = [],
    uvs = [],
    idx = []
  for (let j = 0; j <= k; j++)
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        v = j / k,
        a = j * (n + 1) + i
      const p = get(u, v)
      points.push(...p)
      uvs.push(...(uv ? uv(u, v, p) : [u, v]))
      if (i === n || j === k) continue
      if (bore) {
        const [x, y, r] = bore
        const corners = [p, get((i + 1) / n, v), get(u, (j + 1) / k), get((i + 1) / n, (j + 1) / k)]
        const xs = corners.map((pt) => pt[0]),
          ys = corners.map((pt) => pt[1])
        if (Math.min(...xs) < x + r && Math.max(...xs) > x - r && Math.min(...ys) < y + r && Math.max(...ys) > y - r)
          continue
      }
      idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return mesh(g, m)
}
export function label(p, w, h, m, ry = 0, rz = 0, rx = 0) {
  return mesh(new T.PlaneGeometry(w, h), m, p, [rx, ry, rz, 'YXZ'])
}
export function lathe(points, m, n = 88) {
  return mesh(
    new T.LatheGeometry(
      points.map((p) => new T.Vector2(...p)),
      n
    ),
    m,
    [0, 0, 0],
    [pi / 2, 0, 0]
  )
}
// 断面列を補間。カウル、タンク、サドルのような曲面用。
export function spline(list, t) {
  const j = Math.min(list.length - 2, Math.floor(t * (list.length - 1)))
  const f = t * (list.length - 1) - j
  const a = list[Math.max(0, j - 1)],
    b = list[j],
    c = list[j + 1],
    d = list[Math.min(list.length - 1, j + 2)]
  return b.map(
    (v, i) =>
      v + 0.5 * f * (c[i] - a[i] + f * (2 * a[i] - 5 * v + 4 * c[i] - d[i] + f * (3 * (v - c[i]) + d[i] - a[i])))
  )
}
// 軸穴を持つ円筒。軸を取り付ける場所には底面を張らない。
export function bush(a, b, outer, inner, m, end = outer) {
  const axis = vec(b).sub(vec(a))
  const h = axis.length() / 2
  const profile = [
    [inner, -h],
    [outer, -h],
    [end, h],
    [inner, h],
    [inner, -h],
  ]
  const obj = lathe(profile, m, 48)
  obj.position.copy(vec(mid(a, b)))
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
  return obj
}
export function hub(x, y, z, r, d, m, hole = 6) {
  return bush([x, y, z - d / 2], [x, y, z + d / 2], r, hole, m)
}
