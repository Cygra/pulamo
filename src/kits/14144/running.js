import { frontWheel, rearWheel } from './wheels.js'
import {
  piece,
  rear,
  group,
  box,
  plate,
  hub,
  bar,
  disc,
  mark,
  hex,
  side,
  pi,
  tau,
  sides,
  tube,
  hardware,
} from './kit.js'
function damper() {
  for (const s of sides)
    piece(9, s > 0 ? 'B36' : 'B37', 'リヤダンパー本体・' + side(s), 'alloy', s > 0 ? null : [2, 0, 0, -12], () => {
      // 両割の上側支持部。ポリキャップは横軸の両端に残す。
      box([16.52, 43.54, 1.24 * s], [3.4, 2.08, 2.36], 'alloy', 0.34)
      hub(16.52, 46, s * 1.21, 1.81, 2.34, 'alloy', 1.18)
      if (s > 0) {
        bar([16.52, 42.44, 0], [16.52, 41.36, 0], 2.56, 'alloy')
        bar([16.52, 41.36, 0], [16.52, 40.78, 0], 3.35, 'alloy')
        bar([16.52, 40.76, 0], [16.52, 37.16, 0], 1.94, 'alloy')
      }
    })
  for (const s of sides)
    piece(9, 'PC', 'ダンパーポリキャップ・' + side(s), '', [s > 0 ? 1 : 1.5, 0, 0, -6 + (s > 0 ? 3 : 0)], () =>
      hub(16.52, 46, s * 1.14, 1.1, 1.99, 'flat', 0.63)
    )
  piece(9, 'B22', 'ダンパーロッド', 'alloy', [4, 0, -13, 0], () => {
    bar([16.52, 37.07, 0], [16.52, 32, 0], 0.83, 'alloy')
    bar([16.52, 32.52, 0], [16.52, 31.94, 0], 3.37, 'alloy')
    hub(16.52, 30.21, 0, 1.91, 2.38, 'alloy', 0.63)
  })
  piece(9, 'SP', 'リヤダンパースプリング', '', [3, 0, -11, 0], () => {
    const points = Array.from({ length: 84 }, (_, i) => [
      16.52 + 2.73 * Math.sin((i * tau) / 14),
      33.08 + (i * 7.12) / 83,
      2.73 * Math.cos((i * tau) / 14),
    ])
    tube(points, 0.41, 'steel', 94, 8)
  })
  for (const s of sides)
    piece(9, s > 0 ? 'B23' : 'B31', 'クッションリンク・' + side(s), 'alloy', [5, 0, 0, 7 * s], () => {
      plate(
        [
          [14.8, 30.82],
          [17.2, 31.72],
          [21.12, 29.61],
          [20.23, 24.05],
          [17.54, 24.24],
          [14.85, 28.6],
        ],
        s * 1.87,
        1.09,
        'alloy',
        0.05,
        [
          [16.52, 30.21, 0.68],
          [19, 26.52, 0.84],
        ]
      )
    })
  hardware(
    9,
    'RV',
    'ダンパーリンクのリベット',
    [16.52, 30.21, -2.43],
    [16.52, 30.21, 2.49],
    0.54,
    [6, 0, 0, 10],
    'rivet'
  )
}
function swing() {
  for (const s of sides)
    piece(10, s > 0 ? 'C2' : 'C1', 'スイングアーム・' + side(s), 'cbGrey', s < 0 ? null : [2, 0, 0, 20], () => {
      const z = 12.95 * s
      plate(
        [
          [7.54, 32.92],
          [11, 34.17],
          [24.45, 34.2],
          [42, 30.99],
          [59.24, 28.72],
          [59.75, 23.82],
          [44.7, 23.86],
          [20.21, 28.47],
          [8.32, 29.5],
        ],
        z,
        2.1,
        'cbGrey',
        0.15,
        [
          [10, 31.5, 1.41],
          [57.25, 26.25, 1.05],
        ]
      )
      plate(
        [
          [16, 31.9],
          [23.34, 32.81],
          [46.28, 28.35],
          [52.74, 27.61],
          [52.89, 25.1],
          [42.19, 25.92],
          [21.67, 29.12],
        ],
        s * 14.13,
        0.33,
        'gun',
        0.06
      )
      hub(10, 31.5, s * 12.91, 2.6, 2.32, 'cbGrey', 1.34)
      hub(57.25, 26.25, z, 1.89, 2.48, 'cbGrey', 0.9)
      box([54.47, 26.28, s * 14.15], [2.72, 1.19, 0.48], 'gun')
      hex(53.64, 26.25, s * 14.46, 0.47)
    })
  piece(10, 'C15', 'スイングアームのブリッジ', 'cbGrey', [1, 0, 12, 0], () => {
    box([24, 31.49, 0], [3.01, 5.28, 17.7], 'cbGrey', 0.6)
    for (const s of sides) {
      box([24, 31.58, 10.15 * s], [4.53, 4.97, 2.95], 'cbGrey', 0.36)
      plate(
        [
          [17.4, 27.23],
          [19.32, 28.17],
          [24.4, 28.99],
          [24, 26],
          [19.11, 24.81],
          [17.5, 25.63],
        ],
        s * 2.91,
        0.71,
        'cbGrey',
        0.04,
        [[19, 26.52, 0.91]]
      )
    }
  })
  hardware(10, 'S6', 'リンク固定ビス 1.2 × 6 mm', [19, 26.52, 3.36], [19, 26.52, -3.4], 0.6, [5, 0, 0, -6.7])
}
function chain() {
  const [x, y] = rear
  const dx = x - 3.46,
    dy = y - 32.15,
    angle = Math.atan2(dy, dx),
    a = Math.asin((8.37 - 3.43) / Math.hypot(dx, dy))
  const top = angle + pi / 2 + a,
    bottom = angle - pi / 2 - a
  const point = (x, y, r, t) => [x + r * Math.cos(t), y + r * Math.sin(t)]
  const lines = []
  function arc(cx, cy, r, start, end, n) {
    for (let i = 0; i <= n; i++) lines.push(point(cx, cy, r, start + ((end - start) * i) / n))
  }
  function linkTo(pt, n) {
    const [x0, y0] = lines.at(-1)
    for (let i = 1; i < n; i++) lines.push([x0 + ((pt[0] - x0) * i) / n, y0 + ((pt[1] - y0) * i) / n])
  }
  arc(x, y, 8.37, top, bottom, 34)
  linkTo(point(3.46, 32.15, 3.43, bottom), 33)
  arc(3.46, 32.15, 3.43, bottom, top - tau, 12)
  linkTo(lines[0], 33)
  for (const half of [0, 1]) {
    const z = 10.78 + 0.59 * half
    piece(
      12,
      half ? 'D2' : 'D1',
      half ? 'チェーン外側とスプロケット' : 'チェーン内側',
      half ? 'cbLight satin silver' : 'cbLight',
      [half ? 1 : 2, 0, 0, half ? -2 : -5],
      () => {
        lines.forEach(([ax, ay], i) => {
          const [bx, by] = lines[(i + 1) % lines.length]
          disc(ax, ay, z, 0.54, 0.21, 'cbLight', 10)
          bar([ax, ay, z], [bx, by, z], 0.109, 'cbLight', 0.109, 6)
          box([(ax + bx) / 2, (ay + by) / 2, z], [Math.hypot(ax - bx, ay - by), 0.72, 0.19], 'cbLight', 0, [
            0,
            0,
            Math.atan2(by - ay, bx - ax),
          ])
          disc(ax, ay, z + (half ? 0.146 : -0.133), 0.224, 0.109, 'silver', 8)
          if (!half) disc(ax, ay, z + 0.216, 0.376, 0.283, 'steel', 9)
        })
        if (half) {
          hub(x, y, z - 0.04, 7.98, 0.31, 'satin', 6.36)
          hub(x, y, z - 0.04, 3.64, 0.33, 'satin', 1)
          disc(3.46, 32.15, z - 0.03, 3.21, 0.34, 'satin')
          for (let i = 0; i < 5; i++)
            group([x, y, z], [0, 0, (i * tau) / 5 + 0.09], () => {
              plate(
                [
                  [2.3, -1.9],
                  [6.9, -0.91],
                  [7.2, 1.14],
                  [2.39, 1.84],
                ],
                0,
                0.34,
                'satin',
                0
              )
              hex(3.56, 0, 0.071, 0.36)
            })
        }
      }
    )
  }
  piece(12, 'C10', 'リヤハブダンパー', 'satin silver', [3, 0, 0, -10], () => {
    hub(x, y, 9.29, 3.44, 3.23, 'satin', 0.97)
    hub(x, y, 8.92, 5.6, 1.96, 'satin', 0.97)
    for (let i = 0; i < 5; i++) hex(x + 4.4 * Math.cos((i * tau) / 5), y + 4.4 * Math.sin((i * tau) / 5), 9.76, 0.46)
  })
}
function axles() {
  for (const s of sides)
    piece(13, s > 0 ? 'B40' : 'B41', 'チェーンアジャスター・' + side(s), 'alloy', [2, 0, 0, 10 * s], () => {
      plate(
        [
          [55.66, 24.72],
          [59, 24.72],
          [59, 27.8],
          [55.66, 27.8],
        ],
        s * 14.79,
        0.47,
        'alloy',
        0.045,
        [[57.25, 26.25, 0.98]]
      )
      for (let i = 0; i < 6; i++) box([56.05 + 0.47 * i, 27.51, s * 15.12], [0.092, 0.37, 0.074], 'gun')
    })
  hardware(13, 'S23', '後輪固定ビス 1.6 × 23 mm', [57.25, 26.25, 14.8], [57.25, 26.25, -15.2], 0.79, [3, 0, 0, -33])
  piece(13, 'PC', 'ピボット用ポリキャップ', '', [4, 0, 0, 27], () => hub(10, 31.5, 0, 1.15, 23.43, 'flat', 0.88))
  piece(
    13,
    'D32',
    'チェーンケースとインナーフェンダー',
    'satin',
    [5, 0, 19, 0],
    () => {
      plate(
        [
          [7.1, 37.54],
          [14.5, 38.82],
          [49.12, 38.92],
          [51.9, 37.58],
          [22.3, 37.44],
        ],
        10.96,
        1.24,
        'satin',
        0.13
      )
      box([25, 38.56, 10.1], [4.3, 0.63, 1.5], 'satin', 0.16)
      for (const s of sides) bar([24, 34.36, s * 8.01], [25, 38.52, s * 8.98], 0.7, 'satin')
      box([25.15, 38.46, 0], [2.4, 1.1, 17.75], 'satin', 0.43)
      for (const s of sides)
        tube(
          [
            [25, 38.42, 7.11 * s],
            [30, 42.35, 7.1 * s],
            [36.34, 47.65, 6 * s],
          ],
          0.41,
          'satin'
        )
      // 短いインナーフェンダー
      plate(
        [
          [25.5, 38.68],
          [27.2, 41.2],
          [32.13, 45.66],
          [39, 50.08],
          [42.52, 50.4],
          [35.5, 46.13],
          [28.38, 39.93],
        ],
        0,
        13,
        'satin',
        0.07
      )
      mark([22.7, 38.23, 11.76], 7, 0.9, 'CHAIN  25–35 mm', 0, 0, 0, '#aaa', '#27282b')
    },
    [32, 37]
  )
  for (const s of sides) {
    hardware(
      14,
      'RV',
      'ピボットリベット・' + side(s),
      [10, 31.5, s * 0.08],
      [10, 31.5, 17.52 * s],
      0.76,
      [2, 0, 0, 21 * s],
      'rivet'
    )
    piece(14, 'C17', 'ピボットキャップ・' + side(s), 'satin', [3, 0, 0, 26 * s], () => {
      disc(10, 31.5, 18.36 * s, 1.76, 0.6, 'satin')
      hex(10, 31.5, 18.71 * s, 0.92, 'gun')
    })
  }
  hardware(14, 'S6', 'ダンパー上端固定ビス 1.2 × 6 mm', [16.52, 46, 3], [16.52, 46, -3], 0.57, [4, 0, 0, -8])
}
export function running() {
  damper()
  swing()
  rearWheel()
  chain()
  axles()
  frontWheel()
}
