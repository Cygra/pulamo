import {
  part,
  mm,
  hose,
  group,
  plate,
  box,
  ring,
  bar,
  tube,
  bolt,
  pi,
  tau,
  lathe,
  disc,
  patch,
  mid,
  hub,
  bush,
  print,
  label,
  sides,
} from './tools.js'

export const front = [-414, 194, 0],
  rear = [405, 190, 0]
function tyre(isFront) {
  const R = isFront ? 194 : 184,
    w = isFront ? 29 : 37,
    inner = isFront ? 149 : 137
  const profile = [
    [inner + 2.6, -w * 0.75],
    [inner + 3, -w * 0.89],
    [inner + 6, -w * 0.92],
    [inner + 15, -w],
    [R - 18, -w * 0.97],
    [R - 9, -w * 0.72],
    [R - 4, -w * 0.44],
    [R - 2, 0],
  ]
  lathe(
    [
      ...profile,
      ...profile
        .slice(0, -1)
        .reverse()
        .map(([r, z]) => [r, -z]),
    ],
    'rubber',
    144
  )
  for (const s of sides) {
    for (const dr of [4, 7, 14]) ring(0, 0, s * w * (dr === 14 ? 0.993 : 0.914), inner + dr, 0.75, 'rubber')
    // 前輪は縦溝で分かれるブロック列、後輪は中心から枝分かれする斜めの溝。
    const count = isFront ? 64 : 42
    const lanes = isFront
      ? [
          [0.025, 0.26],
          [0.3, 0.57],
          [0.61, 0.94],
        ]
      : [
          [0.028, 0.53],
          [0.57, 0.94],
        ]
    for (const [lane, [from, to]] of lanes.entries())
      for (let i = 0; i < count; i++) {
        const theta = ((i + (s > 0 ? 0.23 : 0) + lane * 0.37) * tau) / count
        const tread = (u, v) => {
          const f = from + (to - from) * v
          const r = R - 16 * f ** 2.65
          const skew = isFront
            ? 0.06 * Math.sin(v * pi) + v * 0.15
            : lane === 0
              ? 0.37 * v + 0.22 * Math.sin(v * 1.7 * pi)
              : -0.34 * v + 0.09 * Math.sin(v * 2 * pi)
          const a = theta + ((u * (isFront ? 0.89 : 0.92) + skew) * tau) / count
          return [Math.cos(a) * r, Math.sin(a) * r, s * f * w]
        }
        patch(2, 7, tread, 'rubber')
        for (const edge of [0, 1])
          patch(
            1,
            7,
            (t, v) => {
              const [x, y, z] = tread(edge, v)
              return [x * (1 - t * 0.026), y * (1 - t * 0.026), z]
            },
            'rubber'
          )
        for (const edge of [0, 1])
          patch(
            2,
            1,
            (u, t) => {
              const [x, y, z] = tread(u, edge)
              return [x * (1 - t * 0.026), y * (1 - t * 0.026), z]
            },
            'rubber'
          )
      }
  }
}
function rim(isFront) {
  const r = isFront ? 149 : 137,
    w = isFront ? 22 : 27
  lathe(
    [
      [r - 9, -w],
      [r + 2, -w],
      [r + 2, w],
      [r - 9, w],
      [r - 12, w - 3],
      [r - 12, 3 - w],
      [r - 9, -w],
    ],
    'gold'
  )
  for (const s of sides) {
    ring(0, 0, w * s, r - 1, 1.8, 'gold')
    ring(0, 0, w * s, r - 8, 0.9, 'silver')
  }
  hub(0, 0, 0, 29, 34, 'gold')
  bar([0, 10 - r, 0], [0, 25 - r, 0], 2.2, 'black')
  bar([0, 10 - r, 0], [0, 15 - r, 0], 3.5, 'silver')
}
function comstar(s, isFront) {
  // D6/D7・D11/D12 のプレス材は平行な二本一組。折り返しと軽め穴を左右に持つ。
  const rimRadius = isFront ? 135.5 : 123.5
  const spacing = isFront ? 31 : 29
  hub(0, 0, s * 23, 37, 7, 'gold')
  hub(0, 0, s * 29, 23, 11, 'gold')
  for (let k = 0; k < 3; k++) {
    group([0, 0, s * 21], [0, 0, pi + (k * tau) / 3], () => {
      for (const h of sides) {
        group([h * spacing, 0, 0], [0, 0, 0], () => {
          const top = (x) => Math.sqrt(rimRadius ** 2 - (h * spacing + x) ** 2)
          const holes = (isFront ? [48, 69, 90, 111] : [56, 79, 101]).map((y) => [0, y, isFront ? 5.6 : 6.6])
          plate(
            [
              [-12, 14],
              [12, 14],
              [12, top(12) - 9],
              [15, top(15)],
              [0, top(0)],
              [-15, top(-15)],
              [-12, top(-12) - 9],
            ],
            0,
            3.2,
            'gold',
            0.85,
            holes
          )
          for (const a of sides) {
            bolt(a * 8, top(a * 8) - 6, s * 3.2, 2.3)
            bar([a * 11, 29, 2 * s], [a * 11, top(a * 11) - 9, 2 * s], 1.55, 'gold')
          }
          bolt(0, 28, 3.6 * s, 3.6)
        })
      }
    })
  }
}
function rotor(s, isFront) {
  const R = isFront ? 83 : 75,
    z = s * (isFront ? 45 : 51)
  group([0, 0, z], [0, 0, 0], () => {
    lathe(
      [
        [R - 19, -1.8],
        [R, -1.8],
        [R, 1.8],
        [R - 19, 1.8],
        [R - 19, -1.8],
      ],
      'steel'
    )
    for (const d of [0.8, 3, 15, 18]) ring(0, 0, s * 1.8, R - d, 0.52, 'al')
    ring(0, 0, 0, R - 20, 2.8, 'silver')
    if (isFront) {
      hub(0, 0, -3 * s, 26, 11, 'al')
      hub(0, 0, -7 * s, 18, 6, 'al')
      hub(0, 0, 0, 15, s < 0 ? 8 : 14, 'gold')
    } else {
      hub(0, 0, -4, 42, 9, 'silver', 37)
      hub(0, 0, -10.5, 40, 10, 'al', 36)
    }
    // 前はねじれたフィン、後ろはハブを取り巻く長円状の抜き。
    for (let j = 0; j < 12; j++)
      group([0, 0, 0], [0, 0, (j * tau) / 12], () => {
        if (isFront)
          plate(
            [
              [-6, 23],
              [4, 22],
              [14, 37],
              [34, 53],
              [25, 59],
              [7, 45],
              [0, 37],
            ].map(([x, y]) => [x * s, y]),
            0,
            3,
            'silver',
            0.6
          )
        else
          plate(
            [
              [-6, 39],
              [6, 39],
              [4, 44],
              [4, 51],
              [8, 55],
              [-8, 55],
              [-4, 51],
              [-4, 44],
            ],
            0,
            4,
            'silver',
            0.6
          )
        if (j % 2 === 0) bolt(0, isFront ? 24 : 43, s * 2.5, 2.35)
      })
  })
}
function wheel(frontWheel) {
  const pos = frontWheel ? front : rear,
    step = frontWheel ? 15 : 5
  const name = frontWheel ? 'フロント' : 'リヤ'
  const add = (code, title, fn) => part(step, code, name + title, () => group(pos, [0, 0, 0], fn))
  add(frontWheel ? 'TF' : 'TR', 'タイヤ', () => tyre(frontWheel))
  add(frontWheel ? 'D12' : 'D7', 'ホイール・リム', () => {
    rim(frontWheel)
    comstar(frontWheel ? -1 : 1, frontWheel)
    if (!frontWheel) {
      hub(0, 0, 34, 35, 21, 'silver')
      hub(0, 0, 46, 21, 9, 'al')
      hub(0, 0, 54, 12, 8, 'steel')
    }
  })
  add(frontWheel ? 'D11' : 'D6', 'ホイール・ハブ', () => {
    comstar(frontWheel ? 1 : -1, frontWheel)
    if (!frontWheel) bush([0, 0, -26], [0, 0, -34.5], 49, 9, 'silver', 39)
  })
  if (frontWheel) add('D22', 'ディスク（右）', () => rotor(-1, true))
  add(frontWheel ? 'D23' : 'D21', 'ディスク（左）', () => rotor(1, frontWheel))
}
export function wheels() {
  wheel(false)
  wheel(true)
  // リヤショックは縦割りの D9 と D10。両端にリンクと上部のアイを設ける。
  for (const side of sides)
    part(6, side > 0 ? 'D9' : 'D10', 'リヤショック（' + (side > 0 ? '左' : '右') + '）', () => {
      group([178, 237, 0], [0, 0, -0.32], () => {
        const profile = [
          [0, 11],
          [19, 11],
          [21, 19],
          [36, 19],
          [38, 18],
          [145, 18],
          [149, 14],
          [157, 10],
        ]
        for (let j = 1; j < profile.length; j++) {
          patch(
            18,
            1,
            (u, v) => {
              const [y, r] = mid(profile[j - 1], profile[j], v)
              return [r * Math.cos(pi * u), y, side * (0.18 + r * Math.sin(pi * u))]
            },
            'flat'
          )
        }
        for (let j = 0; j < 5; j++)
          patch(
            18,
            1,
            (u, v) => [20 * Math.cos(pi * u), 23 + j * 5 + 3 * v, side * (0.18 + 20 * Math.sin(pi * u))],
            'satin'
          )
        hub(0, 161, side * 7.3, 12, 14, 'steel', 4)
        // 下のベルクランクとリンク。外側に軸の六角頭を出す。
        plate(
          [
            [-12, -13],
            [-15, 25],
            [-7, 32],
            [4, 22],
            [13, -12],
            [7, -17],
          ],
          side * 20,
          5,
          'satin',
          1,
          [[0, -7, 5]]
        )
        bar([-5, 20, side * 23], [14, -12, side * 23], 4, 'black')
        bolt(-6, 24, side * 24, 4)
        bolt(0, -7, side * 24, 4)
        plate(
          [
            [-8, -17],
            [8, -16],
            [12, 15],
            [-9, 15],
          ],
          side * 13,
          7,
          'black',
          1,
          [[0, -7, 5]]
        )
      })
    })
  part(6, 'E13', 'スイングアーム（左）', () => {
    box([289, 201, 74], [219, 28, 17], 'al', 5, [0, 0, -0.089])
    box([287, 201, 82], [212, 14, 4], 'steel', 1, [0, 0, -0.089])
    for (const v of [-1, 1]) bar([191, 211 + v * 10, 82], [391, 193 + v * 10, 82], 2.2, 'silver')
    hub(405, 190, 75, 17, 22, 'al')
    hub(151, 213, 17, 15, 126, 'flat', 7.5)
    bar([165, 212, 70], [197, 208, 74], 13, 'al')
    bar([170, 211, 70], [174, 205, 21], 9, 'al')
  })
  part(6, 'E6', 'ドライブシャフト・ギヤケース', () => {
    hub(151, 213, -63, 17, 33, 'satin', 7.5)
    bar([159, 212, -65], [393, 191, -68], 16, 'al', 16)
    for (const x of [171, 180, 189, 198, 207])
      bar([x, 210 - (x - 165) * 0.09, -65], [x + 7, 209.4 - (x - 165) * 0.09, -65], 19, 'flat')
    hub(405, 190, -39, 34, 7, 'al')
    hub(405, 190, -60, 61, 40, 'al')
    bush([405, 190, -80], [405, 190, -96], 54, 6, 'al', 25)
    for (let j = 0; j < 10; j++) bolt(405 + 54 * Math.sin((j * tau) / 10), 190 + 54 * Math.cos((j * tau) / 10), -82, 4)
  })
  part(6, 'D2', 'リヤブレーキキャリパー', () => {
    box([351, 231, 60], [42, 29, 10], 'satin', 4, [0, 0, 0.85])
    box([337, 245, 50], [35, 15, 23], 'black', 4, [0, 0, 0.85])
    for (const [x, y] of [
      [347, 223],
      [358, 236],
    ])
      bolt(x, y, 67)
    tube(
      [
        [364, 238, 61],
        [386, 215, 61.3],
        [405, 199, 61.2],
      ],
      2.4,
      'silver'
    )
    hub(405, 190, 61, 12, 4, 'al')
    bar([345, 235, 64], [207, 227, 72], 3, 'al')
  })
  axle(6, rear, 86.4)
  axle(15, front, 87)
  fork()
}
function axle(step, [x, y], l) {
  part(step, 'S20', step === 6 ? 'リヤアクスルビス' : 'フロントアクスルビス', () => {
    const end = l - 20 * mm
    disc(x, y, l - 10 * mm, 4.96, 20 * mm, 'steel')
    bolt(x, y, l + 5.1, 8)
    for (let i = 0; i < 7; i++) disc(x, y, end + 0.7 + 3 * i, 0.8 * mm, 1.2, 'steel')
  })
}
export const stem = (s, t) => [-414 + 211 * t, 194 + 448 * t, 70 * s]
function fork() {
  const [x, y] = front
  const point = stem
  for (const s of sides) {
    part(15, s > 0 ? 'E3' : 'E4', 'フロントフォーク（' + (s > 0 ? '左' : '右') + '）', () => {
      for (const [a, b, r, m] of [
        [0.019, 0.52, 16, 'gold'],
        [0.51, 0.53, 18, 'black'],
        [0.53, 0.56, 17, 'gold'],
        [0.56, 0.57, 15, 'flat'],
        [0.57, 0.897, 10.5, 'mirror'],
      ])
        bar(point(s, a), point(s, b), r, m)
      for (let i = 0; i < 5; i++) bar(point(s, 0.51 + i * 0.012), point(s, 0.515 + i * 0.012), 18, 'gold')
      hub(x, y, s * 70, 17, 33, 'gold')
      if (s < 0) hub(x, y, -51.5, 10, 4, 'gold')
      // アウターチューブの耳にキャリパーを固定。
      bar([x + 30, y + 57, s * 70], [x + 71, y + 58, s * 70], 8, 'gold')
      bar([x + 67, y + 58, s * 70], [x + 69, y + 40, s * 70], 9, 'gold')
      bar([x + 8, y + 11, s * 69], [x + 67, y + 1, s * 69], 6, 'gold')
      disc(x + 68, y + 57, s * 70, 9, 18, 'gold')
      bolt(x + 68, y + 57, s * 80, 4, 'steel')
      box([x + 75, y + 16, s * 64], [36, 64, 25], 'black', 7, [0, 0, 0.22])
      for (const a of sides) {
        disc(x + 75 - 4 * a, y + 16 + a * 15, s * 76, 15, 8, 'gun')
        bolt(x + 75 - 4 * a, y + 16 + a * 15, s * 82, 5, 'steel')
      }
      box([x + 96, y + 16, s * 55], [20, 45, 29], 'satin', 6, [0, 0, 0.22])
      if (s > 0) {
        const trac = print(128, 156, (c) => {
          c.fillStyle = '#282125'
          c.fillRect(0, 0, 128, 156)
          c.fillStyle = '#f1c37b'
          c.textAlign = 'center'
          c.font = '900 35px sans-serif'
          c.fillText('TRAC', 64, 47, 119)
          for (let i = 0; i < 5; i++) c.fillRect(12, 61 + i * 17, 101, 5)
        })
        label([x + 32, y + 68, 86.5], 14, 22, trac, 0, -0.44)
      }
    })
    hose(
      15,
      s > 0 ? 65 : 45,
      'ブレーキホース（' + (s > 0 ? '左' : '右') + '）',
      s > 0
        ? [
            [x + 74, y - 10, 84],
            [x + 54, y - 18, 89],
            [x + 43.5, y - 37.38, 93],
            [x + 88, y - 39, 96],
            [x + 136, y - 8, 97],
            [x + 155, y + 65, 98],
            [-265, 377, 96],
            [-273, 439, 93],
            [-277, 481, 90],
          ]
        : [
            [x + 78, y + 31, -87],
            [x + 110, y + 27.9, -89],
            [x + 144, y + 57, -97],
            [x + 151, y + 103, -94],
            [-268, 378, -96],
            [-273, 439, -93],
            [-277, 481, -90],
          ],
      3.1
    )
  }
  part(15, 'D17', 'ステアリングステム', () => {
    bar(point(0.81, 0.655), point(0.16, 0.655), 14, 'black')
    bar(point(-0.81, 0.655), point(-0.16, 0.655), 14, 'black')
    bush(point(0, 0.633), point(0, 0.892), 11.8, 6, 'steel')
    for (const s of sides) bush(point(s, 0.626), point(s, 0.685), 17, 11.4, 'black')
  })
  part(15, 'A3', 'フロントフェンダー', () => {
    const get = (u, v) => {
      const b = (v - 0.5) * 2,
        a = 0.04 + u * 2.08 - 0.073 * b * b * u ** 6,
        rad = 214 - 15 * b * b + 3 * u ** 12
      return [x + rad * Math.cos(a), y + rad * Math.sin(a), b * 47]
    }
    patch(52, 24, get, 'pearl')
    for (const i of [0, 1])
      tube(
        Array.from({ length: 25 }, (_, j) => get(i, j / 24)),
        1.8,
        'pearl'
      )
    for (const s of sides) {
      const pts = Array.from({ length: 26 }, (_, i) => get(i / 25, (s + 1) / 2))
      tube(pts, 2, 'pearl')
      bar([x + 79, y + 172, 43 * s], [x + 79, y + 172, 52 * s], 6, 'pearl')
      plate(
        [
          [x + 67, y + 188],
          [x + 90, y + 181],
          [x + 117, y + 151],
          [x + 84, y + 102],
        ],
        s * 44,
        4,
        'pearl',
        1.5
      )
    }
  })
  part(15, 'A8', 'フェンダーステー', () => {
    for (const s of sides) {
      plate(
        [
          [-355, 292],
          [-320, 363],
          [-260, 297],
        ],
        s * 51,
        4,
        'pearl',
        1.3
      )
      bolt(-340, 300, s * 55)
      tube(
        [
          [-340, 299, s * 54],
          [-302, 303, s * 55],
          [-271, 302, s * 55],
          [-321, 358, s * 55],
        ],
        2.1,
        'pearl'
      )
    }
    bar([-293, 349, -45], [-293, 349, 45], 0.9, 'pearl')
  })
  part(16, 'D18', 'トップブリッジ', () => {
    for (const s of sides) {
      bar(point(0.18 * s, 0.918), point(0.85 * s, 0.918), 9, 'satin')
      bush(point(s, 0.899), point(s, 0.935), 16, 5, 'satin')
    }
    bush(point(0, 0.894), point(0, 0.938), 17, 6, 'satin')
  })
  part(16, 'S20', 'ステアリングビス', () => {
    const thread = 0.94 - (20 * mm) / Math.hypot(211, 448)
    bar(point(0, thread), point(0, 0.94), 5, 'steel')
    for (let i = 0; i < 7; i++)
      bar(point(0, thread + i * 0.006), point(0, thread + i * 0.006 + 0.0025), 0.8 * mm, 'steel')
    bar(point(0, 0.94), point(0, 0.958), 10, 'silver', 10, 6)
  })
}
