import { BackSide, FrontSide } from 'three'
import {
  part,
  mat,
  mesh,
  plate,
  group,
  box,
  ring,
  bar,
  tube,
  bolt,
  pi,
  disc,
  patch,
  mid,
  label,
  sides,
  spline,
  print,
  hub,
} from './tools.js'
import { badge, sideBadge, numberPlate } from './markings.js'

const pearl = '#fff'
function metal(c, low, high) {
  const g = c.createLinearGradient(0, low, 0, high)
  for (const [f, col] of [
    [0, '#726f73'],
    [0.54, '#939194'],
    [0.63, '#b6b4b6'],
    [1, '#77757b'],
  ])
    g.addColorStop(f, col)
  return g
}
function lip(fn, v, r, m) {
  tube(
    Array.from({ length: 49 }, (_, i) => fn(i / 48, v)),
    r,
    m
  )
}
function instrument() {
  // ⑱ 半円状のメーターパネル。操舵軸の前にメーターフードを置く。
  group([-283, 608, 0], [0, 0, 0.82], () => {
    const outline = (u, v) => [16, -22 + v * (32 + 32 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))), 91 - 182 * u]
    patch(56, 2, (u, v) => mid(outline(u, 1), [-20, outline(u, 1)[1] - 12, outline(u, 1)[2] * 0.94], v), 'satin')
    patch(56, 2, (u, v) => [-20, outline(u, v)[1] - 12 * v, outline(u, v)[2] * 0.94], 'flat')
    box([-3, -6, 0], [37, 31, 182], 'satin', 9)
    const panel = print(1152, 496, (c, w, h) => {
      c.fillStyle = '#100d14'
      c.fillRect(0, 0, w, h)
      c.textAlign = 'center'
      for (let n = 0; n < 2; n++) {
        c.save()
        c.translate(297 + 558 * n, 277)
        c.strokeStyle = '#717579'
        c.lineWidth = 6
        c.beginPath()
        c.arc(0, 0, 188, 0, 2 * pi)
        c.stroke()
        c.font = 'bold 23px sans-serif'
        const count = n ? 55 : 60
        for (let i = 0; i <= count; i++) {
          const a = 2.39 + (i * 4.64) / count
          c.save()
          c.rotate(a)
          c.fillStyle = n && i >= 46 ? '#ff4824' : '#da202a'
          c.fillRect(175, 0, i % 5 ? -11 : -26, i % 5 ? 2 : 6)
          c.restore()
          if (i % 5 === 0) {
            c.fillStyle = '#ef4c46'
            c.fillText(i * (n ? 0.2 : 4) + '', 121 * Math.cos(a), 121 * Math.sin(a) + 8)
          }
        }
        c.fillStyle = '#eee2bc'
        c.fillText(n ? '×1000 r/min' : 'km/h', 0, 80)
        c.fillStyle = '#ee4018'
        c.rotate(2.39)
        c.fillRect(-25, -3, 180, 7)
        c.restore()
      }
      c.fillStyle = '#aaa590'
      c.fillRect(480, 88, 192, 82)
      c.fillStyle = '#12161b'
      c.fillRect(484, 92, 184, 74)
      c.font = 'bold 19px monospace'
      c.fillStyle = '#e5c997'
      c.fillText('BOOST', 576, 84)
      for (let j = 0; j < 9; j++) c.fillRect(489 + j * 20, 155 - j * 6, 13, 6 + j * 6)
      for (let i = 0; i < 6; i++) {
        c.fillStyle = ['#e63916', '#ee851c', '#19834e', '#2263a1', '#bc181f', '#208859'][i]
        c.fillRect(497 + (i % 2) * 81, 220 + Math.floor(i / 2) * 44, 76, 37)
      }
      c.fillStyle = '#ef6424'
      c.fillRect(500, 364, 152, 11)
    })
    patch(56, 6, outline, panel, (u, v, [, y]) => [u, (y + 22) / 64])
    for (const j of [0, 1]) {
      lip(outline, j, 3, 'satin')
      patch(1, 1, (u, v) => mid(outline(j, v), [-20, outline(j, v)[1] - 12 * v, outline(j, v)[2] * 0.94], u), 'satin')
    }
  })
}
const tankSections = [
  // x, 天面, 下縁, 半幅
  [-178, 558, 512, 82],
  [-163, 570, 493, 92],
  [-120, 575, 471, 102],
  [-62, 569, 459, 112],
  [-18, 559, 450, 115],
  [28, 544, 448, 116],
  [65, 526, 448, 115],
  [89, 506, 444, 108],
  [107, 486, 442, 100],
]
function tank() {
  // 下面は開放。フレームを跨ぐ A7、前の計器とタンクとの間がステムの通路。
  function surface(u, v) {
    const [x, high, low, w] = spline(tankSections, u)
    const a = ((2 * v - 1) * pi) / 2
    return [x, low + (high - low) * Math.max(0, Math.cos(a)) ** 0.48, w * Math.sign(a) * Math.abs(Math.sin(a)) ** 0.61]
  }
  const paint = print(
    1536,
    1024,
    (c, w, h) => {
      c.fillStyle = pearl
      c.fillRect(0, 0, w, h)
      c.scale(w / 300, -h / 176)
      c.translate(183, -596)
      c.fillStyle = metal(c, 430, 521)
      c.fill(new Path2D('M-190 423H120V489Q50 492 2 508L-190 521Z'))
    },
    'pearl'
  )
  patch(56, 64, surface, paint, (u, v, [x, y]) => [(x + 183) / 300, (y - 420) / 176])
  for (const s of sides) {
    lip(surface, s > 0 ? 1 : 0, 1.7, 'gun')
    tube(
      [
        [-172, 524, 82 * s],
        [-198, 526, 102 * s],
        [-266, 536, 104 * s],
        [-309, 586, 94 * s],
      ],
      6,
      'satin'
    )
    patch(
      16,
      4,
      (u, v) => [-174 - 136 * u, 523 + 52 * u + v * (29 + u * 22), s * (96 + 7 * Math.sin(u * pi) - 6 * v)],
      'satin'
    )
  }
  patch(32, 3, (u, v) => mid(surface(0, u), [-178, 548, 140 * (u - 0.5)], v), 'pearl')
  patch(32, 3, (u, v) => mid(surface(1, u), [107, 470, 201 * (u - 0.5)], v), 'steel')
  instrument()
  const warning = print(300, 200, (c, w, h) => {
    c.fillStyle = '#f1efd9'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#23252c'
    c.fillRect(8, 8, 284, 22)
    for (let j = 0; j < 11; j++)
      for (let k = 0; k < 39 - (j % 4); k++) if ((k * j + 6) % 9) c.fillRect(12 + k * 7, 43 + j * 13, 5, 8)
  })
  patch(
    20,
    16,
    (u, v) => {
      const [x, y, z] = surface(0.476 + 0.121 * u, 0.473 + 0.054 * v)
      return [x, y + 0.28, z]
    },
    warning,
    (u, v) => [1 - v, 1 - u]
  )
}

const panelTop = [
  [80, 431, 124],
  [131, 417, 121],
  [165, 396, 116],
  [237, 401, 116],
  [310, 412, 113],
  [396, 434, 108],
]
const panelBottom = [
  [144, 281, 118],
  [182, 282, 120],
  [258, 287, 118],
  [307, 344, 114],
  [351, 365, 111],
  [396, 385, 110],
]
function rearBody(s) {
  const fn = (u, v) => {
    const [x, y, z] = mid(spline(panelBottom, u), spline(panelTop, u), v)
    return [x, y, s * (z + 6 * Math.sin(pi * v))]
  }
  const paint = print(
    1536,
    816,
    (c, w, h) => {
      c.scale(w / 340, -h / 174)
      c.translate(-70, -447)
      c.fillStyle = pearl
      c.fillRect(70, 273, 340, 174)
      c.fillStyle = metal(c, 311, 409)
      c.fill(
        new Path2D(
          'M84 428L121 411Q149 386 174 391L271 402L405 440V396L344 373Q317 361 297 337L264 302Q258 297 247 297L166 295Q153 295 148 306Z'
        )
      )
      c.scale(1, -1)
      sideBadge(c, 209, -345, s)
    },
    'pearl'
  )
  // 曲面の法線は左右とも +Z。A6 は表、A5 は裏が車体の外側になる。
  // 同じ輪郭を片面ずつ描き、内側には塗装もマークも付けない。
  paint.side = s > 0 ? FrontSide : BackSide
  const inside = mat('raw').clone()
  inside.side = s > 0 ? BackSide : FrontSide
  const panel = patch(56, 24, fn, paint, (u, v, [x, y]) => [(x - 70) / 340, (y - 273) / 174])
  mesh(panel.geometry.clone(), inside)
  for (const v of [0, 1]) {
    lip(fn, v, 1.9, 'pearl')
    patch(
      48,
      3,
      (u, t) => {
        const [x, y, z] = fn(u, v)
        return [x, y + t * (v ? -3 : 3), z - s * t * 6]
      },
      'raw'
    )
  }
  lip((u) => fn(0, u), 0, 2.2, 'pearl')
  // サイドカバー裏側からフレームへ向くボス。
  for (const [x, y, z] of [
    [256, 391, 95],
    [362, 407, 94],
  ]) {
    bar([x, y, z * s], [x, y, (x < 300 ? 116 : 111) * s], 5, 'raw')
    disc(x, y, s * 99, 7, 6, 'raw')
  }
}
function tail() {
  const rear = [
    [398, 435, 387, 110],
    [451, 453, 408, 104],
    [502, 478, 422, 100],
    [551, 479, 434, 87],
    [566, 480, 459, 78],
  ]
  for (const s of sides) {
    const panel = (u, v) => {
      const [x, high, low, w] = spline(rear, u)
      return [x, low + (high - low) * v, s * (w + 3 * Math.sin(v * pi))]
    }
    const paint = print(
      1024,
      512,
      (c, w, h) => {
        c.scale(w / 180, -h / 100)
        c.translate(-396, -484)
        c.fillStyle = pearl
        c.fillRect(396, 384, 180, 100)
        c.fillStyle = metal(c, 397, 480)
        c.fill(new Path2D('M396 396L475 420L496 481H396Z'))
        c.fillStyle = '#25252c'
        c.fill(new Path2D('M479 421L499 426L518 478H499Z'))
        c.fillStyle = '#fc3a13'
        c.fill(new Path2D('M504 428Q523 430 528 440L542 478H522Z'))
      },
      'pearl'
    )
    patch(48, 12, panel, paint, (u, v, [x, y]) => [(x - 396) / 180, (y - 384) / 100])
    lip(panel, 0, 2, 'pearl')
    lip(panel, 1, 1.6, 'pearl')
    patch(
      48,
      12,
      (u, v) => {
        const [x, y, z] = panel(u, 1)
        return [x, y + 5 * Math.sin((v * pi) / 2), z * (1 - v)]
      },
      'pearl'
    )
  }
  box([564, 471, 0], [6, 23, 154], 'pearl', 3)
  label([567.3, 472, 0], 66, 8, badge('HONDA', '#d32313'), pi / 2)
}
function saddle() {
  const sections = [
    // 下端のパイピングはシートカウルと同じ傾斜を追う
    [108, 469, 508, 121],
    [115, 455, 511, 120],
    [139, 441, 496, 114],
    [165, 404, 470, 116],
    [212, 403, 455, 117],
    [256, 409, 457, 116],
    [303, 416, 470, 113],
    [324, 420, 491, 112],
    [363, 430, 504, 110],
    [406, 444, 513, 106],
    [449, 460, 520, 99],
    [478, 485, 526, 93],
    [491, 499, 512, 85],
  ]
  const surface = (u, v) => {
    const [x, low, high, w] = spline(sections, u)
    const a = pi * (v - 0.5)
    const fork = Math.max(0, 1 - 6 * u) ** 2 * Math.max(0, (w * Math.abs(Math.sin(a)) ** 0.55 - 108) / 13)
    return [
      x - 27 * fork,
      low + (high - low) * Math.max(0, Math.cos(a)) ** 0.5,
      w * Math.sign(a) * Math.abs(Math.sin(a)) ** 0.55,
    ]
  }
  patch(96, 64, surface, 'seat')
  for (const d of [0, 0.006])
    tube(
      Array.from({ length: 49 }, (_, i) => {
        const v = 0.03 + (0.94 * i) / 48
        const [x, y, z] = surface(0.512 + d - 0.02 * Math.sin(pi * v), v)
        return [x, y + 0.32, z]
      }),
      0.86,
      'flat'
    )
  for (const s of sides) {
    bar([270, 440, 80 * s], [270, 408, 80 * s], 7, 'flat')
    bar([380, 465, 80 * s], [380, 428, 80 * s], 7, 'flat')
  }
  for (const s of sides) {
    const rim = (u, h) => {
      const [x, y, z] = surface(u, s > 0 ? 1 - h : h)
      return [x, y, z + 1.2 * s]
    }
    patch(
      96,
      4,
      (u, v) => {
        const [x, y, z] = rim(u, 0)
        return [x, y + 7 * v, z * (1 - Math.min(0.17, u) * v)]
      },
      'seat'
    )
    // ⑦ ⑧ は縁取りの途中で HONDA を挟む二重線。
    for (const h of [0.004, 0.012])
      for (const [a, b] of [
        [0.01, 0.317],
        [0.415, 0.935],
      ]) {
        lip((u) => rim(a + (b - a) * u, h), 0, h === 0.004 ? 0.87 : 1.14, 'decal')
      }
    patch(
      32,
      6,
      (u, v) => rim(0.32 + u * 0.092, 0.002 + 0.014 * v),
      badge('HONDA', '#fffcf4'),
      (u, v) => [s > 0 ? u : 1 - u, v]
    )
  }
  for (const j of [0, 1])
    patch(
      32,
      4,
      (u, v) => {
        const [x, y, z] = surface(j, u)
        return [x, y + v * (sections.at(j ? -1 : 0)[1] - y), z]
      },
      'seat'
    )
}
export function body() {
  part(10, 'A7', 'フューエルタンク・メーター', tank)
  part(11, 'E2', 'フューエルキャップ', () => {
    bar([-113, 575.7, 0], [-113, 580, 0], 21, 'black')
    bar([-113, 580, 0], [-113, 584, 0], 19, 'silver')
    bar([-113, 584, 0], [-113, 586, 0], 13, 'steel')
    box([-113, 586, 0], [11, 2, 3], 'flat')
    ring(-113, 585, 0, 16, 0.9, 'mirror', [pi / 2, 0, 0])
  })
  for (const s of sides) {
    const left = s > 0
    part(10, left ? 'A9' : 'A10', 'タンクステー（' + (left ? '左' : '右') + '）', () => {
      box([-119, 471, 94 * s], [34, 5, 8], 'satin', 2)
      bar([-101, 472, s * 94], [-104, 443, s * 94], 6, 'satin')
      hub(-104, 444, 115 * s, 9, 53, 'pearl', 6)
      bar([-104, 453, s * 95], [-104, 451, s * 132], 3.4, 'pearl')
    })
    part(10, left ? 'F5' : 'F4', 'リヤウインカーレンズ（' + (left ? '左' : '右') + '）', () => {
      box([565, 389, s * 123], [12, 24, 54], 'amber', 4)
      for (let j = 0; j < 5; j++) box([571, 380 + j * 4, s * 123], [2, 1, 49], 'amber')
    })
    part(12, left ? 'A6' : 'A5', 'シートカウル（' + (left ? '左' : '右') + '）', () => rearBody(s))
    part(13, left ? 'E11' : 'E10', 'グラブバー（' + (left ? '左' : '右') + '）', () => {
      tube(
        [
          [273, 399, s * 128],
          [360, 421, s * 125],
          [415, 438, s * 120],
          [478, 471, s * 113],
          [511, 505, s * 98],
          [506, 532, s * 84],
          [508, 536, s * 62],
        ],
        5.8,
        'silver'
      )
      for (const [x, y, z] of [
        [273, 399, 126],
        [415, 433, 117],
      ]) {
        disc(x, y, s * z, 9, 11, 'black')
        bolt(x, y, s * (z + 7), 5)
      }
      bar([284, 402, 128 * s], [370, 424, 124 * s], 7.8, 'flat')
      for (let k = 0; k < 4; k++) bar([287, 399 + k * 2, 135 * s], [368, 419 + k * 2, 131 * s], 0.8, 'satin')
    })
  }
  part(10, 'B8', 'リヤフェンダー', () => {
    patch(
      56,
      20,
      (u, v) => {
        const a = 0.39 + u * 2.0,
          r = 196 + 9 * Math.sin(v * pi)
        return [405 + r * Math.cos(a), 190 + r * Math.sin(a), 127 * (v - 0.5)]
      },
      'satin'
    )
    for (const s of sides) {
      bar([354, 386, s * 59], [354, 416, s * 67], 4, 'satin')
    }
    for (const s of sides) bar([454, 389, 55 * s], [451, 418, 62 * s], 6, 'black')
    box([516, 385, 0], [109, 36, 139], 'black', 8)
    box([589, 322, 0], [19, 145, 135], 'satin', 6, [0, 0, 0.47])
    box([621, 256, 0], [29, 19, 138], 'flat', 5)
    box([612, 291, 0], [11, 21, 56], 'ruby', 3, [0, 0, 0.47])
  })
  part(10, 'C3', 'テールランプ・ウインカーベース', () => {
    box([534, 431, 0], [36, 55, 135], 'satin', 6)
    box([553, 431, 0], [12, 52, 128], 'silver', 5)
    for (const s of sides) {
      bar([525, 388, s * 71], [532, 387, s * 123], 9, 'black')
      box([534, 389, s * 123], [48, 29, 62], 'satin', 7)
      box([556, 389, s * 123], [3, 24, 54], 'silver', 1)
      bar([535, 412, 61 * s], [535, 406, 82 * s], 3, 'satin')
      box([535, 407, 83 * s], [26, 5, 23], 'silver', 2)
      bar([558, 445, s * 52], [559, 445, s * 52], 6, 'steel')
    }
  })
  part(10, 'F7', 'テールレンズ', () => {
    group([579, 428, 0], [0, pi / 2, 0], () => {
      plate(
        [
          [-66, -22],
          [66, -22],
          [64, -15],
          [50, 22],
          [42, 25],
          [-42, 25],
          [-50, 22],
          [-64, -15],
        ],
        0,
        30,
        'ruby',
        2
      )
    })
    for (let j = 0; j < 7; j++) box([596, 407 + j * 7, 0], [5, 3, 130 - 6 * j], 'red', 1.5)
  })
  part(10, 'D20', 'ナンバープレート', () =>
    group([596, 342, 0], [0, 0, 0.47], () => {
      box([0, 0, 0], [5, 96, 116], 'silver', 2)
      label([2.7, 0, 0], 113, 93, numberPlate(), pi / 2)
      for (const s of sides) bar([2, 36, 41 * s], [5, 36, 41 * s], 4, 'silver', 4, 6)
    })
  )
  part(12, 'A4', 'テールカウル', tail)
  part(13, 'B2', '後部グリップ', () => {
    disc(508, 536, 0, 7.6, 112, 'flat')
    for (const s of sides) disc(508, 536, s * 57, 9, 5, 'silver')
  })
  part(14, 'C6', 'ダブルシート', saddle)
}
