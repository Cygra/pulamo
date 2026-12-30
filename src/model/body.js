import {
  part,
  group,
  plate,
  box,
  ring,
  bar,
  tube,
  bolt,
  pi,
  disc,
  patch,
  mid,
  letters,
  label,
  sides,
  spline,
  shell,
  print,
} from './tools.js'

// 箱絵の側面図を車体座標に写し、左右で文字の向きを変える。
function stripe(side) {
  return print(
    1536,
    1024,
    (c, w, h) => {
      c.fillStyle = '#fff'
      c.fillRect(0, 0, w, h)
      c.scale(w / 540, -h / 420)
      c.translate(460, -660)
      const path = (d, color) => {
        c.fillStyle = color
        c.fill(new Path2D(d))
      }
      const silver = c.createLinearGradient(0, 410, 0, 516)
      silver.addColorStop(0, '#717480')
      silver.addColorStop(0.56, '#888c99')
      silver.addColorStop(0.59, '#a7aaba')
      silver.addColorStop(1, '#737783')
      path('M-155 511 L48 498 L48 430 Q-42 433 -69 413 Q-85 403 -88 375 C-115 452 -116 500 -155 511', silver)
      path(
        'M-431 512 C-339 516 -218 516 -166 511 C-128 508 -120 469 -91 353 L-118 351 Q-147 477 -173 490 C-199 501 -329 505 -431 512',
        '#202026'
      )
      path(
        'M-420 509 C-314 505 -213 500 -181 488 C-161 482 -140 409 -126 349 L-169 345 Q-194 459 -220 479 C-232 490 -324 496 -420 509',
        '#ed291b'
      )
      path('M-400 508 Q-193 493 -179 484 L-161 462 Q-168 480 -400 508', '#ff7260')
      c.save()
      c.translate(-299, 536)
      c.rotate(-0.016)
      c.scale(side, -1)
      c.font = '900 34px Georgia, serif'
      c.fillStyle = '#171823'
      c.textAlign = 'center'
      c.fillText('HONDA', 0, 0, 177)
      c.restore()
    },
    'pearl'
  )
}
function lip(fn, v, r, m) {
  tube(
    Array.from({ length: 33 }, (_, i) => fn(i / 32, v)),
    r,
    m
  )
}
function cowling(s, insert = false) {
  const rows = [
    [
      [-397, 610, 108],
      [-366, 618, 122],
      [-291, 611, 139],
      [-221, 572, 144],
      [-132, 552, 134],
      [-44, 540, 121],
      [19, 522, 107],
    ],
    [
      [-413, 567, 108],
      [-378, 570, 131],
      [-304, 572, 153],
      [-228, 565, 160],
      [-139, 543, 151],
      [-39, 532, 132],
      [22, 517, 110],
    ],
    [
      [-426, 511, 99],
      [-382, 516, 137],
      [-300, 518, 166],
      [-220, 519, 171],
      [-130, 516, 161],
      [-41, 512, 138],
      [27, 510, 111],
    ],
    [
      [-426, 510, 99],
      [-374, 502, 132],
      [-286, 494, 157],
      [-208, 489, 166],
      [-127, 478, 153],
      [-41, 478, 132],
      [33, 477, 111],
    ],
    [
      [-416, 506, 95],
      [-359, 496, 122],
      [-276, 481, 143],
      [-204, 464, 154],
      [-124, 451, 146],
      [-37, 445, 131],
      [44, 438, 111],
    ],
    [
      [-349, 493, 111],
      [-292, 481, 120],
      [-258, 465, 131],
      [-200, 438, 145],
      [-125, 430, 141],
      [-57, 426, 132],
      [45, 430, 108],
    ],
  ]
  const top = (u, v) => {
    const [x, y, z] = spline(
      rows.map((row) => spline(row, u)),
      v
    )
    return [x, y, z * s]
  }
  const apron = [
    [
      [-349, 493, 111],
      [-292, 481, 120],
      [-258, 465, 131],
      [-200, 438, 145],
      [-125, 430, 141],
      [-57, 426, 132],
      [45, 430, 108],
    ],
    [
      [-297, 476, 111],
      [-261, 460, 118],
      [-238, 442, 127],
      [-205, 423, 144],
      [-129, 418, 143],
      [-65, 417, 134],
      [-14, 421, 127],
    ],
    [
      [-260, 452, 103],
      [-240, 440, 113],
      [-218, 416, 128],
      [-193, 392, 142],
      [-126, 392, 144],
      [-66, 390, 142],
      [-33, 392, 140],
    ],
    [
      [-239, 425, 96],
      [-217, 403, 106],
      [-203, 381, 127],
      [-177, 353, 143],
      [-117, 355, 148],
      [-72, 355, 147],
      [-34, 357, 142],
    ],
    [
      [-205, 361, 91],
      [-198, 347, 106],
      [-182, 333, 118],
      [-166, 320, 124],
      [-114, 329, 134],
      [-64, 331, 144],
      [-28, 329, 145],
    ],
    [
      [-194, 310, 81],
      [-192, 300, 89],
      [-179, 294, 101],
      [-162, 287, 114],
      [-107, 300, 133],
      [-59, 304, 141],
      [-18, 300, 142],
    ],
    [
      [-211, 280, 68],
      [-206, 278, 78],
      [-188, 272, 92],
      [-147, 261, 98],
      [-102, 269, 111],
      [-49, 281, 131],
      [-28, 283, 133],
    ],
  ]
  const bottom = (u, v) => {
    const [x, y, z] = spline(
      apron.map((row) => spline(row, u)),
      v
    )
    return [x, y, z * s]
  }
  if (!insert) {
    const paint = stripe(s)
    for (const fn of [top, bottom]) {
      const uv = (u, v, [x, y]) => [(x + 460) / 540, (y - 240) / 420]
      patch(60, 36, fn, paint, uv)
      patch(
        60,
        36,
        (u, v) => {
          const [x, y, z] = fn(u, v)
          return [x + 0.6, y - 0.4, z - s * 2]
        },
        'satin'
      )
      for (const edge of [0, 1])
        patch(
          36,
          2,
          (u, v) => {
            const [x, y, z] = fn(edge, u)
            return [x + v, y - v, z - s * 3 * v]
          },
          'pearl'
        )
    }
    lip(top, 0, 2.5, 'pearl')
    lip(bottom, 1, 2, 'pearl')
    patch(
      48,
      6,
      (u, v) => {
        const [x, y, z] = top(u, 0)
        return [x + 6 * v, y - 5 * v, z * (1 - v * 0.2)]
      },
      'pearl'
    )
    patch(
      48,
      6,
      (u, v) => {
        const [x, y, z] = bottom(u, 1)
        return [x + 7 * v, y + v * 6, z * (1 - v * 0.78)]
      },
      'pearl'
    )
    return
  }
  // エアアウトレットからラジエーター側へ回り込むインナー
  patch(
    24,
    10,
    (u, v) => {
      const [x, y, z] = bottom(0.77 + v * 0.15, 0.71 + 0.09 * v)
      const outer = [x, y - 2, z - s * 4]
      const inner = [-221 - 6 * v, 303 + 14 * v, s * 78]
      return mid(outer, inner, u)
    },
    'pearl'
  )
  tube(
    [
      [-208, 295, s * 78],
      [-163, 290, s * 91],
      [-103, 308, s * 117],
      [-53, 313, s * 141],
    ],
    3,
    'pearl'
  )
  // エアアウトレット
  const grille = (u, v) => {
    const [x, y, z] = bottom(0.79 + u * 0.202, 0.23 + 0.56 * v)
    return [x, y, z + 2.1 * s]
  }
  patch(12, 24, grille, 'flat')
  for (let i = 1; i < 21; i++)
    tube([grille(0, i / 21), grille(0.5, (i - 0.7) / 21), grille(1, (i - 0.5) / 21)], 0.95, 'gun', 5, 5)
  for (const u of [0, 1]) lip((v) => grille(u, v), 0, 2.6, 'pearl')
  for (const v of [0, 0.5, 1]) lip(grille, v, 2, 'pearl')
}
function nose() {
  for (const s of sides) cowling(s)
  // ヘッドライトを囲む鼻先からスクリーン下端まで
  const lower = (u, v) => {
    const a = u * 2 - 1
    return [-458 + 27 * v + 32 * a * a, 505 + 115 * v - 8 * a * a * v + 6 * a * a, (99 + 10 * v) * a]
  }
  const upper = (u, v) => {
    const a = u * 2 - 1
    return [
      -431 + 159 * v + 32 * a * a + 22 * a * a * v,
      620 + 97 * v - 2 * a * a - 14 * v * a * a + 9 * Math.sin(v * pi),
      (109 + 36 * v) * a,
    ]
  }
  patch(42, 20, lower, 'pearl')
  patch(42, 24, upper, 'pearl')
  for (const s of sides) {
    patch(20, 12, (u, v) => mid(upper((s + 1) / 2, u), [-397 + 125 * u, 610 - u * 2, s * (108 + u * 31)], v), 'pearl')
    tube(
      [
        [-397, 612, s * 107],
        [-356, 619, s * 124],
        [-305, 625, s * 139],
        [-278, 617, s * 141],
      ],
      2,
      'satin'
    )
    tube(
      [
        [-278, 612, s * 140],
        [-276, 570, s * 123],
        [-167, 527, s * 82],
      ],
      5,
      'black'
    )
  }
  lip(lower, 0, 3, 'pearl')
  patch(32, 3, (u, v) => mid(lower(u, 0), [-323, 482, 235 * (u - 0.5)], v), 'pearl')
  patch(
    32,
    10,
    (u, v) => {
      const [x, y, z] = upper(0.23 + u * 0.54, 0.2 + v * 0.24)
      return [x - 1, y + 1, z]
    },
    letters('TURBO', '#c91e19', 'bold 100px Arial')
  )
}
function grilleCover() {
  box([-446, 523, 0], [16, 41, 163], 'pearl', 6)
  for (let j = 0; j < 4; j++) box([-453 - j, 512 + j * 8, 0], [18, 5, 154 - j * 2], 'satin', 2, [0, 0, -0.08])
  box([-441, 527, 0], [22, 31, 148], 'flat', 7)
}
function screen() {
  const fn = (u, v) => {
    const a = 2 * u - 1
    return [
      -272 + 73 * v + (54 + 25 * v) * a ** 2,
      717 + 71 * v - 16 * a * a - 6 * a * a * v + 4 * Math.sin(pi * v),
      (145 + 6 * v) * a,
    ]
  }
  patch(54, 14, fn, 'smoke')
  for (const i of [0, 1]) {
    lip(fn, i, 2.9, 'flat')
    lip((v) => fn(i, v), 0, 2.7, 'flat')
  }
  for (const s of sides)
    for (let j = 1; j <= 2; j++) {
      const [x, y, z] = fn(0.5 + s * j * 0.195, 0.05)
      bar([x + 2, y - 2, z], [x - 2, y + 2, z], 3, 'steel')
    }
}
function lights() {
  part(12, 'E12', 'ヘッドライトリフレクター', [-116, 21, 0], () => {
    group([-444, 581, 0], [0, 0, -0.23], () => {
      box([0, 0, 0], [29, 89, 190], 'black', 16)
      box([-9, 0, 0], [20, 80, 181], 'silver', 10)
      for (const s of sides) {
        bar([-17, 0, 44 * s], [-20, 0, 44 * s], 36, 'steel', 30)
        bar([-20, 0, 44 * s], [-22, 0, 44 * s], 13, 'mirror')
      }
    })
  })
  part(12, 'F6', 'ヘッドライトレンズ', [-222, 30, 0], () => {
    const g = (u, v) => [-482 + 17 * v + 7 * (2 * u - 1) ** 2, 543 + 75 * v, 175 * (u - 0.5)]
    patch(32, 9, g, 'glass')
    for (let i = 1; i < 55; i++) bar(g(i / 55, 0), g(i / 55, 1), i % 3 === 0 ? 0.95 : 0.52, 'silver', undefined, 6)
    for (const v of [0, 0.2, 0.53, 0.82, 1]) lip(g, v, v === 0 || v === 1 ? 1.8 : 0.6, 'steel')
    bar(g(0.5, 0), g(0.5, 1), 2, 'gun')
  })
  for (const s of sides) {
    const left = s > 0
    part(12, left ? 'F3' : 'F1', 'フロントウインカー（' + (left ? '左' : '右') + '）', [-180, 84, s * 147], () => {
      group([-318, 629, 143 * s], [0, -s * 0.58, 0], () => {
        const tri = [
          [-39, -5],
          [15, 32],
          [40, -15],
        ]
        plate(tri, 0, 21, 'black', 5)
        plate(tri, 11 * s, 5, 'amber', 3)
        for (let j = 0; j < 14; j++) {
          const x = -37 + 5.5 * j
          bar(
            [x, -5 - (x + 38) * 0.13, 17 * s],
            [x, Math.min(-5 + (x + 39) * 0.68, 31 - (x - 15) * 1.88), 17 * s],
            0.8,
            'amber',
            0.8,
            5
          )
        }
      })
    })
    part(12, left ? 'B4' : 'B3', 'バックミラー（' + (left ? '左' : '右') + '）', [0, 108, s * 141], () => {
      tube(
        [
          [-299, 652, s * 130],
          [-273, 683, s * 156],
          [-257, 717, s * 199],
        ],
        12,
        'black'
      )
      for (let i = 0; i < 5; i++)
        bar([-293 + i * 5, 657 + i * 7, s * (137 + i * 6)], [-291 + i * 5, 661 + i * 7, s * (140 + i * 6)], 14, 'satin')
      group([-248, 730, s * 213], [s * -0.13, -s * 0.15, -0.06], () => {
        box([0, 0, 0], [41, 63, 80], 'black', 11)
        box([21, 1, 0], [4, 54, 70], 'steel', 2)
        box([23, 1, 0], [2, 50, 66], 'mirror', 1)
      })
    })
  }
}
export function fairing() {
  part(12, 'CW', 'フロントカウル', [-8, 0, 0], nose)
  part(12, 'A2', 'ヘッドライト下部カバー', [-139, -77, 0], grilleCover)
  part(12, 'F2', 'ウインドスクリーン', [0, 157, 0], screen)
  part(12, 'A1', 'カウルインナー・エアアウトレット', [22, -145, 0], () => {
    for (const s of sides) cowling(s, true)
    patch(24, 16, (u, v) => [-235 + v * 37, 292 + v * 163, (u - 0.5) * (151 + 40 * v)], 'pearl')
    box([-225, 381, 0], [24, 131, 149], 'flat', 7, [0, 0, -0.22])
    for (let j = 0; j < 16; j++) box([-253 + 1.7 * j, 322 + j * 8, 0], [7, 4, 143], 'gun', 1)
    for (const s of sides)
      tube(
        [
          [-234, 284, s * 74],
          [-228, 353, s * 86],
          [-254, 451, s * 101],
        ],
        6,
        'pearl'
      )
  })
  for (const s of sides)
    part(14, 'S5', 'カウル固定ビス（' + (s > 0 ? '左' : '右') + '）', [-30, 60, 175 * s], () => {
      disc(-50, 287, 121 * s, 2.5, 37, 'steel')
      bolt(-50, 287, s * 140, 3.5)
    })
  lights()
}

function instrument() {
  group([-270, 628, 0], [0, 0, 0.68], () => {
    box([0, 0, 0], [62, 117, 239], 'satin', 24)
    box([28, 1, 0], [13, 101, 219], 'gun', 6)
    const panel = print(768, 320, (c, w, h) => {
      c.fillStyle = '#11141b'
      c.fillRect(0, 0, w, h)
      c.textAlign = 'center'
      c.fillStyle = 'white'
      c.font = 'bold 15px Arial'
      for (let n = 0; n < 2; n++) {
        c.save()
        c.translate(223 + 310 * n, 167)
        c.strokeStyle = '#aaa'
        c.lineWidth = 6
        c.beginPath()
        c.arc(0, 0, 133, 0, 2 * pi)
        c.stroke()
        for (let i = 0; i <= 50; i++) {
          const a = i * 0.096 + 2.32
          c.save()
          c.rotate(a)
          c.fillStyle = i > 43 ? 'red' : 'white'
          c.fillRect(123, 0, i % 5 === 0 ? -19 : -7, 3)
          c.restore()
          if (i % 5 === 0) c.fillText(i * (n ? 0.2 : 5) + '', 89 * Math.cos(a), 89 * Math.sin(a))
        }
        c.fillText(n ? 'x1000 rpm' : 'km/h', 0, 56)
        c.rotate(n ? 2.96 : 2.32)
        c.fillStyle = '#fb3117'
        c.fillRect(-13, -3, 122, 6)
        c.restore()
      }
      for (let i = 0; i < 4; i++) {
        c.fillStyle = ['#e14014', '#29c886', '#ffa10d', '#129ddd'][i]
        c.fillRect(366, 64 + 36 * i, 28, 17)
      }
    })
    label([35, 0, 0], 207, 88, panel, pi / 2)
  })
}
function tank() {
  shell(
    [
      [-210, 539, 18, 51],
      [-184, 548, 44, 68],
      [-134, 550, 54, 94],
      [-70, 533, 61, 107],
      [-15, 511, 63, 112],
      [36, 489, 55, 110],
      [85, 453, 24, 90],
    ],
    'pearl',
    0.54
  )
  shell(
    [
      [5, 485, 58, 103],
      [39, 473, 53, 106],
      [86, 451, 31, 95],
      [117, 445, 12, 75],
    ],
    'steel'
  )
  instrument()
  const warning = print(240, 160, (c, w, h) => {
    c.fillStyle = '#edeadf'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#222'
    c.fillRect(10, 10, 220, 22)
    for (let i = 0; i < 10; i++) c.fillRect(15, 41 + i * 11, 195 - (i % 3) * 11, 5)
  })
  label([-50, 594, 0], 41, 28, warning, 0, 0, -pi / 2)
}
function rearBody(s) {
  const top = [
    [92, 399, 95],
    [159, 418, 111],
    [247, 432, 115],
    [353, 458, 108],
    [472, 502, 98],
    [528, 508, 77],
  ]
  const low = [
    [160, 297, 115],
    [217, 298, 116],
    [285, 306, 120],
    [342, 366, 115],
    [452, 415, 105],
    [526, 455, 76],
  ]
  const fn = (u, v) => {
    const [x, y, z] = mid(spline(low, u), spline(top, u), v)
    return [x, y, (z + 6 * Math.sin(v * pi)) * s]
  }
  const paint = print(
    1536,
    768,
    (c, w, h) => {
      c.scale(w / 480, -h / 240)
      c.translate(-70, -530)
      c.fillStyle = '#fff'
      c.fillRect(70, 290, 480, 240)
      const gradient = c.createLinearGradient(0, 323, 0, 434)
      gradient.addColorStop(0, '#72747f')
      gradient.addColorStop(0.54, '#a6a9b6')
      gradient.addColorStop(0.61, '#bcbeca')
      gradient.addColorStop(1, '#777b88')
      c.fillStyle = gradient
      c.fill(new Path2D('M104 400 L479 505 L469 437 Q348 397 321 367 L274 317 L172 313 Z'))
      c.fillStyle = '#1d1e25'
      c.fill(new Path2D('M485 506 L501 507 L492 446 L475 440 Z'))
      c.fillStyle = '#e82515'
      c.fill(new Path2D('M505 506 L521 507 L511 453 L496 448 Z'))
      c.translate(212, 363)
      c.rotate(0.095)
      c.scale(s, -1)
      c.font = 'italic 900 23px Arial'
      c.lineWidth = 2
      c.strokeStyle = '#222'
      c.fillStyle = '#f53522'
      c.textAlign = 'center'
      c.strokeText('CX500', 0, 0, 96)
      c.fillText('CX500', 0, 0, 96)
      c.fillStyle = 'white'
      c.font = 'bold 11px Arial'
      c.fillText('T U R B O', 0, 14)
    },
    'pearl'
  )
  patch(52, 12, fn, paint, (u, v, [x, y]) => [(x - 70) / 480, (y - 290) / 240])
  for (const v of [0, 1]) {
    lip(fn, v, 2.5, 'pearl')
    patch(
      45,
      6,
      (u, t) => {
        const [x, y, z] = fn(u, v)
        return [x, y + t * 6, z * (1 - t * 0.34)]
      },
      'pearl'
    )
  }
  patch(
    6,
    10,
    (t, v) => {
      const [x, y, z] = fn(0, v)
      return [x - t * 9, y, z * (1 - t * 0.4)]
    },
    'pearl'
  )
}
function saddle() {
  const get = shell(
    [
      [34, 483, 36, 84],
      [57, 480, 51, 106],
      [95, 467, 54, 114],
      [149, 452, 36, 119],
      [222, 459, 32, 119],
      [285, 477, 39, 117],
      [338, 496, 44, 114],
      [407, 509, 39, 107],
      [456, 522, 28, 97],
      [482, 522, 14, 82],
    ],
    'seat',
    0.57
  )
  for (const s of sides) {
    for (const h of [0.338, 0.354]) lip((u) => get(u, s > 0 ? h : 1 - h), 0, h === 0.338 ? 1.45 : 1, 'al')
    label([189, 435, s * 118], 39, 6, letters('HONDA', '#f5f5ef', 'bold 100px Georgia'), s > 0 ? 0 : pi, 0.12 * s)
  }
}
export function body() {
  part(10, 'A7', 'フューエルタンク・メーター', [-57, 171, 0], tank)
  part(11, 'E2', 'フューエルキャップ', [0, 121, 0], () => {
    bar([-115, 600, 0], [-114, 607, 0], 24, 'black')
    bar([-114, 607, 0], [-114, 611, 0], 21, 'silver')
    bar([-114, 611, 0], [-114, 613, 0], 15, 'steel')
    box([-114, 614, 0], [12, 2, 3], 'flat')
  })
  for (const s of sides) {
    const left = s > 0
    part(10, left ? 'A9' : 'A10', 'タンクステー（' + (left ? '左' : '右') + '）', [0, 79, s * 155], () => {
      plate(
        [
          [-171, 529],
          [-114, 505],
          [-114, 486],
          [-159, 506],
          [-166, 486],
          [-183, 487],
        ],
        79 * s,
        9,
        'satin',
        3,
        [[-174, 493, 5]]
      )
    })
    part(10, left ? 'F5' : 'F4', 'リヤウインカー（' + (left ? '左' : '右') + '）', [144, 0, s * 126], () => {
      bar([515, 405, 45 * s], [527, 409, 130 * s], 11, 'black')
      box([528, 414, 132 * s], [62, 34, 67], 'satin', 9)
      box([559, 414, s * 132], [14, 30, 60], 'amber', 5)
      for (let j = 0; j < 5; j++) box([566, 404 + j * 5, s * 132], [2, 1, 52], 'amber')
    })
    part(12, left ? 'A6' : 'A5', 'シートカウル（' + (left ? '左' : '右') + '）', [0, 28, 132 * s], () => rearBody(s))
    part(13, left ? 'E11' : 'E10', 'グラブバー（' + (left ? '左' : '右') + '）', [72, 73, 126 * s], () => {
      tube(
        [
          [302, 421, s * 119],
          [397, 454, s * 120],
          [448, 480, s * 113],
          [493, 528, s * 90],
          [489, 554, s * 73],
          [478, 557, 0],
        ],
        6,
        'silver'
      )
      for (const [x, y] of [
        [302, 421],
        [430, 454],
      ]) {
        disc(x, y, s * 108, 10, 35, 'black')
        bolt(x, y, s * 126, 6)
      }
      tube(
        [
          [304, 422, 120 * s],
          [359, 440, s * 121],
          [395, 454, 120 * s],
        ],
        8,
        'flat'
      )
    })
  }
  part(10, 'B8', 'リヤフェンダー', [0, 94, 0], () => {
    patch(
      52,
      16,
      (u, v) => {
        const a = 0.32 + u * 2.44
        return [405 + 219 * Math.cos(a), 190 + 219 * Math.sin(a) + 16 * Math.sin(v * pi), 150 * (v - 0.5)]
      },
      'satin'
    )
    box([513, 408, 0], [136, 48, 161], 'black', 10)
    box([582, 337, 0], [24, 170, 149], 'satin', 8, [0, 0, 0.47])
    box([614, 261, 0], [32, 20, 157], 'flat', 6)
    box([606, 292, 0], [12, 22, 59], 'ruby', 3, [0, 0, 0.47])
  })
  part(10, 'C3', 'テールランプベース', [82, 103, 0], () => {
    box([530, 454, 0], [56, 63, 147], 'satin', 7)
    box([555, 451, 0], [17, 58, 137], 'silver', 6)
  })
  part(10, 'F7', 'テールレンズ', [200, 109, 0], () => {
    box([571, 455, 0], [43, 56, 142], 'ruby', 12, [0, 0, 0.23])
    for (let j = 0; j < 6; j++) box([594 - j * 2, 433 + j * 8, 0], [4, 3, 126], 'red', 1.5)
  })
  part(10, 'D20', 'ナンバープレート', [157, -49, 0], () =>
    group([597, 349, 0], [0, 0, 0.42], () => {
      box([0, 0, 0], [5, 83, 119], 'silver', 2)
      box([3, 0, 0], [2, 77, 114], 'black')
      label([5, 10, 0], 104, 29, letters('CX500', 'white', 'italic bold 100px Arial'), pi / 2)
      label([5, -19, 0], 90, 18, letters('TURBO', 'white'), pi / 2)
    })
  )
  part(12, 'A4', 'テールカウル', [132, 61, 0], () => {
    shell(
      [
        [411, 451, 12, 85],
        [473, 472, 28, 99],
        [523, 483, 29, 82],
        [548, 486, 24, 74],
      ],
      'pearl'
    )
    label([548.5, 494, 0], 78, 11, letters('HONDA', '#181919', 'bold 100px Georgia'), pi / 2)
  })
  part(13, 'B2', '後部グリップ', [119, 161, 0], () => {
    disc(478, 557, 0, 8, 125, 'flat')
    for (const s of sides) disc(478, 557, 61 * s, 10, 6, 'silver')
  })
  part(14, 'C6', 'ダブルシート', [61, 185, 0], saddle)
}
