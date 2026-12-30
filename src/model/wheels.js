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
  tau,
  lathe,
  disc,
  patch,
  mid,
  letters,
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
    [inner - 4, -w * 0.75],
    [inner, -w * 0.89],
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
    // ショルダーから中央に走る左右交互のブロック
    const count = isFront ? 68 : 60
    for (let i = 0; i < count; i++) {
      const theta = ((i + (s > 0 ? 0.22 : 0)) * tau) / count
      const tread = (u, v) => {
        const f = 0.04 + 0.9 * v
        const r = R - 16 * f ** 2.65,
          a = theta + ((u * 0.84 + 0.26 * Math.sin(v * 4) + 0.32 * v) * tau) / count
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
  disc(0, 0, 0, 29, 43, 'gold')
  bar([0, 10 - r, 0], [0, 25 - r, 0], 2.2, 'black')
  bar([0, 10 - r, 0], [0, 15 - r, 0], 3.5, 'silver')
}
function comstar(s, isFront) {
  const len = isFront ? 139 : 127
  disc(0, 0, s * 23, 37, 7, 'gold')
  disc(0, 0, s * 29, 23, 11, 'gold')
  for (let k = 0; k < 3; k++) {
    group([0, 0, s * 19], [0, 0, (k * tau) / 3 + (isFront ? 0.17 : 0.48)], () => {
      for (const h of sides) {
        group([0, 0, 0], [0, 0, h * 0.23], () => {
          const holes = [39, 57, 76, len - 37, len - 20].filter((y, i) => isFront || i !== 2).map((y) => [0, y, 5])
          plate(
            [
              [-12, 20],
              [12, 20],
              [14, len - 7],
              [15, len],
              [-15, len],
              [-14, len - 7],
            ],
            0,
            3.2,
            'gold',
            0.85,
            holes
          )
          for (const a of sides) bolt(a * 9, len - 6, s * 3.2, 2.3)
        })
      }
      bolt(0, 29, 9 * s, 3.6)
    })
  }
}
function rotor(s, isFront) {
  const R = isFront ? 80 : 69,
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
    ring(0, 0, 0, R - 20, 3, isFront ? 'gold' : 'silver')
    disc(0, 0, -3 * s, 26, 11, 'al')
    disc(0, 0, 0, 15, 14, 'gold')
    for (let j = 0; j < 12; j++)
      group([0, 0, 0], [0, 0, (j * tau) / 12], () => {
        if (isFront)
          plate(
            [
              [-7, 20],
              [3, 20],
              [27, 53],
              [20, 59],
              [13, 57],
            ],
            0,
            3,
            'gold',
            0.6
          )
        else
          plate(
            [
              [-8, 20],
              [8, 20],
              [9, 48],
              [-9, 48],
            ],
            0,
            4,
            'silver',
            0.6
          )
        if (j % 2 === 0) bolt(0, R - 22, s * 2.5, 2.35)
      })
  })
}
function wheel(frontWheel) {
  const pos = frontWheel ? front : rear,
    step = frontWheel ? 15 : 5
  const name = frontWheel ? 'フロント' : 'リヤ'
  const add = (code, title, z, fn) => part(step, code, name + title, [0, 0, z], () => group(pos, [0, 0, 0], fn))
  add(frontWheel ? 'TF' : 'TR', 'タイヤ', -225, () => tyre(frontWheel))
  add(frontWheel ? 'D12' : 'D7', 'ホイール・リム', -90, () => {
    rim(frontWheel)
    comstar(-1, frontWheel)
  })
  add(frontWheel ? 'D11' : 'D6', 'ホイール・ハブ', 62, () => comstar(1, frontWheel))
  if (frontWheel) add('D22', 'ディスク（右）', -340, () => rotor(-1, true))
  add(frontWheel ? 'D23' : 'D21', 'ディスク（左）', 160, () => rotor(1, frontWheel))
}
export function wheels() {
  wheel(false)
  wheel(true)
  part(6, 'D9', 'プロリンク・アーム', [130, -75, 0], () => {
    for (const s of sides) {
      plate(
        [
          [139, 185],
          [150, 201],
          [224, 202],
          [202, 184],
          [188, 157],
        ],
        s * 22,
        6,
        'satin',
        2
      )
      bar([147, 224, s * 24], [187, 166, s * 24], 7, 'black')
    }
    disc(179, 189, 0, 11, 64, 'silver')
  })
  part(6, 'D10', 'リヤショック', [0, 168, 0], () => {
    const a = [180, 178, 0],
      b = [250, 409, 0]
    for (const [i, j, r, m] of [
      [0, 0.15, 12, 'steel'],
      [0.15, 0.96, 25, 'flat'],
      [0.23, 0.4, 28, 'black'],
      [0.91, 1, 16, 'silver'],
    ])
      bar(mid(a, b, i), mid(a, b, j), r, m)
    for (let i = 0; i < 6; i++) bar(mid(a, b, 0.16 + i * 0.04), mid(a, b, 0.19 + i * 0.04), 29, 'satin')
  })
  part(6, 'E13', 'スイングアーム（左）', [0, 45, 230], () => {
    box([272, 201, 70], [269, 29, 22], 'al', 6, [0, 0, -0.09])
    box([271, 201, 81], [235, 15, 3], 'steel', 1, [0, 0, -0.09])
    disc(405, 190, 70, 17, 26, 'al')
    disc(151, 213, 0, 16, 161, 'flat')
    bar([163, 211, -74], [204, 202, 70], 13, 'al')
  })
  part(6, 'E6', 'ドライブシャフト・ギヤケース', [0, 0, -180], () => {
    bar([147, 212, -71], [401, 190, -71], 23, 'al', 17)
    for (const x of [165, 175, 185, 195, 205])
      bar([x, 210 - (x - 165) * 0.09, -71], [x + 8, 209 - (x - 165) * 0.09, -71], 27, 'flat')
    disc(405, 190, -60, 61, 40, 'al')
    bar([405, 190, -80], [405, 190, -101], 54, 'al', 25)
    for (let j = 0; j < 10; j++) bolt(405 + 54 * Math.sin((j * tau) / 10), 190 + 54 * Math.cos((j * tau) / 10), -82, 4)
  })
  part(6, 'D2', 'リヤブレーキキャリパー', [86, 108, 100], () => {
    box([343, 212, 49], [33, 55, 30], 'satin', 6, [0, 0, -0.47])
    tube(
      [
        [346, 217, 66],
        [366, 206, 78],
        [405, 190, 75],
      ],
      6,
      'silver'
    )
    bar([343, 221, 63], [216, 213, 68], 3, 'al')
    bolt(340, 221, 67)
  })
  axle(6, rear, 210)
  axle(15, front, 181)
  fork()
}
function axle(step, [x, y], l) {
  part(step, 'S20', step === 6 ? 'リヤアクスルビス' : 'フロントアクスルビス', [0, -40, 345], () => {
    disc(x, y, 0, 5, l, 'steel')
    bolt(x, y, l / 2, 8)
    bolt(x, y, -l / 2, 7)
  })
}
function fork() {
  const [x, y] = front
  const point = (s, t) => [x + 211 * t, y + 448 * t, 70 * s]
  for (const s of sides) {
    part(15, s > 0 ? 'E3' : 'E4', 'フロントフォーク（' + (s > 0 ? '左' : '右') + '）', [0, 50, s * 272], () => {
      for (const [a, b, r, m] of [
        [-0.025, 0.52, 16, 'gold'],
        [0.51, 0.53, 18, 'black'],
        [0.53, 0.56, 17, 'gold'],
        [0.56, 0.57, 15, 'flat'],
        [0.57, 0.95, 10.5, 'mirror'],
        [0.955, 1, 15, 'black'],
      ])
        bar(point(s, a), point(s, b), r, m)
      for (let i = 0; i < 5; i++) bar(point(s, 0.51 + i * 0.012), point(s, 0.515 + i * 0.012), 18, 'gold')
      disc(x, y, s * 70, 17, 35, 'gold')
      bar([x + 30, y + 57, s * 70], [x + 87, y + 58, s * 70], 8, 'gold')
      box([x + 75, y + 16, s * 47], [38, 68, 50], 'black', 7, [0, 0, 0.22])
      for (const a of sides) {
        disc(x + 75 - 4 * a, y + 16 + a * 15, s * 72, 16, 9, 'gun')
        bolt(x + 75 - 4 * a, y + 16 + a * 15, s * 78, 5, 'steel')
      }
      box([x + 32, y + 68, s * 86], [15, 28, 2], 'gun', 1, [0, 0, -0.44])
      label([x + 32, y + 68, s * 87.4], 12, 16, letters('TRAC', '#edb756'), s > 0 ? 0 : pi, -0.44 * s)
    })
    part(15, s > 0 ? 'V65' : 'V45', s > 0 ? 'ブレーキホース 6.5 cm' : 'ブレーキホース 4.5 cm', [-155, 20, s * 137], () => {
      tube(
        [
          [x + 77, y + 25, s * 58],
          [x + 95, y + 6, s * 84],
          [x + 149, y + 68, s * 87],
          [x + 165, y + 200, s * 71],
          [-248, 490, s * 58],
          [-240, 561, s * 46],
          [-196, 614, s * 106],
        ],
        3.2,
        'flat'
      )
    })
  }
  part(15, 'D17', 'ステアリングステム', [-138, 156, 0], () => {
    bar(point(1, 0.75), point(-1, 0.75), 16, 'black')
    bar(point(0, 0.75), point(0, 1.02), 13, 'steel')
    for (const s of sides) bar(point(s, 0.71), point(s, 0.78), 16, 'black')
  })
  part(15, 'A3', 'フロントフェンダー', [-165, 132, 0], () => {
    const get = (u, v) => {
      const a = 0.19 + u * 1.93,
        b = (v - 0.5) * 2,
        rad = 220 - 20 * b * b
      return [x + rad * Math.cos(a), y + rad * Math.sin(a), b * 51]
    }
    patch(52, 24, get, 'pearl')
    for (const s of sides) {
      const pts = Array.from({ length: 26 }, (_, i) => get(i / 25, (s + 1) / 2))
      tube(pts, 2, 'pearl')
      plate(
        [
          [x + 43, y + 190],
          [x + 82, y + 160],
          [x + 112, y + 123],
          [x + 157, y + 100],
          [x + 72, y + 91],
          [x + 46, y + 124],
        ],
        s * 48,
        5,
        'pearl',
        2
      )
      bar([x + 70, y + 92, 49 * s], [x + 59, y + 132, 70 * s], 7, 'al')
    }
  })
  part(15, 'A8', 'フェンダーステー', [18, 190, 0], () => {
    for (const s of sides) {
      plate(
        [
          [-360, 287],
          [-331, 361],
          [-271, 286],
        ],
        s * 55,
        4,
        'pearl',
        2
      )
      bolt(-355, 293, s * 61)
    }
    bar([-326, 385, -45], [-326, 385, 45], 5, 'pearl')
  })
  part(16, 'D18', 'トップブリッジ', [0, 120, 0], () => {
    bar(point(-1, 0.97), point(1, 0.97), 14, 'satin')
    for (const s of sides) bar(point(s, 0.94), point(s, 1.018), 17, 'satin')
  })
  part(16, 'S20', 'ステアリングビス', [0, 205, 0], () => {
    bar(point(0, 0.83), point(0, 1.025), 6, 'steel')
    bar(point(0, 1.02), point(0, 1.036), 10, 'silver', 10, 6)
  })
}
