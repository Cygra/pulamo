import { box, patch, ring, plate, label, print, group, pi, sides, spline, lathe } from '../../model/tools.js'
import { piece, up, out, side, rod, post, pipe, floor, transverse, mark, rail, panelText } from './parts.js'

// 組立図の側面・平面・前後正面から起こした船体線図。各列は X, 船底高さ, 半幅, バルジの張り出し。
// 水線の前後で船首材の傾斜と船尾の絞りが異なるため、一様な縮尺で断面をつぶさない。
const lines = [
  [-119.5, 39.3, 0.18, 0],
  [-117, 35.2, 2.32, 0],
  [-112, 32.3, 6.25, 0],
  [-105, 28.6, 10.4, 0],
  [-98, 23, 13.2, 0],
  [-92, 22.05, 15.32, 0],
  [-84, 22, 17.5, 0],
  [-79, 22, 18.14, 0],
  [-73, 22, 18.6, 1.62],
  [-65, 22, 18.8, 3.05],
  [-50, 22, 18.9, 3.55],
  [-30, 22, 18.9, 3.65],
  [0, 22, 18.9, 3.65],
  [30, 22, 18.9, 3.65],
  [50, 22, 18.8, 3.43],
  [62, 22, 18.3, 2.34],
  [68, 22, 17.96, 0],
  [75, 22, 17.42, 0],
  [83, 22, 16.62, 0],
  [90, 22.12, 15.55, 0],
  [96, 23.4, 14.65, 0],
  [102, 27, 13.22, 0],
  [108, 31.35, 11.4, 0],
  [112, 33.8, 9.01, 0],
  [115, 35, 5.7, 0],
  [116.8, 35.85, 0.16, 0],
]
const hullAt = (u) => spline(lines, u)
function station(x) {
  let lo = 0,
    hi = 1
  for (let k = 0; k < 18; k++) {
    const mid = (lo + hi) / 2
    if (hullAt(mid)[0] < x) lo = mid
    else hi = mid
  }
  return hullAt((lo + hi) / 2)
}
export const width = (x) => station(x)[2]
const top = (x) =>
  50.25 + 6.85 * Math.pow(Math.max(0, -x - 61) / 58.5, 2.28) + 1.42 * Math.pow(Math.max(0, x - 60) / 57, 2)
function brim(s, x, y) {
  return [x, y, s * width(x)]
}
function lower(s) {
  const p = (u, v) => {
    const [x, b, w, f] = hullAt(u)
    const t = (v * pi) / 2
    const k = Math.max(0, Math.min(1, (Math.abs(x) - 60) / 48))
    const y = b + (37.6 - b) * (1 - Math.cos(t)) ** (0.8 + k * 0.31)
    const z = (w + Math.max(0, f)) * Math.sin(t) ** (0.56 + k * 2.22)
    return [x, y, s * (0.025 + z)]
  }
  patch(150, 15, p, 'sKeel')
  patch(
    150,
    4,
    (u, t) => {
      const [x, b, w, f] = hullAt(u)
      return [x, Math.max(b, 37.6) * (1 - t) + 40.8 * t, s * (0.025 + w + Math.max(0, f))]
    },
    'sHull'
  )
  patch(
    150,
    1,
    (u, t) => {
      const [x, , w, f] = hullAt(u)
      return [x, 40.8, s * (0.025 + w + Math.max(0, f) * t)]
    },
    'sSteel'
  )
  patch(
    150,
    1,
    (u, t) => {
      const [x, , w] = hullAt(u)
      return [x, 40.8, s * (0.025 + w - t * Math.min(0.63, w))]
    },
    'sHull'
  )
  // 外板の重ね代と喫水標。突起も外板と同じ成形部品に含める。
  for (const v of [0.28, 0.48, 0.68]) {
    pipe(
      Array.from({ length: 76 }, (_, i) => p(0.09 + i * 0.0113, v)),
      0.041,
      'sKeel',
      5
    )
  }
  for (let i = 0; i < 17; i++) {
    const y = 29.7 + i * 0.66
    const v = Math.acos(1 - ((y - 22) / 15.6) ** 1.25)
    const z = 22.55 * (y > 37.6 ? 1 : Math.sin(v) ** 0.56)
    box([0, y, s * (z + 0.055)], [i % 5 === 0 ? 1.1 : 0.59, 0.098, 0.09], 'sWhite')
  }
  // プロペラ軸の出口。プロペラは工程 4 で左右別に取り付ける。
  rod([89, 25, s * 6], [104.93, 26, s * 6], 1.5, 'sKeel', 0.72, 20)
  pipe(
    [
      [102, 30, s * 7],
      [104, 26, s * 6],
      [101, 28, s * 4.6],
    ],
    0.31,
    'sKeel'
  )
  if (s === 1) {
    // 船尾にある舵の枠
    pipe(
      [
        [108, 35, 1.29],
        [108.2, 22.3, 1.29],
        [115.73, 22.3, 1.29],
        [115.73, 35.8, 1.29],
      ],
      0.36,
      'sKeel'
    )
  }
}
function layer(s) {
  const at = (u, t) => {
    const [x, , w] = hullAt(u)
    return [x, 40.86 + (top(x) - 40.86) * t, s * (w + 0.018)]
  }
  patch(150, 4, at, 'sHull')
  patch(
    150,
    1,
    (u, t) => {
      const [x, , w] = hullAt(u)
      return [x, top(x), s * (w + 0.018 - Math.min(w - 0.02, 0.45) * t)]
    },
    'sHull'
  )
  patch(
    150,
    1,
    (u, t) => {
      const [x, , w] = hullAt(u)
      return [x, top(x) * (1 - t) + 40.86 * t, s * (w + 0.018 - Math.min(w - 0.02, 0.45))]
    },
    'sSteel'
  )
  // ガンネル、縦の外板継ぎ目、丸窓と舷窓縁
  for (const t of [0.31, 0.74, 1]) {
    pipe(
      Array.from({ length: 145 }, (_, i) => at(0.004 + i * 0.00686, t)),
      t === 1 ? 0.144 : 0.065,
      'sHull'
    )
  }
  for (let x = -95; x < 102; x += 14) rod(...[42, top(x)].map((y) => brim(s, x, y)), 0.075, 'sHull')
  const port = (x, y, r) => {
    const z = width(x) + 0.091
    const m = (width(x + 0.25) - width(x - 0.25)) * 2
    group([x, y, s * z], [0, -s * Math.atan(m), 0], () => {
      rod([0, 0, -s * 0.11], [0, 0, s * 0.015], r, 'sBlack', r, 14)
      ring(0, 0, 0, r, 0.091, 'sHull', [0, 0, 0], 14)
      box([0, r + 0.08, 0], [r * 2.05, 0.11, 0.23], 'sHull')
    })
  }
  for (let x = -85; x < 112; x += 4.25) if ((x > -66 || x < -74) && Math.abs(x) % 17 < 13.2) port(x, 46.43, 0.41)
  for (const x of [-111, -107, -102, -95, -89, -68, -59, 75, 84, 108]) port(x, top(x) - 1.34, 0.39)
  // 船首の文字を曲面上に展開。右舷の画像を鏡文字にしない。
  const name = print(640, 384, (c) => {
    c.fillStyle = '#fffef5'
    c.textAlign = 'center'
    c.font = 'bold 106px serif'
    c.fillText('宗  谷', 320, 97)
    c.font = 'bold 70px sans-serif'
    c.fillText('S Ō Y A', 320, 195)
    c.font = 'bold 148px sans-serif'
    c.fillText('PL 107', 320, 365, 605)
  })
  patch(
    20,
    4,
    (u, v) => {
      const x = -97.5 + (2 * u - 1) * s * 7.45
      return [x, 41.6 + v * 7.9 + 0.07 * (-x - 97.5), s * (width(x) + 0.17)]
    },
    mark(name, 2)
  )
  for (let y = 41.55; y < 45; y += 0.81)
    for (let x = -100; x < -75; x += 1.13) {
      box([x, y, s * (width(x) + 0.064)], [0.11, 0.12, 0.09], 'sHull')
    }
  const x = -112.33
  group([x, 49, s * (width(x) + 0.13)], [0, -s * 0.596, 0], () => {
    plate(
      [
        [-2.7, 2.3],
        [2.7, 2.3],
        [2.3, -1.4],
        [0, -3],
        [-2.3, -1.4],
      ],
      0,
      0.45,
      'sHull',
      0
    )
    rod([0, 0, 0], [0, 0, 0.25 * s], 1.76, 'sKeel')
    ring(0, 0, 0.31 * s, 1.71, 0.19, 'sHull')
  })
  patch(
    12,
    1,
    (u, v) => {
      const z = (0.02 + u * 4.71) * s
      return [116.92 - 0.037 * z * z, 44 + 2.64 * v, z]
    },
    mark(panelText(s === 1 ? 'S Ō' : 'Y A'), 2),
    (u, v) => [s === 1 ? 1 - u : u, v]
  )
}
function deck(x0, x1, y, material, pad = 0.77) {
  const points = []
  for (let i = 0; i <= 84; i++) {
    const x = x0 + ((x1 - x0) * i) / 84
    points.push([x, Math.max(0.2, width(x) - pad)])
  }
  floor(
    [
      ...points,
      ...points
        .slice()
        .reverse()
        .map(([x, z]) => [x, -z]),
    ],
    y - 0.67,
    0.67,
    material
  )
}
// 船首材の傾斜を全船首部品へ共通に適用。水線と甲板の断面で同じ直立線を使わない。
export function rakeBow(root) {
  for (const p of root.children) {
    const { center, size } = p.userData
    if (center.x - size.x / 2 >= -109.25) continue
    let min = Infinity,
      max = -Infinity
    for (const m of p.children) {
      const g = m.geometry,
        pos = g.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        if (x < -109.25)
          pos.setX(i, x + ((-109.25 - x) * Math.min(3.4, Math.max(0, 57.1 - pos.getY(i)) * 0.183)) / 10.25)
      }
      g.computeBoundingBox()
      g.computeVertexNormals()
      min = Math.min(min, g.boundingBox.min.x)
      max = Math.max(max, g.boundingBox.max.x)
    }
    center.x = (max + min) * 0.5
    size.x = max - min
  }
  return root
}
function strakes(x0, x1, y, w) {
  for (let i = -w; i <= w; i++) {
    let a = x0,
      b = x1
    while (a < b && width(a) < Math.abs(i) + 1.21) a += 0.6
    while (b > a && width(b) < Math.abs(i) + 1.21) b -= 0.6
    if (b > a) box([(a + b) / 2, y, i], [b - a, 0.036, 0.035], 'sFrame')
  }
}
function helideck() {
  const p = [
    [-11.4, -17.94],
    [54, -17.94],
    [55.8, -23.72],
    [93, -23.72],
    [115.6, -18.13],
    [115.6, 18.13],
    [93, 23.72],
    [55.8, 23.72],
    [54, 17.94],
    [-11.4, 17.94],
  ]
  floor(p, 54.84, 0.59, 'sWhite')
  floor(p, 55.43, 0.07, 'sFlight')
  for (const s of sides) {
    box([24.25, 55.515, s * 14.01], [59.95, 0.03, 7.65], 'sWood')
    for (let i = 0; i < 8; i++) box([24.25, 55.535, s * (10.53 + i)], [59.95, 0.025, 0.057], 'sFrame')
  }
  // 着艦標識。白線は同一の塗装面に焼き付け、透明な余白に部品を置かない。
  const stripes = print(1260, 1000, (c, w, h) => {
    c.scale(w / 56, h / 47)
    const line = (x, z, q, r, color = '#f9f8ef', width = 0.48) => {
      c.strokeStyle = color
      c.lineWidth = width
      c.beginPath()
      c.moveTo(x - 59.6, z + 23.5)
      c.lineTo(q - 59.6, r + 23.5)
      c.stroke()
    }
    line(60, 0, 115.5, 0)
    line(82, -23, 82, 23, '#ecae29', 0.98)
    line(88, -23, 88, 23)
    for (const side of [-1, 1]) {
      line(97.6, 0, 115.5, 17.93 * side)
      line(80.35, 17.19 * side, 97.6, 0)
      c.fillStyle = '#30363d'
      c.strokeStyle = '#fffef5'
      c.fillRect(30.96, 22.58 + 5.1 * side, 4.01, 1.84)
      c.strokeRect(30.96, 22.58 + 5.1 * side, 4.01, 1.84)
    }
  })
  patch(
    32,
    1,
    (u, v) => {
      const x = 59.6 + 55.94 * u
      return [x, 55.526, (1 - 2 * v) * Math.min(23.45, 17.96 + 0.247 * (115.6 - x))]
    },
    mark(stripes, 5),
    (u, v, p) => [u, 0.5 - p[2] / 47]
  )
  for (const s of sides)
    pipe(
      [
        [115.46, 55.5, 0],
        [115.46, 55.5, s * 17.8],
        [93, 55.5, s * 23.4],
        [56.2, 55.5, s * 23.4],
      ],
      0.118,
      'sWhite'
    )
}
function net() {
  // 展張した落下防止網。前後・側縁の枠、桟、網目を立体で分離。
  const a = [
    [56, 24.04],
    [93, 24.04],
    [115.86, 18.42],
    [115.86, -18.42],
    [93, -24.04],
    [56, -24.04],
  ]
  const b = [
    [56, 27.5],
    [93.4, 27.5],
    [119.4144, 20.96],
    [119.4144, -20.96],
    [93.4, -27.5],
    [56, -27.5],
  ]
  function pt(i, u, t) {
    const interp = (v, j) => v[i][j] + (v[i + 1][j] - v[i][j]) * u
    return [interp(a, 0) * (1 - t) + interp(b, 0) * t, 55.37 + t * 0.24, interp(a, 1) * (1 - t) + interp(b, 1) * t]
  }
  for (let i = 0; i < 5; i++) {
    const n = Math.round(Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1]) / 0.66)
    for (let j = 0; j <= n; j++) rod(pt(i, j / n, 0), pt(i, j / n, 1), j % 12 === 0 ? 0.08 : 0.045, 'sBrass', 0.045, 5)
    for (let j = 0; j <= 7; j++)
      rod(pt(i, 0, j / 7), pt(i, 1, j / 7), j === 0 || j === 7 ? 0.09 : 0.042, 'sBrass', 0.042, 5)
  }
}
export function hull() {
  for (const s of sides)
    piece(1, s > 0 ? 'A11' : 'A39', side(s) + '船体', s === 1 ? null : out(2, -27), () => lower(s), [
      s > 0 ? 7 : 6,
      8,
      9,
      10,
    ])
  piece(1, 'A36', '船底補強板', out(1, -4), () => box([-84, 23.5, 0], [3.6, 0.65, 5.8], 'raw'))
  for (const [i, x] of [-87, -55, -18, 28, 82].entries()) {
    const [, , w] = station(x)
    const z = w - (Math.abs(x) > 80 ? 1.9 : 0.78)
    piece(1, ['A20', 'A21', 'A18', 'A19', 'C31'][i], '船体隔壁 ' + (i + 1), out(1, -3), () => {
      const shape = [
        [0, 40.57],
        [z, 40.57],
        [z * 0.88, 34],
        [z * 0.65, 30],
        [z * 0.37, 27],
        [z * 0.16, 25.9],
        [0, 25.9],
      ]
      transverse(
        [
          ...shape,
          ...shape
            .slice(1, -1)
            .reverse()
            .map(([a, y]) => [-a, y]),
        ],
        x,
        0.85,
        'raw'
      )
      box([x, 40.39, 0], [1.08, 0.69, x === -87 ? (w - 0.21) * 2 : z * 1.96], 'raw')
    })
  }
  for (const s of sides)
    for (let i = 0; i < 4; i++) {
      const x = -39 + i * 26
      piece(1, 'MA' + (126 - i), side(s) + 'ビルジキール ' + (i + 1), out(3, s * 37), () => {
        const t = (0.29 * pi) / 2,
          y = 22 + 15.6 * (1 - Math.cos(t)) ** 0.8
        patch(
          20,
          1,
          (u, v) => {
            const q = station(x + (u - 0.5) * 25.93)
            return [q[0], y - 0.78 * v, s * ((q[2] + q[3]) * Math.sin(t) ** 0.56 + 0.21 + v * 1.26)]
          },
          'sKeel'
        )
      })
    }
  piece(2, 'A2', '中央甲板', up(1, 12), () => deck(-67, 84, 41.53, 'sSteel', 1.02))
  for (const [i, x] of [3, 47].entries())
    piece(2, i ? 'A9' : 'A1', '甲板下隔壁 ' + (i + 1), up(2, 17), () => box([x, 44.39, 0], [0.71, 5.63, 33.1], 'raw'))
  for (const s of sides)
    piece(2, s > 0 ? 'C6' : 'C29', side(s) + '外板と舷窓', out(3, s * 25), () => layer(s), [s > 0 ? 1 : 2, 3])
  piece(2, 'C23', '前甲板隔壁', up(2, 17), () => box([-56, 44.4, 0], [0.76, 5.64, 32], 'sSteel'))
  piece(2, 'E16', '前甲板', up(4, 27), () => {
    deck(-117.78, -24.16, 48, 'sWood', 0.72)
    strakes(-116, -24.21, 48.01, 17)
    box([-61, 48.067, 0], [61, 0.1, 17], 'sSteel')
    for (const s of sides) {
      for (const x of [-100, -92, -84, -76, -68]) rod([x, 48.11, s * 7.8], [x + 5, 48.11, s * 7.8], 0.064, 'sSteel')
    }
  })
  piece(2, 'C25', '後甲板', up(4, 27), () => {
    deck(-24, 115.68, 48, 'sSteel')
    for (const s of sides) box([51, 48.003, s * 10], [85, 0.05, 7.8], 'sWood')
  })
  piece(
    2,
    'T3',
    '船橋下正面窓',
    up(5, 35),
    () => {
      box([-23.4, 51.38, 0], [0.84, 6.63, 32.72], 'sWhite')
      for (let i = -8; i <= 8; i++) {
        box([-23.82, 53, i * 1.86], [0.08, 1.65, 1.58], 'sFrame')
        box([-23.87, 53, i * 1.86], [0.06, 1.36, 1.28], 'sGlass')
      }
      for (let i = -4; i <= 4; i++) rod([-23.79, 49.92, i * 3.46], [-23.91, 49.92, i * 3.46], 0.37, 'sBlack')
    },
    [14, 23]
  )
}
export function structures() {
  piece(3, 'C7', '後部隔壁', up(1), () => box([62, 51.39, 0], [0.78, 6.62, 31.4], 'sWhite'))
  for (const s of sides) {
    const aft = (k) => side(s) + ' ' + k
    piece(3, 'L15', aft('作業灯'), up(1), () => post(89, 48.11, s * 9.51, 3.38, 0.25))
    piece(3, s > 0 ? 'A12' : 'A13', aft('揚錨機'), up(1), () => {
      box([80, 48.63, s * 9], [3.3, 1.12, 3.6], 'sGreen')
      rod([80, 49.66, s * 7.45], [80, 49.66, s * 10.55], 1.31, 'sGreen')
    })
    for (const [i, x] of [71, 87, 107].entries()) {
      piece(3, 'L' + [12, 16, 17][i], aft('通風筒 ' + (i + 1)), up(1), () => {
        post(x, 48.1, s * 6, 3.88, 0.48)
        post(x, 51.98, s * 6, 0.5, 0.79)
      })
    }
    for (const [i, x] of [94, 104].entries())
      piece(3, 'K18', aft('後部リール ' + (i + 1)), up(2), () => {
        rod([x, 48.85, s * 7], [x, 48.85, s * 8.85], 0.76, 'sCanvas')
      })
    for (const [i, x] of [69, 99].entries())
      piece(3, (s > 0 ? ['C10', 'C11'] : ['C26', 'C27'])[i], aft('甲板機室 ' + (i + 1)), up(2), () => {
        box([x, 49.62, s * 10.05], [4.18, 3.09, 1.99], 'sWhite')
      })
  }
  piece(3, 'C1', '後部キャプスタン', up(1), () => post(106, 48.08, 0, 1.8, 1.25))
  piece(3, 'C17', '船尾機室', up(1), () => box([84, 49.72, 0], [6, 3.31, 5.4], 'sWhite'))
  for (const s of sides) {
    piece(4, s > 0 ? 'A5' : 'A6', side(s) + 'スクリュー', [1, 7, 0, 0], () => {
      rod([105, 26, s * 6], [106.87, 26, s * 6], 0.76, 'sSteel', 0.27, 20)
      for (let i = 0; i < 4; i++)
        group([105.71, 26, s * 6], [(i * pi) / 2 + 0.38, 0, 0], () => {
          group([0, 0, 0], [0, s * 0.29, 0], () =>
            transverse(
              [
                [0, 0.38],
                [0.61, 1],
                [1.38, 2.87],
                [1.1, 3.7],
                [0.28, 4.02],
                [-0.59, 3.54],
                [-0.97, 2.51],
                [-0.43, 0.72],
              ],
              0,
              0.22,
              'sSteel'
            )
          )
        })
    })
  }
  piece(4, 'G10', '舵軸受', out(2, -10), () => rod([108.82, 31.31, -1.1], [108.82, 31.31, 1.1], 0.45, 'sKeel'))
  piece(4, 'E7', '舵', out(3, -12), () =>
    plate(
      [
        [108.72, 30.76],
        [115.2, 32.71],
        [115.2, 23.13],
        [108.87, 23.13],
      ],
      0,
      1.22,
      'sKeel',
      0
    )
  )
  for (const s of sides) {
    piece(5, s > 0 ? 'A7' : 'A8', side(s) + '中央甲板室', up(1), () => {
      box([18.9, 51.43, s * 17.33], [82.95, 6.68, 0.55], 'sWhite')
      for (let i = -4; i < 12; i++) {
        const x = i * 5
        for (const z of [17.04, 17.64]) {
          rod([x, 51.89, s * (z - 0.08)], [x, 51.89, s * (z + 0.08)], 0.42, 'sSteel')
        }
        box([x - 1.72, 51.43, s * 17.61], [0.16, 6.56, 0.23], 'sWhite')
      }
    })
    for (const [i, x] of [65.4, 76.6, 90.1, 101.85, 111].entries()) {
      piece(5, 'L' + [7, 9, 18, 8, 14][i], side(s) + '飛行甲板支柱 ' + (i + 1), up(1), () => {
        const z = s * [15.64, 15, 14.07, 11.24, 6.5][i]
        post(x, 48.08, z, 6.61, 0.43)
        box([x, 54.47, z], [3, 0.49, 1.12], 'sWhite')
        for (const t of sides) rod([x, 52.9, z], [x + t * 1.48, 54.39, z], 0.18)
      })
    }
    for (const [i, x] of [69, 79, 92].entries()) {
      const z = (t) => s * (width(t) - 0.11)
      piece(
        5,
        'MA' +
          [
            [51, 114, 96],
            [52, 71, 94],
          ][s > 0 ? 0 : 1][i],
        side(s) + '船尾手すり ' + (i + 1),
        up(2, 12),
        () =>
          rail(
            [
              [x - 3.5, top(x - 3.5) + 0.22, z(x - 3.5)],
              [x + 3.5, top(x + 3.5) + 0.22, z(x + 3.5)],
            ],
            2.28
          )
      )
    }
    piece(5, s > 0 ? 'A14' : 'A15', side(s) + '通路はしご', up(4, 25), () =>
      box([-8.5, 56.91, s * 14.8], [1.5, 2.68, 1.13], 'sFrame')
    )
    piece(5, s > 0 ? 'MA20' : 'MA21', side(s) + '通路手すり', up(5, 30), () =>
      rail(
        [
          [-9.2, 55.61, s * 15.51],
          [-7.78, 55.61, s * 15.51],
        ],
        2.72
      )
    )
  }
  piece(5, 'MA95', '船尾の円弧手すり', up(2), () => {
    const side = Array.from({ length: 11 }, (_, i) => {
      const x = 99 + i * 1.75
      return [x, top(x) + 0.21, width(x) - 0.18]
    })
    rail(
      [
        ...side,
        ...side
          .slice()
          .reverse()
          .map(([x, y, z]) => [x, y, -z]),
      ],
      2.19
    )
  })
  piece(5, 'A27', '中央甲板室内壁', up(1), () => box([-11, 51.4, 0], [0.63, 6.7, 30.4], 'sInterior'))
  piece(5, 'E15', '左舷扉', up(1), () => box([16, 51.4, 17.88], [1.92, 6.56, 0.1], 'sWhite'))
  piece(5, 'C24', 'ヘリコプター甲板', up(3, 19), helideck, [15])
  piece(5, 'MA89', '飛行甲板の転落防止網', up(4, 25), net)
}
export function stand() {
  piece(
    22,
    'G1',
    '展示台',
    [1, 0, -12, 0],
    () => {
      const p = [
        [-62, 0],
        [62, 0],
        [60.3, 8.55],
        [-60.3, 8.55],
      ]
      plate(p, 0, 25, 'sStand', 0)
      const plaque = print(1700, 104, (c, w, h) => {
        c.fillStyle = '#f3ecd9'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = '#3e2119'
        c.lineWidth = 6
        c.strokeRect(3, 3, w - 6, h - 6)
        c.fillStyle = '#201b21'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = 'bold 68px serif'
        c.fillText('南極観測船    宗  谷   “第三次南極観測隊”', w / 2, h * 0.54, w - 40)
      })
      for (const s of sides) label([0, 4.12, s * 12.54], 105, 6.62, mark(plaque, 22), s === 1 ? 0 : pi)
    },
    [24]
  )
  for (const s of sides) {
    const x = s * 27.5
    piece(22, 'F1', (s === 1 ? '船尾' : '船首') + '側の展示脚', [2, 0, 11, 0], () => {
      group([x, 8.63, 0], [0, 0, 0], () => {
        const foot = lathe(
          [
            [0, 0],
            [5.1, 0],
            [5.1, 0.6],
            [4.42, 0.84],
            [4.42, 1.38],
            [4.85, 1.56],
            [4.8, 2.14],
            [4.38, 2.24],
            [3.85, 4.9],
            [2.75, 7.73],
            [2.46, 8.44],
            [2.89, 8.76],
            [2.92, 9.35],
            [2.11, 9.72],
            [2.07, 10.33],
            [0, 10.33],
          ],
          'sGilt',
          32
        )
        foot.rotation.set(0, 0, 0)
      })
    })
    piece(22, s > 0 ? 'A28' : 'A29', (s === 1 ? '船尾' : '船首') + '側の受け台', [3, 0, 19, 0], () => {
      transverse(
        [
          [-11.63, 21.9],
          [-9.5, 21.92],
          [0, 21.92],
          [11.6, 21.9],
          [11.6, 20.94],
          [5.3, 20.66],
          [3.2, 19.06],
          [-3.2, 19.06],
          [-5.3, 20.66],
          [-11.6, 20.94],
        ],
        x,
        2.86,
        'sKeel'
      )
    })
  }
}
