import { part, mm, group, bar, tube, bolt, disc, patch, mid, sides, spline, print, plate, pi, hub } from './tools.js'
import { stamp, noseMark } from './markings.js'

function stripe(s) {
  return print(
    2048,
    1536,
    (c, w, h) => {
      c.fillStyle = '#fff'
      c.fillRect(0, 0, w, h)
      c.scale(w / 500, -h / 375)
      c.translate(442, -600)
      const fill = (path, color) => {
        c.fillStyle = color
        c.fill(new Path2D(path))
      }
      const grey = c.createLinearGradient(0, 389, 0, 490)
      for (const [t, col] of [
        [0, '#6a696e'],
        [0.56, '#77777e'],
        [0.57, '#9f9da1'],
        [1, '#76767a'],
      ])
        grey.addColorStop(t, col)
      fill('M-228 480L52 486L52 420L-121 414Q-146 413 -146 381Q-147 359 -153 366L-178 436Q-191 477 -228 480Z', grey)
      fill(
        'M-414 471C-347 474 -273 479 -232 479Q-195 480 -182 441Q-160 385 -148 333L-178 330Q-194 404 -218 441C-237 467 -287 464 -414 471Z',
        '#212125'
      )
      fill(
        'M-414 468C-324 464 -253 464 -233 451Q-209 441 -182 330L-219 327Q-229 392 -255 432C-270 454 -336 456 -414 468Z',
        '#ff3915'
      )
      c.scale(1, -1)
      stamp(c, 'HONDA', -311, -494, 149, 18, '#12131a', s, -0.017)
    },
    'pearl'
  )
}

function edge(fn, r, m) {
  tube(
    Array.from({ length: 49 }, (_, i) => fn(i / 48)),
    r,
    m
  )
}

// 灯火はすべて同じ湾曲基準面を使う。負の X が車体前方。
// 反射鏡とレンズはカウルの開口部の奥に収める。
export function face(y, z, depth = 0) {
  return [-435 + 0.242 * (y - 464) + 17 * (z / 98) ** 2 + depth, y, z]
}
function brow(u, v) {
  const a = 2 * u - 1
  const [x, y, w] = spline(
    [
      [-406.444, 582, 98],
      [-382, 607, 105],
      [-340, 636, 117],
      [-304, 656, 129],
      [-267, 680, 139],
    ],
    v
  )
  return [x + (17 + 38 * v) * a * a, y - 13 * a * a * v, w * a]
}
function screen(u, v) {
  const a = 2 * u - 1
  return [-267 + 56 * v + (55 + 18 * v) * a * a, 680 + 91.636 * v - (13 + 3 * v) * a * a, (139 + 5 * v) * a]
}
function side(s) {
  // 断面は灯火脇、ウインカー下、ダクト上端、タンク脇を順に通る。
  const rows = [
    [
      [-389.444, 582, 98],
      [-359, 568, 124],
      [-305, 566, 147],
      [-233, 539, 152],
      [-151, 525, 145],
      [-60, 515, 138],
      [-8, 502, 128],
    ],
    [
      [-399, 542, 98],
      [-358, 543, 130],
      [-310, 539, 155],
      [-236, 526, 164],
      [-151, 514, 159],
      [-57, 505, 143],
      [-5, 498, 128],
    ],
    [
      [-415.58, 474, 98],
      [-364, 475, 141],
      [-304, 479, 168],
      [-236, 481, 173],
      [-150, 484, 171],
      [-62, 485, 150],
      [0, 486, 126],
    ],
    [
      [-418, 464, 98],
      [-366, 462, 136],
      [-305, 459, 161],
      [-227, 455, 164],
      [-145, 451, 165],
      [-60, 452, 147],
      [3, 453, 126],
    ],
    [
      [-377, 455, 109],
      [-329, 448, 128],
      [-270, 441, 151],
      [-212, 427, 158],
      [-150, 417, 165],
      [-78, 418, 170],
      [4, 444, 133],
    ],
  ]
  const loft = (grid, u, v) => {
    const [x, y, z] = spline(
      grid.map((row) => spline(row, u)),
      v
    )
    return [x, y, z * s]
  }
  const upper = (u, v) => loft(rows, u, v)
  const apron = [
    rows[4].slice(0, 6),
    [
      [-320, 444, 110],
      [-288, 437, 119],
      [-252, 422, 139],
      [-198, 408, 155],
      [-151, 400, 165],
      [-88, 399, 172],
    ],
    [
      [-269, 415, 115],
      [-253, 403, 121],
      [-229, 388, 149],
      [-196, 370, 161],
      [-151, 363, 168],
      [-88, 367, 174],
    ],
    [
      [-239, 367, 114],
      [-230, 354, 120],
      [-217, 336, 155],
      [-190, 328, 164],
      [-147, 334, 169],
      [-87, 331, 174],
    ],
    [
      [-225, 321, 109],
      [-218, 308, 119],
      [-209, 303, 142],
      [-179, 300, 158],
      [-137, 304, 170],
      [-80, 302, 172],
    ],
    [
      [-221, 286, 93],
      [-213, 279, 113],
      [-196, 271, 139],
      [-165, 266, 153],
      [-126, 276, 169],
      [-76, 284, 172],
    ],
    [
      [-215, 264, 90],
      [-200, 257, 110],
      [-180, 249, 138],
      [-157, 246, 161],
      [-118, 255, 172],
      [-70, 270, 172],
    ],
  ]
  const lower = (u, v) => loft(apron, u, v)
  const m = stripe(s)
  for (const fn of [upper, lower]) {
    const inner = (u, v) => {
      const [x, y, z] = fn(u, v)
      return [x, y, z - s * 2.2]
    }
    const slot = fn === upper ? [-104, 444, 6] : undefined
    patch(72, 40, fn, m, (u, v, [x, y]) => [(x + 442) / 500, (y - 225) / 375], slot)
    patch(72, 40, inner, 'satin', undefined, slot)
    for (const j of [0, 1]) patch(40, 1, (v, t) => mid(fn(j, v), inner(j, v), t), 'pearl')
  }
  hub(-104, 444, 154 * s, 12, 23, 'steel', 6)
  edge((u) => upper(u, 0), 2, 'pearl')
  edge((u) => lower(u, 1), 2, 'pearl')
  edge((v) => lower(1, v), 1.8, 'pearl')
  patch(
    48,
    6,
    (u, v) => {
      const [x, y, z] = upper(u, 0)
      return [x + v * 6, y - 6 * v, z - 9 * s * v]
    },
    'pearl'
  )
  patch(
    42,
    5,
    (u, v) => {
      const [x, y, z] = lower(u, 1)
      return [x + v * 4, y + 3 * v, z - 9 * s * v]
    },
    'pearl'
  )
  // 内側に折れ込むルーバーと、下端の折り返し
  patch(
    4,
    32,
    (u, v) => {
      const [x, y, z] = lower(0, v)
      return [x + 7 * u, y, z - u * 4 * s]
    },
    'satin'
  )
  // レンズ両側と庇の間
  patch(48, 4, (u, v) => mid(upper(0, 0.75 * u), face(582 - 118 * u, s * 98), v), 'pearl')
  patch(
    42,
    8,
    (u, v) => {
      const [x, y, z] = brow(s > 0 ? 1 : 0, u)
      const end = spline(
        [upper(0, 0), [-359, 568, s * 124], [-305, 566, 147 * s], [-272, 573, s * 136], [-232, 615, s * 124]],
        u
      )
      return mid([x, y, z], end, v)
    },
    'pearl'
  )
  edge((u) => mid(brow(s > 0 ? 1 : 0, 0.55 + u * 0.36), [-258, 582, s * 130], 0.78), 2, 'satin')
}
function blinker(s) {
  const signal = (u, v) => {
    const a = mid([-358, 573, 132], [-286, 568, 160], u)
    const b = mid(a, [-309, 618, 153], v)
    return [
      b[0] - 9 * Math.sin(u * pi) * (1 - v) - 6 * Math.sin(pi * v),
      b[1] + 8 * Math.sin(pi * v),
      (b[2] + 8 * Math.sin(u * pi) * (1 - v) + 6 * Math.sin(pi * v)) * s,
    ]
  }
  const base = (u, v) => {
    const [x, y, z] = signal(u, v)
    return [x + 3, y - 1, z - 3 * s]
  }

  return { signal, base }
}
// ミラーの付け根とカウルの受けを同じ断面から作る。
function foot(s, u, v) {
  const [x, y, z] = brow(s > 0 ? 1 : 0, 0.43 + 0.55 * u)
  return [x + v * 3, y + 2 * v, z + s * (1 + 5 * v)]
}
function nose() {
  for (const s of sides) {
    side(s)
    const { base } = blinker(s)
    patch(
      36,
      8,
      (u, v) => {
        const [x, y, z] = base(0, u)
        return mid([x + 1, y, z - 2 * s], brow(s > 0 ? 1 : 0, 0.08 + u * 0.34), v)
      },
      'pearl'
    )
    patch(
      30,
      8,
      (u, v) => {
        const [x, y, z] = base(u, 0)
        return mid([x, y - 1, z - 1.2 * s], [-338 + 61 * u, 561, 124 * s], v)
      },
      'pearl'
    )
    patch(
      24,
      8,
      (u, v) => {
        const [x, y, z] = base(1, u)
        return mid([x + 1, y - 1, z - 2 * s], [-275, 569 + 42 * u, 127 * s], v)
      },
      'satin'
    )
    patch(20, 4, (u, v) => foot(s, u, v), 'satin')
    edge((u) => foot(s, u, 1), 1.96, 'satin')
  }
  edge((u) => brow(u, 1), 0.6, 'satin')
  patch(64, 32, brow, 'pearl')
  patch(
    56,
    12,
    (u, v) => {
      const [x, y, z] = brow(0.178 + 0.644 * u, 0.087 + v * 0.182)
      return [x - 0.58, y + 0.65, z]
    },
    noseMark()
  )
  // 開口を貫く面は作らず、左右の柱と上下の縁に厚みをつける。
  for (const s of sides) {
    patch(
      8,
      236,
      (u, v) => {
        const y = 464 + 118 * v
        return mid(lamp(y, s * 83), face(y, s * 98), u)
      },
      'pearl'
    )

    patch(3, 210, (u, v) => lamp(470 + 105 * v, s * 83, 6 * u), 'satin')
  }
  for (const [lo, hi] of [
    [464, 470],
    [575, 582],
  ]) {
    patch(48, 2, (u, v) => lamp(lo + (hi - lo) * v, 166 * (u - 0.5)), 'pearl')
  }
  patch(48, 5, (u, v) => mid(face(464, 196 * (u - 0.5)), [-363, 452, 217 * (u - 0.5)], v), 'pearl')
  edge((u) => face(464, 196 * (u - 0.5)), 2.3, 'pearl')
}
// 開口の角では R に沿ってレンズ・反射鏡も同じだけ幅を絞る。
function lamp(y, z, depth = 0) {
  const dy = Math.min(13, Math.max(0, Math.max(y - 562, 483 - y)))
  return face(y, (z * (70 + Math.sqrt(169 - dy * dy))) / 83, depth)
}
function lights() {
  part(12, 'E12', 'ヘッドライトリフレクター', () => {
    const dish = (u, v) => lamp(505 + 67.5 * v, (u - 0.5) * 161, 10 + 24 * Math.sin(pi * u) * Math.sin(pi * v))
    for (const s of sides) {
      patch(64, 1, (u, v) => lamp(505 + 67.5 * u, 81 * s, 5.8 + v * 9), 'black')
      patch(36, 1, (u, v) => lamp(538.75 + 33.75 * s, (u - 0.5) * 162, 6.5 + v * 6), 'black')
    }
    patch(48, 64, dish, 'mirror')
    for (const i of [0, 1]) {
      edge((v) => dish(i, v), 0.85, 'black')
      edge((u) => dish(u, i), 0.85, 'black')
    }
    bar(lamp(539, 0, 29), lamp(539, 0, 38), 13, 'steel')
    bar(lamp(539, 0, 22), lamp(539, 0, 29), 9, 'silver')
    for (const s of sides) bar(lamp(514, s * 50, 18), lamp(514, s * 50, 44), 6, 'satin')
  })
  part(12, 'F6', 'ヘッドライトレンズ', () => {
    const lens = (u, v) => lamp(506 + 65.5 * v, (u - 0.5) * 159, 3.8 + 1.3 * (2 * v - 1) ** 2)
    patch(64, 48, lens, 'glass')
    for (let j = 1; j < 68; j++) {
      const u = j / 68
      tube(
        [0, 0.28, 0.46, 0.75, 0.83, 0.91, 0.96, 1].map((v) => lens(u, v)),
        j % 13 === 0 ? 0.77 : 0.44,
        'silver',
        28,
        6
      )
    }
    for (const v of [0, 0.14, 0.26, 0.67, 0.88, 1]) edge((u) => lens(u, v), v === 0 || v === 1 ? 1.18 : 0.36, 'al')
    for (const u of [0, 0.22, 0.78, 1]) edge((v) => lens(u, v), 1, 'steel')
  })
  part(12, 'A2', 'ヘッドライト下部カバー', () => {
    // パールホワイトの枠の中で黒いルーバーが一段奥に入る。
    for (const s of sides) {
      patch(4, 48, (u, v) => lamp(471.4 + 32 * v, s * (79.6 + 2.4 * u), 0.7), 'pearl')
      patch(4, 48, (u, v) => lamp(471.4 + 32 * v, s * 81.6, 0.7 + 8.3 * u), 'pearl')
    }
    patch(42, 4, (u, v) => lamp(471.4 + 2.5 * v, (u - 0.5) * 164, 0.7), 'pearl')
    patch(40, 6, (u, v) => lamp(471.9 + 31.5 * v, (u - 0.5) * 161, 9), 'flat')
    for (let j = 0; j < 4; j++)
      patch(40, 4, (u, v) => lamp(474 + 8 * j + 3.5 * v, (u - 0.5) * (158 + j), 9 - 8 * v), 'satin')
  })
}
function indicators(s) {
  const left = s > 0
  part(12, left ? 'F3' : 'F1', 'フロントウインカー（' + (left ? '左' : '右') + '）', () => {
    const { signal, base } = blinker(s)
    patch(18, 10, base, 'satin')
    for (const k of [0, 1]) patch(14, 2, (v, t) => mid(base(k, v), signal(k, v), t), 'black')
    patch(18, 2, (u, t) => mid(base(u, 0), signal(u, 0), t), 'black')
    patch(28, 18, signal, 'amber')
    for (const i of [0, 1]) edge((v) => signal(i, v), 1.6, 'black')
    edge((u) => signal(u, 0), 1.6, 'black')
    for (let i = 1; i < 25; i++)
      tube(
        [0, 0.18, 0.4, 0.56, 0.75, 0.9].map((v) => signal(i / 25, v)),
        0.4,
        'amber',
        15,
        6
      )
  })
  part(12, left ? 'B4' : 'B3', 'バックミラー（' + (left ? '左' : '右') + '）', () => {
    const pad = (u, v) => {
      const [x, y, z] = foot(s, u, 1)
      const h = Math.sin(pi * u) ** 0.65
      return [x - 6 * v * h, y + (v * 12 - 4) * h, z + s * (3 + 16 * v * h)]
    }
    for (const v of [0, 1]) {
      patch(
        28,
        5,
        (u, t) => {
          const [x, y, z] = pad(u, t)
          return [x + 8 * v, y - 8 * v, z + s * 2 * v]
        },
        'satin'
      )
      patch(
        28,
        4,
        (u, t) => {
          const [x, y, z] = pad(u, v)
          return [x + 8 * t, y - 8 * t, z + s * 2 * t]
        },
        'satin'
      )
    }
    edge((u) => pad(u, 0), 0.93, 'satin')
    bar([-281, 645, s * 144], [-274, 650, s * 148], 11, 'satin')
    bar([-275, 648, 146 * s], [-268, 656, s * 153], 12, 'black', 11)
    tube(
      [
        [-281, 645, s * 144],
        [-274, 650, s * 148],
        [-256, 669, s * 152],
        [-243, 707, s * 157],
      ],
      11,
      'satin'
    )
    for (let i = 0; i < 5; i++)
      bar([-264 + 2 * i, 661 + 4 * i, s * (150 + i)], [-263 + 2 * i, 663 + 4 * i, s * (151 + i)], 12.5, 'black')
    group([-237, 726, s * 168.866], [s * -0.14, -s * 0.13, -0.09], () => {
      group([0, 0, 0], [0, -pi / 2, 0], () => {
        const poly = [
          [-33, -22],
          [-32, -13],
          [-19, 19],
          [-13, 23],
          [20, 26],
          [26, 23],
          [32, -17],
          [29, -24],
          [-27, -25],
        ].map(([x, y]) => [x * s, y])
        plate(poly, 0, 17, 'black', 3.5)
        plate(poly, -13, 1, 'steel', 1.7)
        plate(
          poly.map(([x, y]) => [x * 0.92, y * 0.86]),
          -16,
          1,
          'mirror',
          1
        )
      })
    })
  })
}
function insert() {
  // A1 の左右の網目を黒い奥面、斜交する細線、白い桟で構成。
  for (const s of sides) {
    const grille = (u, v) => {
      const [x, y, z] = spline(
        [
          [-119, 405, 172],
          [-132, 380, 175],
          [-131, 350, 176],
          [-123, 319, 176],
          [-108, 294, 175],
        ],
        v
      )
      return [x + 35 * u, y + 1.5 * u, (z + 6.5 + 1.5 * Math.sin(pi * u)) * s]
    }
    patch(16, 28, grille, 'flat')
    for (const j of [0, 1]) edge((v) => grille(j, v), 2.3, 'pearl')
    for (const j of [0, 0.5, 1]) edge((u) => grille(u, j), 2, 'pearl')
    for (let i = 0; i < 32; i++)
      for (const k of [0, 1]) {
        const start = i / 37
        tube([grille(k, start), grille(0.5, start + 0.066), grille(1 - k, start + 0.132)], 0.65, 'gun', 8, 5)
      }
    const profile = [
      [-97, 294, 181],
      [-92, 270, 184],
      [-128, 243, 180],
      [-171, 238, 143],
      [-191, 247, 101],
      [-199, 268, 69],
    ]
    const seam = [
      [-100, 294, 177],
      [-92, 269, 176],
      [-123, 257, 176],
      [-172, 242, 156],
      [-197, 250, 110],
      [-207, 263, 81],
    ]
    const skirt = (u, v) => {
      const [x, y, z] = mid(spline(profile, u), spline(seam, u), v)
      return [x, y, s * z]
    }
    patch(40, 8, skirt, 'pearl')
    patch(
      28,
      6,
      (u, v) => {
        const [x, y, z] = skirt(0.08 + u * 0.7, 1)
        return [x - v * 12 * u, y + v * 19, z + v * (0.6 + 19 * u ** 2) * s]
      },
      'pearl'
    )
    bar([-98, 382, s * 177], [-98, 382, s * 182], 6, 'pearl')
    edge((u) => skirt(u, 0), 2.5, 'pearl')
  }
  tube(
    [
      [-199, 268, -69],
      [-199, 267, 0],
      [-199, 268, 69],
    ],
    5,
    'pearl'
  )
}
export function fairing() {
  part(12, 'CW', 'フロントカウル', nose)
  part(12, 'F2', 'ウインドスクリーン', () => {
    const fn = (u, v) => screen(u, 0.027 + 0.973 * v)
    patch(56, 16, fn, 'glass')
    for (const i of [0, 1]) {
      edge((u) => fn(u, i), i ? 2.1 : 1.65, 'flat')
      edge((v) => fn(i, v), 2, 'flat')
    }
  })
  part(12, 'A1', 'カウルインナー・エアアウトレット', insert)
  for (const s of sides) {
    indicators(s)
    part(14, 'S5', 'カウル固定ビス（' + (s > 0 ? '左' : '右') + '）', () => {
      disc(-104, 444, 150 * s, 5, 5 * mm, 'steel')
      for (let j = 0; j < 6; j++) disc(-104, 444, s * (134 + 3 * j), 0.8 * mm, 1.2, 'steel')
      bolt(-104, 444, 171 * s, 7.7)
    })
  }
  lights()
}
