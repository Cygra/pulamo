import {
  piece as P,
  letters,
  print,
  transfer,
  hull,
  patch,
  spline,
  pi,
  tau,
  bar,
  box,
  disc,
  group,
  ring,
  rod,
  bolt,
  tube,
  emblem,
  plate,
  label,
  turn,
  lr,
  sides,
  gauge,
  pos,
} from '../bike/bench.js'
const metal = 'metalblack'
function wing() {
  return print(480, 370, (c) => {
    c.fillStyle = '#d9dce1'
    c.font = '900 99px Georgia'
    c.textAlign = 'center'
    c.fillText('HONDA', 240, 356, 469)
    for (let i = 0; i < 6; i++) {
      c.beginPath()
      c.moveTo(87 + i * 29, 156 + i * 17)
      c.lineTo(389 - i * 11, 6 + i * 40)
      c.quadraticCurveTo(381 - i * 10, 50 + i * 37, 355 - i * 11, 65 + i * 36)
      c.lineTo(113 + i * 24, 182 + i * 15)
      c.fill()
    }
  })
}
function cbr() {
  return print(720, 490, (c) => {
    c.textAlign = 'center'
    c.save()
    c.translate(335, 131)
    c.transform(1, 0, -0.48, 1, 0, 0)
    c.font = 'italic 900 170px Arial'
    c.fillStyle = '#dedee1'
    c.scale(1.31, 1)
    c.fillText('CBR', 0, 0, 482)
    c.restore()
    c.fillStyle = '#ba2030'
    c.fillRect(100, 135, 477, 15)
    c.font = 'italic bold 76px Arial'
    c.fillStyle = '#c3c5cd'
    c.fillText('1100', 181, 218)
    c.font = 'italic bold 306px Arial'
    c.fillStyle = '#16181e'
    c.fillText('XX', 355, 415, 294)
  })
}
function upperBody() {
  P(
    12,
    'A1',
    'フューエルタンク',
    () => {
      const at = hull(
        [
          [-33, 75, 76, 5],
          [-30, 72.65, 79.2, 10],
          [-24, 70.41, 81.28, 14.46],
          [-15, 67.65, 83.17, 16.58],
          [-4, 63.51, 84.29, 16.79],
          [4.32, 60.84, 83.2, 15.79],
          [11, 57.69, 78.43, 13.5],
          [16.65, 54.9, 70.54, 11.4],
        ],
        metal,
        0.72
      )
      for (const s of sides) {
        transfer(at, s, 0.36, 0.596, -0.02, 0.85, wing())
        // フレームの内側へ折り返すタンクの下縁。
        plate(
          [
            [-21, 70],
            [-12, 69],
            [4, 64],
            [16.46, 59],
            [16.46, 53.38],
            [8, 55.68],
            [-12, 63.85],
            [-21, 67.52],
          ],
          11.95 * s,
          1.18,
          'graphite',
          0.16
        )
      }
      transfer(at, 1, 0.327, 0.394, 1.415, 1.715, letters('CAUTION', '#23232a'))
    },
    [6, 7, 18]
  )
  P(12, 'C22', 'フューエルキャップ', () => {
    bar([-5.19, 84.51, 0], [-5.19, 85.11, 0], 3.84, 'silver')
    ring(-5.19, 85.12, 0, 2.83, 0.15, 'gun', [pi / 2, 0, 0])
    box([-5.21, 85.25, 0], [1.18, 0.29, 3.47], 'steel', 0.1)
    for (let i = 0; i < 6; i++)
      bar(
        [-5.19 + 3.27 * Math.sin((i * pi) / 3), 85.12, 3.27 * Math.cos((i * pi) / 3)],
        [-5.19 + 3.27 * Math.sin((i * pi) / 3), 85.25, 3.27 * Math.cos((i * pi) / 3)],
        0.26,
        'gun',
        0.26,
        6
      )
  })
  P(12, 'B4', 'ダブルシート', () => {
    const at = hull(
      [
        [17.03, 58.87, 69.49, 10.55],
        [19.08, 56.8, 68.74, 13.21],
        [28, 56.48, 68.06, 15.84],
        [38, 58.31, 69.15, 16.41],
        [45, 61.53, 71.11, 15.52],
        [49, 64.7, 74.08, 14.85],
        [57, 66.59, 75.21, 13.62],
        [69.47, 69.78, 77.14, 11.63],
        [72, 70.23, 77.41, 9.55],
      ],
      'lightgrey',
      0.61
    )
    // シートレールの間に納まるシート底板と側面の縁取り。
    hull(
      [
        [17.1, 53.25, 61.8, 9.35],
        [22, 53.41, 60.58, 10.33],
        [33, 56.28, 61.85, 10.6],
        [48, 60.31, 68.35, 10.85],
        [58, 62.47, 71.26, 10.54],
        [68, 64.69, 73.56, 10.3],
        [71.99, 67.3, 74.29, 8.93],
      ],
      'satin',
      0.44
    )
    for (const s of sides)
      tube(
        Array.from({ length: 60 }, (_, i) => at(i / 59, s > 0 ? 0.39 : pi - 0.39)),
        0.095,
        'satin'
      )
    patch(
      6,
      36,
      (u, v) => {
        const p = at(0.572 + 0.04 * u, -0.47 + v * 4.08)
        p[1] += 0.128
        p[2] *= 1.01
        return p
      },
      'graphite'
    )
  })
  P(
    12,
    'A6',
    'シートカウル',
    () => {
      for (const s of sides) {
        const profile = [
          [21.3, 44.87, 56.6, 17.73],
          [24, 45.08, 57.84, 17.2],
          [35, 47.6, 59.08, 17.51],
          [48, 52, 65.66, 16.54],
          [58, 55.56, 68.88, 16.24],
          [72, 61.74, 72.48, 15.46],
          [82, 67.18, 76.22, 12.13],
          [89, 71.37, 80.29, 8.81],
        ]
        const at = (u, v) => {
          const [x, low, high, w] = spline(profile, u)
          return [x, low + (high - low) * v, (w - 0.82 + 1.26 * Math.sin(v * pi)) * s]
        }
        patch(50, 12, at, metal)
        for (const v of [0, 1])
          patch(
            52,
            4,
            (u, t) => {
              const p = at(u, v)
              p[2] -= s * t * (v ? 0.9 : 1.23)
              p[1] += (v ? -0.48 : 0.48) * t
              return p
            },
            metal
          )
        patch(
          18,
          6,
          (u, v) => {
            const p = at(0.492 + 0.24 * (s > 0 ? u : 1 - u), 0.58 + v * 0.22)
            p[2] += 0.085 * s
            return p
          },
          letters('Super Blackbird', '#ebecf3')
        )
        const inset = Array.from({ length: 36 }, (_, i) =>
          at(0.49 + 0.128 * Math.cos((tau * i) / 35), 0.26 + 0.114 * Math.sin((tau * i) / 35))
        )
        tube(inset, 0.16, 'graphite')
        for (const i of [0.13, 0.69]) {
          const p = at(i, 0.46)
          bolt(...p, 0.54, 'al')
        }
      }
      hull(
        [
          [72.32, 68.14, 77.27, 10.66],
          [82, 69.34, 78.42, 10.66],
          [88.98, 73, 80.23, 8.64],
          [90.47, 78.18, 80.51, 6.47],
        ],
        metal,
        0.53
      )
      label([89.97, 77.02, 0], 9.51, 1.95, letters('HONDA', '#ecebf4'), pi / 2, 0, -0.33)
    },
    [11, 12]
  )
  P(12, 'A2', 'グラブバー', () => {
    tube(
      [
        [67.48, 72.56, -13.21],
        [70.12, 76.78, -14.56],
        [75, 81.66, -13.18],
        [76.37, 82.7, 0],
        [75, 81.66, 13.18],
        [70.12, 76.78, 14.56],
        [67.48, 72.56, 13.21],
      ],
      0.98,
      metal,
      40
    )
  })
}
// 前面の断面は中央から左右へ広げ、二段の灯室を避けて側面へ折り返す。
const front = [
  [-77.81, 59.46, 8.12],
  [-78.26, 63.56, 10.37],
  [-77.24, 68.2, 12.54],
  [-73.67, 73.5, 14.8],
  [-69.66, 78.61, 16.31],
  [-65.33, 82.91, 16.05],
  [-61.38, 85.16, 15.48],
]
const nose = (s, u, t) => {
  const [x, y, w] = spline(front, t)
  return [x + u ** 2 * (5.6 + 1.2 * t), y - 2.8 * u * u, s * w * u]
}
const windowEdge = (t) => 0.59 - 0.11 * Math.cos((t - 0.08) * pi * 2)
const contour = [
  [
    [-70.63, 57.44, 9.48],
    [-58.14, 47.93, 16.18],
    [-39.68, 54, 19.67],
    [-14.78, 61.71, 19.17],
  ],
  [
    [-67.67, 62.42, 15.88],
    [-53, 59.67, 19.59],
    [-37.41, 58.64, 20.12],
    [-12, 62.8, 19.48],
  ],
  [
    [-64.57, 69.11, 17.22],
    [-52.76, 66.55, 20.19],
    [-34.36, 64.47, 19.54],
    [-9.71, 64.57, 18.99],
  ],
  [
    [-59, 76.33, 17.1],
    [-51.42, 70.64, 18.83],
    [-33.29, 69, 18.85],
    [-12.45, 66.45, 18.62],
  ],
  [
    [-54.6, 82.31, 15.48],
    [-49.81, 74.91, 18.21],
    [-30.49, 71.68, 17.94],
    [-14.36, 67.61, 17.48],
  ],
]
const side = (s, u, v) => {
  const p = spline(
    contour.map((row) => spline(row, u)),
    v
  )
  p[2] *= s
  return pos(nose(s, 1, v), p, Math.min(1, u * 3.1))
}
function frontCowl() {
  P(
    14,
    'AC',
    'アッパーカウル（一体成形）',
    () => {
      for (const s of sides) {
        patch(20, 28, (u, v) => nose(s, windowEdge(v * 0.65) + (1 - windowEdge(v * 0.65)) * u, v * 0.65), metal)
        patch(18, 14, (u, v) => nose(s, u, 0.65 + v * 0.35), metal)
        patch(64, 28, (u, v) => side(s, u, v), metal)
        for (const v of [0, 1])
          tube(
            Array.from({ length: 61 }, (_, i) => side(s, i / 60, v)),
            0.195,
            'graphite'
          )
        const blade = (i) => side(s, 0.32 + i * 0.57, 0.185 + i * 0.013)
        tube(
          Array.from({ length: 40 }, (_, i) => blade(i / 39)),
          0.28,
          'al'
        )
        patch(
          20,
          7,
          (u, v) => {
            const p = side(s, 0.33 + 0.245 * u, 0.43 + 0.216 * (1 - u) * (v - 0.37))
            p[2] += 0.115 * s
            return p
          },
          'flat'
        )
        const at = side(s, 0.908, 0.26)
        bolt(...at, 0.69)
      }
      patch(
        16,
        6,
        (u, v) => {
          const p = nose(1, (u - 0.5) * 0.66, 0.7 + v * 0.088)
          p[0] -= 0.085
          return p
        },
        letters('HONDA')
      )
    },
    [10]
  )
  P(14, 'D8', '上下 2 灯のリフレクター', () => {
    for (const [x, y, r] of [
      [-72.87, 64.31, 4.63],
      [-71.04, 72.66, 4.02],
    ]) {
      bar([x, y, 0], [x + 5.73, y, 0], r, 'mirror', 2.05)
      bar([x - 0.61, y, 0], [x, y, 0], 1.32, 'glass')
    }
  })
  P(
    14,
    'E4',
    'ヘッドライトレンズ',
    () => {
      for (const s of sides) {
        const lens = (u, v) => nose(s, (windowEdge(v * 0.645) - 0.012) * u, v * 0.645)
        patch(16, 34, lens, 'prism')
        for (let j = 1; j < 10; j++)
          tube(
            Array.from({ length: 18 }, (_, i) => lens(j / 10, 0.018 + i * 0.056)),
            0.055,
            'prism'
          )
      }
    },
    [],
    { lamp: 'head', source: [-78.61, 67.62, 0] }
  )
  P(14, 'E6', 'ウインドスクリーン', () => {
    const pane = (u, v) => {
      const z = 2 * u - 1
      return [
        -61.13 + 6.93 * z * z + v * (14.61 - 10.87 * z * z),
        85.51 - 2.98 * z * z + v * (12.43 - 18.3 * z * z),
        z * (15.66 - 0.22 * v),
      ]
    }
    patch(46, 28, pane, 'smoke')
    tube(
      Array.from({ length: 48 }, (_, i) => pane(i / 47, 1)),
      0.18,
      'satin'
    )
    for (const i of [0, 1])
      tube(
        Array.from({ length: 24 }, (_, j) => pane(i, j / 23)),
        0.16,
        'graphite'
      )
  })
  for (const s of sides) {
    P(14, 'NET', 'インテークメッシュ・' + lr(s), () => {
      const at = (u, v) => {
        const p = nose(s, 0.58 + 0.31 * u, 0.039 + 0.14 * Math.sin(pi * u) * v)
        p[0] -= 0.21
        return p
      }
      patch(18, 6, at, 'flat')
      for (let i = 1; i < 12; i++) bar(at(i / 12, 0), at(i / 12, 1), 0.044, 'gun')
    })
    const z = s * 29.74
    P(14, s > 0 ? 'A3' : 'A4', 'ミラーハウジング・' + lr(s), () => {
      rod([-54.5, 78.58, s * 17.05], [-52.98, 81.42, s * 25.11], 2.37, 2.67, metal, 0.59)
      hull(
        [
          [-57.18, 80.76, 84.63, 4.94, z],
          [-55, 79.18, 86.19, 6.41, z],
          [-51.49, 79.48, 86.66, 6.76, z],
          [-49.39, 79.76, 86.12, 6.26, z],
        ],
        metal,
        0.82
      )
    })
    P(14, s > 0 ? 'D6' : 'D5', 'ミラー鏡面・' + lr(s), () =>
      box([-49.06, 82.87, z], [0.48, 5.39, 11.51], 'mirror', 0.235)
    )
    P(
      14,
      s > 0 ? 'E2' : 'E3',
      'ミラー内ウインカー・' + lr(s),
      () => {
        hull(
          [
            [-58.23, 81.38, 84.18, 3.31, z],
            [-57.88, 80.94, 84.53, 4.51, z],
            [-57.26, 80.74, 84.54, 5, z],
          ],
          'signal'
        )
      },
      [],
      turn(s)
    )
  }
  P(
    14,
    'B15',
    'メーターパネル',
    () => {
      group([-55, 77.92, 0], [0, 0, -0.46], () => {
        box([0, 0, 0], [10.35, 3.11, 28.32], 'satin', 1.44)
        gauge(4.78, 1, 3.91, 0, true, 320)
        gauge(3.63, 1, 3.91, -8.88, false, 13)
        for (const s of sides) {
          const x = 1 + s * 2.27
          group([x, 3.91, 8.88], [0, 0, -0.48], () => {
            bar([0, -2.38, 0], [0, 0, 0], 2.06, 'satin')
            label(
              [0, 0.04, 0],
              3.94,
              3.94,
              print(160, 160, (c) => {
                c.translate(80, 80)
                c.font = 'bold 27px Arial'
                c.fillStyle = 'white'
                c.fillText(s === 1 ? 'E' : 'C', -64, 2)
                c.fillText(s === 1 ? 'F' : 'H', 42, 2)
                for (let i = -4; i <= 4; i++) {
                  c.save()
                  c.rotate(i * 0.22)
                  c.fillRect(-2, -66, 4, i % 2 ? 8 : 16)
                  c.restore()
                }
                c.fillStyle = '#ff4829'
                c.rotate(s * 0.53)
                c.fillRect(-3, -60, 6, 72)
              }),
              0,
              0,
              -pi / 2
            )
          })
        }
        for (let i = 0; i < 6; i++)
          bar([4.2, 1.61, i * 1.56 - 4], [4.2, 2.27, i * 1.56 - 4], 0.51, ['amber', 'red', 'glass'][i % 3])
      })
    },
    [13, 14, 15, 16, 17]
  )
}
function under() {
  for (const s of sides)
    P(
      16,
      s > 0 ? 'A7' : 'A8',
      'サイドカウル・' + lr(s),
      () => {
        const rows = [
          [-40.47, 12.04, 9.1, 9.7, 14.95],
          [-39, 17.06, 6.56, 17.42, 17.34],
          [-38.9, 24.31, 1.42, 20.62, 18.51],
          [-41.12, 33.83, 4.1, 21.11, 20.82],
          [-45.39, 43.06, 3.61, 21.89, 21.11],
          [-51.23, 50.76, -4.16, 20.98, 20.27],
          [-55.01, 54.11, -11.26, 18.41, 19.36],
        ]
        const at = (u, v) => {
          const [l, y, r, a, b] = spline(rows, v)
          return [l + (r - l) * u, y + v ** 4 * (u * 8.84 - 2.1), s * (a + (b - a) * u + 1.49 * Math.sin(pi * u))]
        }
        // ラジエターの熱を逃がす斜めの開口。左右の面に別々の縁を付ける。
        const cut = (v) => [
          0.46 + 0.21 * (v - 0.58),
          0.46 + 0.21 * (v - 0.58) + 0.142 * Math.max(0, Math.sin((pi * (v - 0.51)) / 0.422)) ** 0.7,
        ]
        for (const [a, b] of [
          [0, 0.51],
          [0.932, 1],
        ])
          patch(52, 16, (u, v) => at(u, a + (b - a) * v), metal)
        for (const k of [0, 1]) {
          const edge = (u, v) => {
            const t = 0.51 + 0.422 * v,
              [l, r] = cut(t)
            return at(k ? r + u * (1 - r) : l * u, t)
          }
          patch(36, 24, edge, metal)
          patch(
            1,
            24,
            (u, v) => {
              const p = edge(1 - k, v)
              p[2] -= s * u * 1.69
              return p
            },
            'graphite'
          )
        }
        patch(
          36,
          6,
          (u, v) => {
            const p = at(u, 0)
            p[1] -= 0.48 * v
            p[2] = s * (Math.abs(p[2]) * (1 - v) + 0.04 * v)
            return p
          },
          metal
        )
        for (const u of [0, 1])
          tube(
            Array.from({ length: 45 }, (_, i) => at(u, i / 44)),
            0.204,
            'graphite'
          )
        patch(
          28,
          20,
          (u, v) => {
            const p = at(0.015 + 0.437 * (s > 0 ? u : 1 - u), 0.621 + v * 0.323)
            p[2] += s * 0.115
            return p
          },
          cbr()
        )
        const boss = at(0.75, 0.474)
        disc(...boss, 6.88, 0.46, 'graphite')
        ring(boss[0], boss[1], boss[2] + s * 0.355, 6.12, 0.27, 'satin')
        disc(boss[0], boss[1], boss[2] + s * 0.28, 4.41, 0.27, 'black')
        emblem(boss[0], boss[1], boss[2] + s * 0.47, 5.65, 1.42, letters('HONDA', '#aaa'), s)
        for (const [u, v] of [
          [0.11, 0.16],
          [0.83, 0.91],
          [0.92, 0.19],
        ])
          bolt(...at(u, v), 0.52)
      },
      [2]
    )
}
export function exterior() {
  upperBody()
  frontCowl()
  under()
}
