import {
  bar,
  box,
  disc,
  bush,
  hub,
  plate,
  group,
  ring,
  add,
  disk,
  pipe,
  stamp,
  lr,
  line,
  front,
  pi,
  sides,
  slope,
  forkX,
  print,
  label,
  flex,
  turn,
  rod,
} from './parts.js'

const fork = (y, z = 0, offset = 0) => [forkX(y) + offset, y, z]
const stem = (y) => fork(y, 0, 5.99)
const leg = 9.02
const slide = (n, d) => [n, d * slope, d, 0]
export function indicator(s, back = false) {
  const d = back ? 1 : -1
  const x = back ? 55.18 : -34.67,
    y = back ? 72.24 : 85.77,
    z = s * (back ? 11.66 : 14.43)
  const n = back ? 27 : 18
  add(
    n,
    back ? (s > 0 ? 'C16' : 'C17') : s > 0 ? 'C18' : 'C19',
    (back ? 'リヤ' : 'フロント') + 'ウインカーステー・' + lr(s),
    'satin xlPlate',
    back ? [5, 0, 0, 18 * s] : [3, 0, 0, 15 * s],
    () => {
      box([x, y, z], [1.68, 3.04, 4.21], 'satin', 0.8)
      box([x + d * 0.86, y, z], [0.18, 2.43, 3.54], 'xlPlate', 0.08)
      const pts = back
        ? [
            [x - 1.2, y + 1.23, z - s * 1.62],
            [x - 1.2, y, z],
            [x, y, z],
          ]
        : [
            [x + 2.48, y, s * 10.11],
            [x + 2.26, y, s * 11.21],
            [x + 0.42, y, z],
          ]
      for (let j = 1; j < pts.length; j++) rod(pts[j - 1], pts[j], 0.96, 1.41, 'satin', 0.23)
    }
  )
  add(
    n,
    'V1',
    (back ? 'リヤ' : 'フロント') + 'ウインカーレンズ・' + lr(s),
    'signal satin',
    back ? [6, 15, 0, s * 11] : [4, -17, 0, 0],
    () => {
      box([x + d * 1.89, y, z], [1.67, 3.02, 4.14], 'signal', 0.67)
      for (let k = -3; k <= 3; k++)
        bar([x + d * 2.71, y - 0.97, z + k * 0.39], [x + d * 2.71, y + 0.97, z + k * 0.39], 0.058, 'signal', 0.058, 8)
      for (const t of sides)
        bar([x + d * 2.66, y, z + t * 1.49], [x + d * 2.76, y, z + t * 1.49], 0.19, 'satin', 0.19, 10)
    },
    [],
    { ...turn(s), source: [x + 2.72 * d, y, z] }
  )
}

export function steering() {
  add(
    18,
    'C11',
    'トップブリッジ',
    'satin xlPlate',
    null,
    () => {
      bush(stem(84), stem(86.94), 2.61, 1.05, 'satin')
      for (const s of sides) {
        const z = leg * s
        bar(fork(84.72, z), fork(87.46, z), 2.38, 'satin')
        bar(fork(87.46, z), fork(88.21, z), 1.83, 'xlPlate', 1.66, 8)
        rod(fork(85.62, z), fork(85.62, 1.96 * s, 5.27), 3.43, 2.21, 'satin', 0.38)
        box([-26.02, 87.61, 4.51 * s], [3.47, 2.87, 2.69], 'satin', 0.48)
      }
      stamp([-26.02, 87.83, 5.94], 2.64, 0.8, 'HISS')
    },
    [16, 17]
  )
  add(18, 'C10', 'イグニッションスイッチ', 'satin', [1, 0, 14, 0], () => {
    bar([-27.94, 89.15, 6.06], [-27.94, 89.89, 6.06], 0.91, 'satin')
    bar([-27.94, 89.88, 6.06], [-27.94, 90.12, 6.06], 0.79, 'steel')
    box([-27.94, 90.14, 6.06], [1.41, 0.17, 0.23], 'flat')
  })
  add(18, 'A31', '上側ブレーキホースガイド', 'xlGrey xlPlate', [2, 0, 0, 14], () => {
    bush([-30.14, 86.87, 12.36], [-30.14, 87.61, 12.36], 1.01, 0.54, 'xlGrey')
    disk(-30.14, 87.24, 13.37, 1, 0.36)
  })
  for (const s of sides) indicator(s)

  add(19, 'J22', 'ステアリングステムとインナーチューブ', 'xlPlate', [1, -19, -12, 0], () => {
    for (const s of sides) {
      const z = s * leg
      bar(fork(70.03, z), fork(83.96, z), 1.63, 'bikeChrome')
      bar(fork(70.33, z), fork(73.44, z), 2.34, 'xlPlate')
      box([forkX(71.73) - 1.23, 71.79, z], [1.76, 3.41, 2.21], 'xlPlate', 0.37, [0, 0, -0.45])
      for (const y of [70.73, 72.36]) disk(forkX(y) - 2.16, y, z + s * 1.26, s, 0.39)
      rod(fork(72.03, z), fork(72.03, s * 2, 5.54), 2.91, 2.22, 'xlPlate', 0.28)
    }
    bush(stem(71.06), stem(74.45), 2.59, 1.03, 'xlPlate')
  })
  add(19, 'J20', 'ボトムブリッジ前板', 'xlPlate', [2, -19, 0, 0], () => {
    box([-39.47, 71.36, 0], [1.87, 2.18, 14.46], 'xlPlate', 0.36, [0, 0, -0.47])
    for (const s of sides) bar([-40.16, 70.98, s * 4.37], [-40.81, 70.98, s * 4.37], 0.69, 'steel', 0.69, 6)
  })
  add(19, 'A30', '下側ブレーキホースガイド', 'xlGrey xlPlate', [3, 0, 0, 16], () => {
    bush(fork(71.61, 12.33, -1.41), fork(72.41, 12.33, -1.41), 1.01, 0.57, 'xlGrey')
  })
  add(19, 'C46', 'ヘッドライトガードとホーン', 'satin xlPlate', [4, -24, 0, 0], () => {
    for (const s of sides)
      line(
        [
          [-38.9, 72.84, s * 5.82],
          [-39.11, 74.72, s * 5.82],
          [-40.12, 75.76, s * 5.82],
        ],
        0.51,
        'satin'
      )
    disc(-40.16, 75.81, 0, 0.52, 11.84, 'satin')
    bar([-40.18, 76.69, 0], [-37.54, 76.69, 0], 2.44, 'satin')
    for (const r of [1.61, 2.14]) ring(-40.19, 76.69, 0, r, 0.13, 'steel', [0, pi / 2, 0])
  })
  add(19, 'UB2', 'ステアリングステムねじ 17 mm', '', slide(6, 19), () => {
    bar(stem(71.96), stem(87.13), 0.69, 'steel')
    bar(stem(87.13), stem(87.82), 1.41, 'steel')
  })
  add(19, 'J40', 'ステムナット', 'xlPlate satin', slide(7, 28), () => {
    bar(stem(87.96), stem(88.72), 1.46, 'xlPlate', 1.46, 6)
    bar(stem(88.69), stem(88.79), 0.81, 'satin')
  })
}

function speedometer() {
  const face = print(512, 252, (c, w, h) => {
    c.fillStyle = '#131418'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.fillStyle = '#f6f5eb'
    c.font = 'bold 21px Arial'
    c.fillText('km/h', 123, 183)
    c.fillText('01847', 123, 211)
    c.save()
    c.translate(122, 129)
    for (let j = 0; j <= 28; j++) {
      c.save()
      c.rotate((j / 28 - 0.5) * 4.22)
      c.fillStyle = j < 18 ? 'white' : '#e88b76'
      c.fillRect(-1.6, -110, 3.2, j % 4 ? 9 : 16)
      if (j % 4 === 0) c.fillText(j * 5, 0, -75)
      c.restore()
    }
    c.rotate(-2.08)
    c.fillStyle = '#ed492d'
    c.fillRect(-3, -99, 6, 104)
    c.restore()
    for (const [j, color] of ['#278d9d', '#55a759', '#e68031'].entries()) {
      c.fillStyle = color
      c.fillRect(254 + 79 * j, 35, 74, 63)
      c.fillStyle = '#fff'
      c.font = 'bold 30px Arial'
      c.fillText(['D', 'N', '↔'][j], 291 + 79 * j, 79)
    }
  })
  group([-32.07, 90.83, 0], [0, 0, -0.49], () => {
    box([0, 0, 0], [5.34, 3.66, 12.61], 'satin', 0.48)
    box([0, 1.75, 2.84], [6.83, 0.72, 6.63], 'flat', 0.27)
    label([0, 2.18, 0], 12.19, 6.39, face, pi / 2, 0, -pi / 2)
  })
  for (const s of sides) rod([-31.16, 89.31, 5.53 * s], [-29.73, 87.82, 6.62 * s], 1.26, 1.33, 'satin')
}

export function forkAssembly() {
  const { x, y } = front
  add(21, 'C49', 'スピードメーターとインジケーター', 'satin', [1, -11, 17, 0], speedometer, [20, 22, 30])
  add(21, 'A4', 'フロントフェンダー', 'xlWhite', [2, -16, -26, 0], () => {
    flex(
      [
        [-80.73, 60.81, 4.84],
        [-78.23, 63.21, 6.11],
        [-74.14, 66.18, 6.74],
        [-69.68, 68.55, 6.88],
        [-65, 70.07, 6.86],
        [-59.31, 71.09, 6.72],
        [-54, 71.17, 6.62],
        [-48.93, 70.76, 6.23],
        [-43.45, 69.57, 5.94],
        [-39, 69.12, 5.85],
        [-36, 68.72, 5.84],
        [-33, 66.87, 5.94],
        [-30, 62.81, 6.31],
        [-28.53, 57.87, 6.54],
        [-27.81, 52.35, 6.52],
      ],
      0.82,
      'xlWhite',
      1.87
    )
    for (const s of sides) bar([-38.43, 68.01, s * 3.81], [-38.71, 69.92, s * 3.81], 0.74, 'xlWhite')
  })
  for (const s of sides)
    add(
      21,
      s > 0 ? 'J8' : 'J7',
      lr(s) + 'フロントフォークとブーツ',
      'xlPlate xlBlue satin',
      [5, 0, 0, s * 22],
      () => {
        const z = s * leg
        const at = (y) => fork(y, z)
        bar(at(19.62), at(43.48), 1.71, 'xlPlate')
        bar(at(41.12), at(44.18), 2.02, 'xlPlate')
        bar(at(41.11), at(41.76), 2.09, 'satin')
        bar(at(44.18), at(69.34), 2.07, 'xlBlue')
        for (let j = 0; j < 26; j++) {
          let t = 44.51 + j * 0.946
          bar(at(t), at(t + 0.34), 2.19, 'xlBlue', 2.84, 20)
          bar(at(t + 0.34), at(t + 0.69), 2.84, 'xlBlue', 2.19, 20)
        }
        const pts = [
          [x - 1.66, y - 0.86],
          [x - 1.41, y + 0.91],
          [x - 0.21, y + 1.62],
          [x + 3.52, y + 1.49],
          [x + 2.67, y - 1.33],
          [x - 0.4, y - 1.52],
        ]
        plate(pts, z, 3.11, 'xlPlate', 0.09, [[x, y, 1.03]])
        hub(x, y, s * 10.71, 1.34, 0.29, 'steel', 0.92)
        for (const a of [26.37, 31.61]) disk(forkX(a), a, z + s * 1.71, s, 0.49)
        stamp([forkX(35.91), 35.91, z + s * 1.81], 10.62, 1.25, 'SHOWA  SHOWA', s, 1.102)
        box([forkX(44.06), 44.06, z + s * 1.99], [0.24, 1.96, 0.11], 'xlBlue', 0, [0, 0, -0.47])
      },
      [12, 19, 37]
    )
  add(21, 'C38', 'スピードメーターギヤ', 'satin', [5, 0, 0, -22], () => {
    hub(x, y, -6.11, 2.42, 2.08, 'satin', 0.94)
    bar([x, y + 1.76, -6.21], [x - 1.22, y + 3.21, -6.21], 0.66, 'satin')
  })
  add(21, 'J30', 'フロントキャリパー', 'xlPlate satin', [6, 0, 0, 32], () => {
    box([-52.12, 29.27, 8.74], [3.51, 6.82, 2.24], 'xlPlate', 0.91, [0, 0, -0.11])
    for (const a of [28.16, 30.74]) {
      disc(-52.12, a, 9.79, 1.24, 0.78, 'steel')
      disk(-52.12, a, 10.25, 1, 0.53)
    }
    rod([-53.41, 31.71, 8.84], [-54.11, 32.13, 8.84], 1.41, 1.27, 'xlPlate')
  })
  add(21, 'J31', 'フロントパッド', 'xlPlate satin', [6, 0, 0, 32], () => {
    box([-52.18, 29.51, 6.72], [3.52, 5.63, 1.31], 'satin', 0.45, [0, 0, -0.11])
  })
  add(21, 'C12', 'キャリパーのブリーダー', 'satin xlPlate', [6, 0, 0, 32], () => {
    bar([-51.76, 32.91, 8.61], [-51.37, 34.66, 8.61], 0.57, 'satin')
  })
  add(21, 'UB2', '前車軸ねじ 17 mm', '', [8, 0, 0, -32], () => {
    disc(x, y, 0, 0.66, 17, 'steel')
    hub(x, y, -11.34, 1.51, 0.78, 'xlPlate', 0.36)
    disc(x, y, -9.71, 0.74, 2.62, 'steel')
    box([x, y, -11.73], [1.41, 0.28, 0.08], 'gun')
  })
  pipe(
    'N',
    21,
    17,
    'メーターケーブル下部',
    [9, 0, 0, -24],
    [
      [x - 1.44, y + 3.43, -6.62],
      [-63.72, 36.43, -6.91],
      [-60.81, 41.29, -7.77],
      [-55.16, 44.31, -12.01],
    ]
  )
  pipe(
    'O',
    21,
    67,
    'メーターケーブル上部',
    [10, 0, 0, -28],
    [
      [-54.94, 44.51, -12.06],
      [-49.84, 47.4, -13.42],
      [-41.14, 55.44, -12.11],
      [-38, 68.18, -12.19],
      [-34.31, 80.17, -12.62],
      [-30.26, 86.06, -12.91],
      [-30.71, 89.87, -9.31],
      [-31.34, 90.82, -6.61],
    ]
  )
}
