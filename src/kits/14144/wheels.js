import {
  piece,
  front,
  rear,
  group,
  box,
  plate,
  hub,
  ring,
  lathe,
  bar,
  disc,
  mark,
  hex,
  side,
  pi,
  tau,
  sides,
  patch,
  tube,
} from './kit.js'

function tyre(x, y, r, w, isFront) {
  const profile = [
    [18.45, -w * 0.88],
    [18.66, -w * 0.93],
    [19.8, -w * 0.97],
    [20.6, -w],
    [21.4, -w],
  ]
  const z = (s) => w * Math.sin(s)
  const path = (s) => 21.4 + (r - 21.4) * Math.cos(s)
  for (let i = 1; i <= 24; i++) {
    const a = (i / 24 - 0.5) * pi
    profile.push([path(a), z(a)])
  }
  profile.push(
    ...profile
      .slice(0, 4)
      .reverse()
      .map(([a, b]) => [a, -b]),
    profile[0]
  )
  group([x, y, 0], [0, 0, 0], () => {
    lathe(profile, 'rubber', 96)
    for (const s of sides) {
      for (const a of [19.71, 20.1, 20.95])
        ring(0, 0, s * w * (a > 20.5 ? 0.995 : 0.97), a, 0.074, 'cbTyre', [0, 0, 0], 88)
      const m = isFront ? '120/70 ZR17' : '180/55 ZR17'
      mark([0, -20.7, s * (w + 0.075)], 9.6, 0.79, m, s > 0 ? 0 : pi, 0, 0, '#34343a')
      for (let i = 0; i < 27; i++) {
        for (const j of [0, 1]) {
          patch(
            2,
            10,
            (u, v) => {
              const t = s * ((j ? 0.71 : 0.095) + v * (j ? 0.58 : 0.56))
              const R = path(t) + 0.025
              const a =
                ((i + (s > 0 ? 0.32 : 0)) * tau) / 27 +
                (j ? 0.14 : 0) +
                (isFront ? 1 : -1) * (0.131 * v - 0.036 * v * v) +
                (0.007 * (u - 0.5) + 0.0037) * Math.sin(0.07 + v * 3.02)
              const radius = Math.min(R + 0.01 * Math.sin(u * pi), r - 0.02)
              return [radius * Math.cos(a), radius * Math.sin(a), z(t) + s * 0.015]
            },
            'flat'
          )
        }
      }
    }
  })
}
function rim(x, y, w, h, isFront) {
  group([x, y, 0], [0, 0, 0], () => {
    lathe(
      [
        [17.11, -w * 0.79],
        [17.93, -w * 0.88],
        [18.24, -w * 0.88],
        [18.24, w * 0.88],
        [17.93, w * 0.88],
        [17.11, w * 0.79],
        [16.77, w * 0.48],
        [16.77, -w * 0.48],
        [17.11, -w * 0.79],
      ],
      'cbGrey',
      88
    )
    for (const s of sides) {
      ring(0, 0, s * w * 0.82, 17.81, 0.28, 'gun', [0, 0, 0], 80)
      ring(0, 0, s * w * 0.69, 17.07, 0.14, 'satin', [0, 0, 0], 80)
      hub(0, 0, s * h * 0.67, 3.53, h * 0.64, 'cbGrey', 0.97)
    }
    hub(0, 0, 0, 4.18, h * 1.52, 'cbGrey', 0.97)
    for (let i = 0; i < 5; i++) {
      group([0, 0, 0], [0, 0, (tau * i) / 5 + 0.27], () => {
        const depth = isFront ? 1.38 : 1.81
        plate(
          [
            [2.7, -2.14],
            [6.5, -1.68],
            [9.6, -1.23],
            [15.3, -7.86],
            [16.37, -6.09],
            [11.3, 0.26],
            [15.43, 7.91],
            [14.18, 9.31],
            [9.25, 1.96],
            [5.99, 1.66],
            [3.22, 2.31],
          ],
          0,
          depth,
          'cbGrey',
          0.22
        )
        for (const s of sides) {
          tube(
            [
              [3.56, 0, s * h * 0.69],
              [6.21, 0, s * 1.38],
              [10, 0, s * 0.71],
              [15.41, 7.47, s * 0.62],
            ],
            0.55,
            'cbGrey',
            10,
            6
          )
          hex(2.91, 0, s * h, 0.39, 'silver')
        }
      })
    }
    bar([0, -16.97, 0], [0, -15.62, 0], 0.39, 'gun')
    bar([0, -15.63, 0], [0, -14.84, 0], 0.44, 'satin')
  })
}
function wheel(frontWheel) {
  const [x, y] = frontWheel ? front : rear
  const step = frontWheel ? 24 : 11,
    w = frontWheel ? 5 : 7.5,
    h = frontWheel ? 4.49 : 6.57
  piece(step, frontWheel ? 'C11' : 'C6', frontWheel ? 'フロントホイール' : 'リヤホイール', 'cbGrey', null, () =>
    rim(x, y, w, h, frontWheel)
  )
  piece(step, frontWheel ? 'TF' : 'TR', frontWheel ? 'フロントタイヤ' : 'リヤタイヤ', '', [1, 0, 0, 15], () =>
    tyre(x, y, y, w, frontWheel)
  )
}
function rotor(x, y, z, r, hole, sign) {
  const holes = [[x, y, hole]]
  for (let i = 0; i < 18; i++) {
    for (const j of [0, 1, 2]) {
      const a = (sign * (i + j * 0.28) * tau) / 18
      const t = r - 0.59 - j * 0.66
      holes.push([x + Math.cos(a) * t, y + Math.sin(a) * t, 0.237])
    }
  }
  const points = Array.from({ length: 96 }, (_, i) => [
    x + r * Math.cos((i * tau) / 96),
    y + r * Math.sin((i * tau) / 96),
  ])
  plate(points, z, 0.49, 'cbDisk', 0, holes)
  for (const s of sides)
    for (const a of [r - 0.19, hole + 0.09]) ring(x, y, z + 0.244 * s, a, 0.035, 'cbLight', [0, 0, 0], 78)
}
export function frontWheel() {
  wheel(true)
  const [x, y] = front
  for (const s of sides) {
    const step = s > 0 ? 25 : 24
    piece(step, s > 0 ? 'C13' : 'C14', 'インナーディスク・' + side(s), 'satin silver', [2, 0, 0, 11 * s], () => {
      hub(x, y, s * 5.45, 2.32, 1.46, 'satin', 0.89)
      hub(x, y, s * 5.97, 4.17, 0.49, 'satin', 0.89)
      hub(x, y, s * 5.97, 10.33, 0.51, 'satin', 9.45)
      for (let i = 0; i < 10; i++) {
        const a = (tau * i) / 10
        group([x, y, s * 5.98], [0, 0, a], () => {
          plate(
            [
              [3.2, -1.4],
              [5.1, -0.69],
              [9.5, -2.2],
              [9.73, -0.96],
              [4.8, 0.7],
              [3.1, 1.37],
            ],
            0,
            0.52,
            'satin',
            0.04
          )
          disc(9.64, 0, 0, 0.68, 0.68, 'gun')
          hex(9.64, 0, 0.49 * s, 0.38, 'silver')
          if (i % 2) hex(3.4, 0, s * 0.39, 0.36)
        })
      }
    })
    piece(step, s > 0 ? 'B7' : 'B6', 'フロントディスク・' + side(s), 'cbSpark silver', [3, 0, 0, 18 * s], () =>
      rotor(x, y, s * 6.53, 13, 10.69, s)
    )
  }
}
export function rearWheel() {
  wheel(false)
  const [x, y] = rear
  piece(11, 'B5', 'リヤディスク', 'cbSpark satin', [2, 0, 0, -11], () => {
    rotor(x, y, -7.55, 10, 6.84, -1)
    hub(x, y, -7.55, 7.01, 0.51, 'satin', 6.21)
    hub(x, y, -7.21, 3.74, 0.82, 'satin', 0.94)
    for (let i = 0; i < 5; i++)
      group([x, y, -7.5], [0, 0, (tau * i) / 5], () => {
        plate(
          [
            [2.3, -0.8],
            [6.44, -2.15],
            [6.78, 0.32],
            [2.53, 1.1],
          ],
          0,
          0.53,
          'satin',
          0
        )
        hex(3, 0, -0.44, 0.41)
      })
  })
  piece(
    11,
    'B2',
    'リヤブレーキキャリパー外側',
    'cbGrey silver',
    [4, 0, 0, -17],
    () => {
      plate(
        [
          [49.4, 34.3],
          [52.9, 31.98],
          [57.18, 32.22],
          [58, 36.5],
          [53, 38.44],
          [50.47, 37.69],
        ],
        -9.06,
        2.08,
        'cbGrey',
        0.11
      )
      disc(53.32, 35.23, -10.21, 1.22, 0.45, 'gun')
      for (const i of [51.25, 55.8]) hex(i, 35.54, -10.34, 0.43)
      box([54, 37.53, -7.84], [4.1, 1.27, 2.18], 'cbGrey', 0.24)
      mark([53.56, 34.25, -10.51], 3.95, 0.8, 'NISSIN', pi)
    },
    [34]
  )
  piece(11, 'B39', 'リヤブレーキキャリパー内側', 'cbGrey silver', [3, 0, 3, 0], () => {
    plate(
      [
        [51, 34.2],
        [56.86, 33.5],
        [56.9, 37.39],
        [52.02, 37.56],
      ],
      -5.85,
      1.59,
      'cbGrey',
      0.055
    )
  })
  piece(11, 'Va', 'リヤブレーキホース a（20 mm）', '', [5, 0, 0, -22], () => {
    tube(
      [
        [49.79, 36.54, -9.42],
        [45.2, 36, -9.42],
        [39.3, 34.2, -9.44],
        [31.6, 33, -9.44],
      ],
      0.29,
      'flat'
    )
  })
}
