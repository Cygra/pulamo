import { group, bar, plate, box, disc, pi, tau, lathe, ring, hub, bush, sides, patch } from '../../model/tools.js'
import { piece, lr, studs, rod } from './bench.js'

// ホイールとタイヤはアクスルを原点にして作る。寸法はすべて模型の mm。
function tyre(r, b, w, dirt, rear) {
  const h = dirt ? 1.05 : 0.06,
    edge = r - h
  const profile = [
    [b, -w * 0.71],
    [b + 0.66, -w * 0.94],
    [b + 1.3, -w],
    [(edge + b) * 0.5, -w * 0.98],
    [edge - 1.1, -w * 0.79],
    [edge - 0.32, -w * 0.49],
    [edge, -w * 0.17],
  ]
  lathe([...profile, ...[...profile].reverse().map(([x, z]) => [x, -z]), profile[0]], 'rubber', 96)
  for (const s of sides) {
    ring(0, 0, s * w, b + 1.46, 0.105, 'rubber')
    ring(0, 0, s * w * 0.98, b + 1.91, 0.055, 'rubber')
  }
  if (dirt) {
    for (let i = 0; i < 46; i++)
      group([0, 0, 0], [0, 0, (i * tau) / 46], () => {
        for (const j of [-2, -1, 0, 1, 2]) {
          const k = Math.abs(j)
          const a = k === 2 ? 0.51 : k === 1 ? 0.23 : 0
          const y = r - 0.66 - [0, 0.23, 1][k]
          box(
            [j === 0 ? 0 : ((i % 2 === 0 ? 0.77 : -0.77) * k) / 2, y, j * w * 0.37],
            [2.24, 1.2, w * 0.39],
            'rubber',
            0.105,
            [Math.sign(j) * a, Math.sign(j) * 0.16, 0]
          )
        }
      })
  } else {
    // 左右の溝を半ピッチずらし、サイドウォールには成形リブを残す。
    for (const s of sides)
      for (let i = 0; i < 32; i++) {
        const theta = (tau * (i + (s > 0 ? 0.44 : 0))) / 32
        const rows = [
          [0.09, 0.035],
          [0.17, 0.2],
          [0.49, 0.76],
          [0.79, 1.98],
          [0.97, 2.56],
        ]
        const radii = [edge, edge, edge - 0.32, edge - 1.1, (edge + b) * 0.5]
        patch(
          1,
          4,
          (u, v) => {
            const idx = v * 4,
              [z, d] = rows[idx],
              q = theta + ((rear ? 1 : -1) * d + (u - 0.5) * 0.44) / r
            const radius = radii[idx] + 0.048
            return [radius * Math.cos(q), radius * Math.sin(q), s * (z * w + 0.015)]
          },
          'ink'
        )
      }
  }
}
function rim(r, w, z, m, dirt, side) {
  const split = side !== 0
  const hole = split ? 1.02 : 0.93
  const half = (s) => {
    const l = split ? 0.03 : 0,
      outer = w * 0.66
    const path = [
      [r - 0.73, l],
      [r - 0.16, l],
      [r - 0.16, outer],
      [r - 0.53, outer],
      [r - 0.8, outer - 0.3],
      [r - 0.73, l],
    ]
    lathe(
      path.map(([x, t]) => [x, t * s]),
      m,
      80
    )
    ring(0, 0, s * outer, r - 0.42, 0.12, m)
    bush([0, 0, s * l], [0, 0, s * z], dirt ? 3.25 : 3.78, hole, m)
    hub(0, 0, s * (z - 0.65), dirt ? 4.1 : 4.5, 0.81, m, hole)
    if (dirt) {
      for (let i = 0; i < 18; i++) {
        const a = (i * tau) / 18 + s * 0.05,
          b = a + (i % 2 ? 1 : -1) * 0.38
        const p = [3.46 * Math.cos(a), 3.46 * Math.sin(a), s * (z - 0.54)]
        const end = [(r - 0.56) * Math.cos(b), (r - 0.56) * Math.sin(b), s * 0.64]
        bar(p, end, 0.156, 'steel', 0.156, 7)
        bar(end, [(r - 1.42) * Math.cos(b), (r - 1.42) * Math.sin(b), s * 0.74], 0.29, 'bikeChrome', 0.28, 8)
      }
    }
  }
  if (split) half(side)
  else {
    for (const s of sides) half(s)
    for (let i = 0; i < 3; i++)
      group([0, 0, 0], [0, 0, (2 * pi * i) / 3 + 0.27], () => {
        plate(
          [
            [2, -2.3],
            [4, -2],
            [r - 2, -0.6],
            [r - 0.85, -1.62],
            [r - 1.05, 3.34],
            [r - 1.9, 2.16],
            [3, 2.52],
          ],
          0,
          2.94,
          m,
          0.35
        )
        for (const s of sides) bar([3, 0, s * 2.84], [r - 0.91, 1.04, s * 1.45], 0.87, m, 0.53)
      })
  }
}
function rotor(r, m, dirt) {
  const inner = r - 2.45
  hub(0, 0, 0, r, 0.53, 'rotor', inner)
  hub(0, 0, 0, 4.25, 0.65, m, 1.04)
  const count = dirt ? 6 : 8
  for (let i = 0; i < count; i++) {
    const t = (i * tau) / count,
      angle = t + 0.19
    bar(
      [Math.cos(t) * 3.78, Math.sin(t) * 3.78, 0],
      [inner * Math.cos(angle), inner * Math.sin(angle), 0],
      0.54,
      m,
      0.38,
      10
    )
    for (const s of sides) {
      disc(inner * Math.cos(angle), inner * Math.sin(angle), s * 0.3, 0.56, 0.22, m, 12)
      disc(inner * Math.cos(angle), inner * Math.sin(angle), s * 0.43, 0.26, 0.05, 'gun', 10)
    }
  }
  for (const s of sides) {
    studs(0, 0, s * 0.405, 3.36, 6, 0.43)
    for (let i = 0; i < 36; i++) {
      const angle = (tau * i) / 36,
        rad = r - 0.54 - (i % 3) * 0.6
      disc(Math.cos(angle) * rad, Math.sin(angle) * rad, s * 0.273, 0.224, 0.018, 'gun', 8)
    }
    ring(0, 0, s * 0.266, r - 0.26, 0.026, 'steel')
    ring(0, 0, s * 0.266, inner + 0.35, 0.03, 'steel')
  }
}
export function wheel(step, spec, codes, finish, rotorMat, dirt = false) {
  const { x, y, w, z, front, brakeR } = spec
  const kind = front ? 'フロント' : 'リヤ'
  const [ty, cast, discs] = codes
  const radial = dirt ? (front ? 22.33 : 19.3) : 18.2
  const at = (d, fn) => group([x, y, d], [0, 0, 0], fn)
  piece(step, ty, kind + 'タイヤ', () => at(0, () => tyre(spec.radius ?? y, radial, w, dirt, !front)), [], {
    raw: 'rubber',
    axle: x,
  })
  const split = Array.isArray(cast)
  for (const [i, id] of (split ? cast : [cast]).entries()) {
    const s = split ? sides[i] : 0
    piece(step, id, kind + 'ホイール' + (s ? '・' + lr(s) : ''), () => at(0, () => rim(radial, w, z, finish, dirt, s)))
  }
  for (const [s, id] of discs)
    piece(step, id, kind + 'ブレーキディスク・' + lr(s), () => at(s * (z + 0.64), () => rotor(brakeR, rotorMat, dirt)))
}
export function chain(x, y, u, v, z, r = 8.2, m = 'steel') {
  const length = Math.hypot(x - u, y - v),
    q = Math.atan2(y - v, x - u),
    rr = r * 0.48
  group([u, v, z], [0, 0, q], () => {
    for (const [cx, a] of [
      [0, rr],
      [length, r],
    ]) {
      hub(cx, 0, 0, a, 0.96, m, a * 0.73)
      hub(cx, 0, 0, a * 0.49, 1.33, 'gun', 1.08)
      for (let i = 0; i < 6; i++) {
        const t = (i * pi) / 3
        bar(
          [cx + a * 0.39 * Math.cos(t), a * 0.39 * Math.sin(t), 0],
          [cx + a * 0.8 * Math.cos(t), a * 0.8 * Math.sin(t), 0],
          0.48,
          m,
          0.57
        )
      }
      studs(cx, 0, 0.71, a * 0.39, 6, 0.42)
    }
    for (const s of sides) rod([0, s * rr, 0], [length, s * r, 0], 1.41, 1.02, m)
    for (const [cx, a, da] of [
      [0, rr, pi / 2],
      [length, r, -pi / 2],
    ]) {
      for (let j = 0, n = Math.round((pi * a) / 1.44); j < n; j++) {
        const t = (j * pi) / n + da
        disc(cx + a * Math.cos(t), a * Math.sin(t), 0, 0.73, 1.41, m, 10)
        disc(cx + a * Math.cos(t), a * Math.sin(t), 0.76, 0.26, 0.16, 'silver', 8)
      }
    }
    for (let j = 0, n = Math.floor(length / 1.44); j < n; j++)
      for (const s of sides) {
        disc((length * j) / n, s * (rr + ((r - rr) * j) / n), 0.66, 0.59, 0.26, 'gun', 10)
        disc((length * j) / n, s * (rr + ((r - rr) * j) / n), 0.82, 0.22, 0.1, 'silver', 8)
      }
  })
}
export function caliper(x, y, z, s, m) {
  group([x, y, z], [0, 0, -0.31], () => {
    box([0, 0, 0], [3.63, 6.24, 1.7], m, 0.58)
    for (const t of [-1.55, 1.55]) {
      disc(0, t, s * 0.82, 1.32, 0.54, m, 16)
      disc(0, t, s * 1.14, 0.58, 0.31, 'steel', 6)
    }
    bar([0.6, 2.7, 0], [1, 4.14, 0], 0.32, 'silver')
  })
}
export function fender(x, y, r, w, m, a = -0.98, b = 1.12, skirt = 0) {
  const at = (u, v, d) => {
    const t = a + (b - a) * u,
      k = v * 2 - 1
    const h = r + d - 1.22 * k * k - skirt * k ** 4 * Math.exp(-12 * (t + 0.16) ** 2)
    return [x + h * Math.sin(t), y + h * Math.cos(t), k * w * (1 - 0.25 * Math.pow(2 * u - 1, 8))]
  }
  for (const d of [0, -0.52]) patch(44, 14, (u, v) => at(u, v, d), m)
  for (const v of [0, 1]) {
    patch(44, 1, (u, j) => at(u, v, -0.52 * j), m)
    patch(14, 1, (u, j) => at(v, u, -0.52 * j), m)
  }
}
export function peg(x, y, z, s) {
  bar([x, y, z], [x, y, z + 5 * s], 0.83, 'flat')
  for (let i = 0; i < 8; i++) disc(x, y, z + s * (0.6 + i * 0.52), 1, 0.23, 'satin', 14)
  disc(x, y, z + 5 * s, 0.83, 0.26, 'silver')
}
