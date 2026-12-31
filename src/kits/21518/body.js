import { bar, box, disc, plate, disk, add, lr, pi, sides, print, label, flex, patch } from './parts.js'
import { hull } from '../bike/bench.js'

// 左右のマークは文字を正立させ、ウイングだけを車体後方に傾ける。
function wings(s) {
  return print(768, 576, (c) => {
    const polygon = (pts) => {
      c.beginPath()
      c.moveTo(...pts[0])
      for (const p of pts.slice(1)) c.lineTo(...p)
      c.closePath()
      c.fill()
    }
    c.save()
    c.fillStyle = '#073e9d'
    c.translate(394, 0)
    c.scale(-s, 1)
    polygon([
      [-166, 6],
      [120, 89],
      [159, 125],
      [116, 119],
      [-134, 52],
    ])
    polygon([
      [-123, 65],
      [141, 137],
      [102, 155],
      [-87, 111],
    ])
    polygon([
      [-79, 123],
      [89, 166],
      [54, 184],
      [-40, 161],
    ])
    polygon([
      [-27, 172],
      [37, 188],
      [11, 207],
    ])
    c.restore()
    c.fillStyle = '#083692'
    c.font = '900 68px Georgia, serif'
    c.textAlign = 'center'
    c.fillText('HONDA', 385, 259, 343)
    c.translate(24, 287)
    c.strokeStyle = '#c82124'
    c.lineWidth = 28
    c.lineJoin = 'round'
    const letters = [
      [
        [38, 0],
        [154, 0],
        [199, 63],
        [270, 0],
        [389, 0],
        [251, 122],
        [317, 252],
        [209, 252],
        [169, 180],
        [91, 252],
        [-4, 252],
        [116, 125],
      ],
      [
        [330, 0],
        [414, 0],
        [355, 185],
        [451, 185],
        [433, 252],
        [241, 252],
      ],
      [
        [444, 0],
        [632, 0],
        [701, 72],
        [672, 145],
        [611, 159],
        [700, 252],
        [575, 252],
        [522, 153],
        [485, 252],
        [394, 252],
      ],
    ]
    c.beginPath()
    for (const pts of letters) {
      c.moveTo(...pts[0])
      for (const p of pts.slice(1)) c.lineTo(...p)
      c.closePath()
    }
    c.stroke()
    c.fill()
    c.globalCompositeOperation = 'destination-out'
    polygon([
      [513, 57],
      [583, 57],
      [602, 76],
      [587, 102],
      [501, 102],
    ])
  })
}
function numberField() {
  return print(640, 216, (c) => {
    c.fillStyle = '#fff7e9'
    // グランジのかすれも固定して左右で揃える。
    let seed = 138
    const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let j = 0; j < 710; j++) {
      const u = j / 709,
        h = noise() * 25
      c.fillRect(
        45 + u * 535 + (1 - u) * noise() * 32,
        6 + h + Math.sin(u * 32) * 5,
        6 + noise() * 21,
        172 - h + noise() * 29
      )
    }
    c.save()
    c.globalCompositeOperation = 'destination-out'
    c.textAlign = 'center'
    c.font = 'italic 900 149px Arial, sans-serif'
    c.fillText('250R', 320, 159, 431)
    for (let i = 0; i < 1080; i++) c.fillRect(noise() * 640, noise() * 216, noise() * 4, noise() * 5)
    c.restore()
  })
}
function badge(p, w, h, title, s = 1) {
  label(
    p,
    w,
    h,
    print(384, 96, (c) => {
      c.fillStyle = '#282932'
      c.fillRect(0, 0, 384, 96)
      c.fillStyle = '#fff'
      c.font = 'bold 33px Arial'
      c.fillText(title, 13, 42, 355)
      for (let j = 0; j < 3; j++) c.fillRect(12, 53 + j * 12, 345 - j * 27, 5)
    }),
    s < 0 ? pi : 0
  )
}
function sidePanel(s) {
  const left = s > 0
  add(
    left ? 24 : 25,
    left ? 'A21' : 'A20',
    lr(s) + 'サイドカバー',
    'xlWhite xlPlate',
    [1, 0, 0, s * 29],
    () => {
      const z = left ? 12.13 : -18.52
      // 前側はシートレールに留め、後側でサイレンサーにかぶせる。
      const surround = [
        [7.71, 62.59],
        [8.43, 63.91],
        [46.61, 73.45],
        [47.24, 70.49],
        [52.04, 69.73],
        [52.83, 58.91],
        [35.57, 53.24],
        [33.19, 53.47],
        [23.46, 58.13],
        [11.23, 57.74],
      ]
      plate(surround, z, 1.01, 'xlWhite', 0.52)
      const blue = [
        [24.41, 63.32],
        [24.76, 64.64],
        [26.11, 65.71],
        [29.23, 67.28],
        [45.48, 72.01],
        [45.81, 69.42],
        [50.89, 68.68],
        [51.69, 59.76],
        [35.81, 54.54],
        [33.36, 54.91],
        [30.26, 56.96],
        [25.24, 61.41],
      ]
      plate(blue, z + s * 1.05, 0.12, 'xlField', 0.24)
      const bolts = left
        ? [
            [15.31, 61.37],
            [29.14, 57.24],
            [44.43, 67.11],
          ]
        : [[29.14, 57.24]]
      for (const [x, y] of bolts) {
        disc(x, y, z + s * 1.31, 0.99, 0.21, 'xlWhite')
        disk(x, y, z + s * 1.51, s, 0.53)
      }
      if (left) {
        box([30.91, 66.79, 10.72], [2.31, 2.67, 1.43], 'xlWhite', 0.33)
        badge([18.11, 60.59, 13.23], 4.41, 1.27, 'MD22')
      } else {
        plate(
          [
            [7.72, 62.51],
            [9.31, 64.13],
            [18.67, 66.09],
            [17.91, 60.09],
            [11.23, 58.51],
          ],
          -13.71,
          7.17,
          'xlWhite',
          0.18
        )
      }
    },
    left ? [4, 5] : [3]
  )
}
export function tank() {
  sidePanel(1)
  const carry = [6, 28, 28, 0]
  add(24, 'A16', '燃料タンク上面', 'xlWhite satin', carry, () => {
    hull(
      [
        [-22.41, 78.48, 79.61, 9.61],
        [-21.11, 76.73, 82.27, 10.74],
        [-18.12, 74.28, 85.17, 11.01],
        [-15.74, 72.93, 85.93, 11.13],
        [-11.69, 71.32, 86.04, 11.34],
        [-8.21, 70.47, 84.6, 11.41],
        [-4.81, 69.73, 79.71, 11.33],
        [-1.11, 68.63, 73.76, 11.1],
        [2.08, 67.02, 68.42, 10.96],
      ],
      'xlWhite',
      0.46
    )
    for (const s of sides) box([0.43, 68.16, 7.41 * s], [2.43, 1.23, 1.94], 'satin', 0.34)
    label(
      [-6.43, 82.18, 0],
      4.38,
      1.76,
      print(256, 120, (c) => {
        c.fillStyle = '#242429'
        c.fillRect(0, 0, 256, 120)
        c.font = 'bold 45px Arial'
        c.fillStyle = '#fff'
        c.fillText('UNLEADED', 6, 55, 241)
        c.fillRect(8, 74, 234, 7)
        c.fillRect(8, 92, 167, 7)
      }),
      pi / 2,
      0,
      -0.61
    )
  })
  for (const s of sides) {
    add(24, s > 0 ? 'A3' : 'A2', 'タンク前面 ' + lr(s), 'xlWhite', [[2, 0, 0, 16 * s], carry], () => {
      plate(
        [
          [-24.41, 75.54],
          [-22.93, 77.43],
          [-21.19, 75.87],
          [-20.43, 74.76],
          [-21.57, 73.18],
          [-24.26, 73.71],
        ],
        s * 9.39,
        3.8,
        'xlWhite',
        0.16
      )
    })
    add(
      24,
      s > 0 ? 'A7' : 'A8',
      'タンク側面 ' + lr(s),
      'xlWhite',
      [[3, 0, 0, 27 * s], carry],
      () => {
        const wall = [
          [-25.43, 67.53],
          [-25.73, 71.41],
          [-21.14, 80.71],
          [-17.41, 84.09],
          [-13.02, 84.42],
          [-9.28, 83.71],
          [-7.84, 82.14],
          [3.88, 66.19],
          [4.01, 64.11],
          [2.97, 63.44],
          [-22.97, 63.31],
        ]
        plate(wall, s * 12.58, 0.94, 'xlWhite', 0.52)
        label([-11.31, 73.88, s * 13.62], 20.84, 16.82, wings(s), s < 0 ? pi : 0, s * 0.08)
      },
      [s > 0 ? 2 : 1]
    )
  }
  add(24, 'J9', 'フューエルコック', 'xlPlate', [[4, 0, -6, 0], carry], () => {
    bar([-2.66, 66.33, 4.22], [-2.66, 68.81, 4.22], 0.71, 'xlPlate')
    disk(-2.66, 67.21, 4.98, 1, 0.72)
  })
  add(
    24,
    'C37',
    'タンクキャップ',
    'satin',
    [[5, 0, 12, 0], carry],
    () => {
      bar([-14.07, 86.24, 0], [-14.07, 88.44, 0], 3.73, 'satin', 3.44, 12)
      bar([-14.07, 88.44, 0], [-14.07, 88.71, 0], 2.53, 'flat')
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6,
          x = -14.07 + 3.53 * Math.sin(a),
          z = 3.53 * Math.cos(a)
        bar([x, 86.53, z], [x, 88.19, z], 0.26, 'satin')
      }
      box([-14.07, 88.79, 0], [0.46, 0.19, 1.92], 'steel')
    },
    [34]
  )
}

export function seat() {
  sidePanel(-1)
  const carry = [4, 0, 21, 0]
  add(25, 'A5', 'シートベース', 'xlGrey', carry, () => {
    flex(
      [
        [7.21, 65.47, 7.02],
        [9.13, 65.91, 9.62],
        [21.76, 68.61, 10.03],
        [32.63, 70.86, 10.13],
        [42.53, 73.41, 10.06],
        [45.42, 74.45, 9.32],
      ],
      0.86,
      'xlGrey',
      0.39
    )
  })
  add(25, 'A32', 'シート前端のフック', 'xlGrey', [[2, 0, -7, 0], carry], () => {
    box([7.91, 64.11, 0], [3.44, 0.71, 4.26], 'xlGrey', 0.21)
  })
  add(
    25,
    'N1',
    'シート',
    'xlRed',
    [[3, 0, 14, 0], carry],
    () => {
      const rows = [
        [-5.12, 80.62, 81.31, 6.41],
        [-3.21, 78.21, 81.88, 7.64],
        [0.24, 73.37, 78.06, 8.37],
        [5.61, 66.61, 74.87, 9.36],
        [10.12, 66.87, 74.01, 9.87],
        [17.14, 68.04, 74.46, 10.09],
        [25.71, 69.83, 75.97, 10.54],
        [33.74, 71.61, 77.91, 10.51],
        [41.78, 73.91, 79.83, 10.53],
        [47.61, 76.18, 81.21, 9.77],
        [49.42, 77.16, 80.61, 8.76],
      ]
      const at = hull(rows, 'xlRed', 0.41)
      for (const s of sides)
        patch(
          48,
          28,
          (u, v) => {
            const t = 0.538 + 0.416 * (s > 0 ? u : 1 - u)
            const angle = Math.asin(Math.sign(v - 0.5) * Math.pow(Math.abs(v - 0.5) * 1.77, 1 / 0.41))
            const p = at(t, s > 0 ? angle : pi - angle)
            p[2] += 0.09 * s
            return p
          },
          numberField()
        )
      for (let i = 0; i < 3; i++)
        patch(
          6,
          52,
          (u, v) => {
            const q = 0.694 + 0.019 * u,
              angle = v * pi
            const [x, y, z] = at(q, angle)
            return [x, y + 0.17 + i * 0.04, z * (1.02 + 0.005 * i)]
          },
          'xlStrap'
        )
    },
    [6, 7, 8, 9]
  )
}
