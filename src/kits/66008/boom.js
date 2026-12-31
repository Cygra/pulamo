import { group, pi, ring, sides, bush } from '../../model/tools.js'
import { make, col, panel, block, slab, wire, across, along, pin, up, notice, round, side } from './parts.js'
import { liftPivot } from './upper.js'

// 収納時の四面図。傾いた各段は共通の長手軸を基準に設計する。
export const tilt = Math.atan(0.15)
const c = Math.cos(tilt),
  s = Math.sin(tilt)
const boom = (n, code, name, paint, move, fn, marks = [], extra = {}) =>
  make(n, code, name, paint, move, () => group(liftPivot, [0, 0, tilt], fn), marks, extra)
export const start = (i) => -102 - i * 8.43
const halfWidth = (i) => 5.52 - i * 0.83
const halfHeight = (i) => 8.32 - i * 0.98
function shells() {
  const pairs = [
    ['B1', 'B18'],
    ['L23', 'L24'],
    ['L1', 'L2'],
    ['N23', 'N24'],
    ['N2', 'N4'],
  ]
  for (let i = 4; i >= 0; i--) {
    const x = start(i),
      end = x + 96.6,
      w = halfWidth(i),
      h = halfHeight(i)
    const color = i === 0 ? 'wh' : 'mold'
    for (const t of sides) {
      const code = pairs[i][t > 0 ? 1 : 0]
      boom(
        18,
        code,
        i + 1 + '段ブーム ' + side(t),
        i === 0 ? 'wh' : '',
        [5 - i, 0, 0, t * (7 - i) * 5],
        () => {
          // 左右のコの字断面を閉じる。内側は次段が長手にスライドできる空洞。
          slab(x, end, -h, h, t * (w - 0.61), t * w, color)
          for (const b of sides)
            slab(x, end, b > 0 ? h - 0.72 : -h, b > 0 ? h : -h + 0.72, t * 0.048, t * (w - 0.57), color)
          if (i !== 0) return
          const pts = [
            [end - 0.38, -h],
            [end - 0.38, h],
            [-2.3, 4.87],
            [1.42, 3.94],
            [2.33, 1.07],
            [2.33, -5.4],
            [0.92, -h],
          ]
          panel(pts, t * (w - 0.41), 0.82, 'wh', [round(0, 0, 1.14)])
          if (t > 0) {
            for (const y of [5.6, 6.43])
              wire(
                [
                  [x + 6, y - 2, 5.79],
                  [x + 9, y - 2, 5.79],
                  [x + 9.6, y, 5.79],
                  [-32, y, 5.79],
                  [-31.4, y + 1.21, 5.79],
                  [-4.67, y + 1.21, 5.79],
                ],
                0.17,
                'si'
              )
            for (const a of [-89, -62, -38]) block([a, 6.04, 5.82], [0.56, 2.23, 0.63], 'wh')
            notice([x + 15, 1.37, 5.59], 17.4, 4.78, 'TADANO')
            notice([-29, 1.95, 5.59], 11.66, 5.21, 'capacity')
            notice([-64, -6.11, 5.58], 5.25, 1.25, 'caution')
          } else {
            for (const a of [-64]) block([a, -6.51, -5.86], [1.45, 2.17, 0.73], 'wh', 0.18)
            notice([-96, 3.04, -5.62], 4.3, 1.51, 'caution', pi)
            notice([-78, -5.1, -5.62], 5.47, 1.44, 'caution', pi)
          }
        },
        i === 0 ? (t > 0 ? [1, 55] : [15, 24]) : [],
        { segment: i }
      )
    }
  }
  const x = start(5)
  boom(
    19,
    'N6',
    '6段ブーム',
    '',
    null,
    () => {
      slab(x, x + 96.6, -3.4, 3.4, -1.33, 1.33, 'mold', 0.13)
    },
    [],
    { segment: 5 }
  )
  for (let i = 0; i < 5; i++) {
    const x = start(i),
      w = halfWidth(i),
      h = halfHeight(i)
    boom(19, 'C' + (19 - i), i + 1 + '段ブームの口金', 'wh', [10 + i, -4.2, 28, 0], () => {
      for (const t of sides) {
        const points = [
          [x - 4.94, -h + 0.27],
          [x + 1.21, -h + 0.27],
          [x + 4.32, h + 0.34],
          [x - 1.64, h + 0.34],
        ]
        panel(points, t * (w + 0.63), 1, 'wh')
        across(x + 1.37, 0.14, t * (w + 1.07), t * (w + 1.46), 0.59, 'si', 6)
        block([x + 0.2, -h + 0.92, t * (w + 0.62)], [4.76, 1.45, 1.12], 'wh', 0.14)
        if (i < 2)
          wire(
            [
              [x + 1.74, h - 0.71, t * (w + 0.56)],
              [x + 2.19, h + 3.11, t * (w + 0.56)],
              [x + 3.58, h + 3.11, t * (w + 0.56)],
              [x + 3.95, h - 0.11, t * (w + 0.56)],
            ],
            0.21,
            'wh'
          )
      }
      block([x + 2.52, h + 0.56, 0], [3.21, 0.72, w * 2 + 2.11], 'wh', 0.19)
    })
  }
}
function head() {
  for (const t of sides) {
    boom(
      20,
      t > 0 ? 'Q13' : 'Q3',
      'ブームヘッド ' + side(t),
      'bl',
      [1, 0, 0, 14 * t],
      () => {
        panel(
          [
            [-154.35, 5.47],
            [-148, 4.34],
            [-142.2, 3.54],
            [-142.2, -5.81],
            [-148.49, -19.02],
            [-151.28, -22.56],
            [-159.19, -22.56],
            [-160.44, -18.64],
            [-157.46, -9.78],
            [-158.01, 2.23],
          ],
          t * 1.88,
          0.88,
          'bl'
        )
        for (const [a, b, r] of [
          [-154.35, 1.11, 3.86],
          [-146.36, -4.32, 1.78],
          [-156.32, -17.4, 2.26],
        ]) {
          across(a, b, t * 2.14, t * 2.68, r, 'bl')
          across(a, b, t * 2.6, t * 3.21, r * 0.52, 'bk')
          across(a, b, t * 3.11, t * 3.38, r * 0.34, 'si', 6)
        }
        for (const k of [1, 2])
          wire(
            [
              [-156 + k * 1.92, 3, t * 2.54],
              [-155 + k * 1.92, -4.1, t * 2.54],
              [-158.9 + k * 0.93, -17, t * 2.54],
            ],
            0.34,
            'bl'
          )
        notice([-149.34, -6.63, t * 2.58], 4.69, 2.84, 'caution', t < 0 ? pi : 0)
        block([-157.2, -21.41, t * 2.38], [4.42, 0.34, 0.13], 'ty')
      },
      t > 0 ? [20, 26] : [6, 20]
    )
    boom(
      20,
      t > 0 ? 'Q7' : 'Q8',
      '格納ジブ ' + (t > 0 ? '外側' : '内側'),
      'bl',
      [4, 0, -18, t > 0 ? 10 : 0],
      () => {
        const z = 5.6 + t * 1.34
        panel(
          [
            [-145.36, -9.31],
            [-142.65, -10.6],
            [-36.11, -10.6],
            [-34.37, -12.83],
            [-114.9, -12.83],
            [-119.46, -12.08],
            [-144.1, -12.08],
          ],
          z,
          1.53,
          'bl'
        )
        for (const a of [-142, -117, -38.1]) {
          across(a, -11.51, z - 1.09, z + 1.09, 1.53, 'bl')
          across(a, -11.51, z + 0.9 * t, z + 1.33 * t, 0.62, 'si', 6)
        }
        for (const p of [-97, -60]) block([p, -9.57, z - 0.13], [2.92, 2.19, 1.49], 'bl')
        if (t > 0) block([-61, -11.63, 5.61], [2.53, 1.28, 0.95], 'bl')
        for (let i = 0; i < 4; i++) block([-130 + i * 17.42, -11.5, z + t * 0.83], [6.2, 0.49, 0.18], 'si')
      },
      t > 0 ? [4] : []
    )
  }
  boom(20, 'Q1', 'ジブ用シリンダー', 'bl', [6, 0, -23, 0], () => {
    along(-140.26, -47.3, -14.08, 5.03, 0.72, 'bl')
    along(-91.72, -41.11, -14.08, 5.03, 1.04, 'bl')
    for (const a of [-122, -81, -54]) along(a, a + 1, -14.08, 5.03, 1.18, 'si')
  })
  boom(21, 'Q4', 'ヘッドピン', 'bl', [1, 0, 14, 0], () => {
    across(-154.35, 1.11, -1.26, 1.26, 3.42, 'bl')
    for (const t of sides) across(-154.35, 1.11, t * 0.96, t * 1.28, 3.95, 'bl')
  })
  boom(21, 'Q12', 'フック格納ブラケット', 'bl', [2, 0, -22, 0], () => {
    panel(
      [
        [-159, -21.56],
        [-152.36, -21.56],
        [-147.56, -18],
        [-140.28, -18.15],
        [-140.51, -21.84],
        [-158.31, -23.67],
      ],
      0,
      2.42,
      'bl'
    )
    for (const t of sides) across(-144, -20.3, t * 1.11, t * 1.87, 1.47, 'bl')
  })
}
function fittings() {
  boom(21, 'C1', 'ブーム基端のふた', 'wh', [1, 12, 0, 0], () => {
    block([2.64, -2.47, 0], [0.42, 10.25, 10.51], 'wh', 0.29)
  })
  boom(21, 'B17', '上面金具', 'wh', [1, 0, 13, 0], () => {
    slab(-13.11, -7.99, 8.48, 9.1, -4.36, 4.36, 'wh', 0.14)
  })
  boom(21, 'C5', '上面点検カバー', 'wh', [2, 0, 18, 0], () => {
    block([-10.51, 9.73, 0], [5.07, 0.95, 8.61], 'wh', 0.27)
    for (const t of sides) up(-11.47, 10.07, 10.57, t * 3.24, 0.44, 'si', 6)
  })
  for (const [code, x, y, r] of [
    ['B7', -78.1, 0.4, 9.23],
    ['C10', -93.2, 0.48, 3.75],
    ['C11', -93.2, 0.48, 4.67],
  ]) {
    const z = code === 'C10' ? -9.51 : -6.87
    boom(
      21,
      code,
      code === 'B7' ? '長さ検出用コードリール' : code === 'C10' ? 'リールのハブ' : '補助コードリール',
      'wh bk',
      [code === 'C10' ? 5 : 4, 0, 0, code === 'C10' ? -22 : -15],
      () => {
        across(x, y, z - 1.11, z + 1.11, r * 0.78, 'bk')
        for (const t of sides) across(x, y, z + 0.94 * t, z + 1.21 * t, r, 'wh', 48)
        if (code !== 'C11') {
          across(x, y, z - 1.16, z - 1.92, r * 0.73, 'wh', 40)
          ring(x, y, z - 1.97, r * 0.64, 0.17, col('wh'))
          for (let j = 0; j < 8; j++)
            across(
              x + r * 0.54 * Math.cos((j * pi) / 4),
              y + r * 0.54 * Math.sin((j * pi) / 4),
              z - 2.04,
              z - 1.84,
              0.21,
              'si',
              6
            )
        }
      }
    )
  }
  boom(21, 'B13', '起伏シリンダー上端受け', 'wh', [1, 0, -13, 0], () => {
    slab(-85.31, -78.16, -11.03, -8.45, -2.81, 2.81, 'wh', 0.43)
    across(-81.61, -10.11, -3.13, 3.13, 1.36, 'wh')
  })
  boom(21, 'C2', '起伏シリンダーのピストンロッド', 'si wh', [2, 0, -19, 0], () => {
    pin([-79.21, -11.98, 0], [-73.69, -14.32, 0], 0.83, 'si')
    pin([-80.24, -11.88, 0], [-78.21, -12.57, 0], 0.89, 'wh')
  })
  boom(24, 'UB1', 'ブーム取付ねじ', '', [2, 0, 0, 32], () => {
    across(0, 0, -6.93, 7.49, 0.87, 'si')
    across(0, 0, 7.35, 8.37, 1.81, 'si')
    for (const a of [0, pi / 2]) block([0, 0, 8.41], [2.47, 0.37, 0.14], 'gm', 0, [0, 0, a])
  })
  for (const t of sides)
    boom(25, t > 0 ? 'C6' : 'C7', '上面ガイドローラー ' + side(t), 'wh', [1, 0, 12, 0], () => {
      across(-108.16, 10.42, t * 0.06, t * 1.16, 1.76, 'wh')
      across(-108.16, 10.42, t * 1.12, t * 1.59, 2.03, 'wh')
      block([-108.16, 9.27, t * 1.43], [2.33, 1.69, 0.42], 'wh')
    })
}
export function boomAssembly() {
  shells()
  head()
  fittings()
}
