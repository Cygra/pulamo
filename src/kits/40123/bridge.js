import { box, ring, patch, sides, pi, plate } from '../../model/tools.js'
import { side, up, out, piece, post, pipe, rod, rail, ladder } from './parts.js'

// 舟艇は片舷ずつ手前で組み、工程 20 と 21 でダビットごとに収める。
export function boats() {
  for (const s of sides)
    for (const aft of [false, true]) {
      const x = aft ? 39 : 6,
        z = s * (aft ? 18 : 16.95),
        y = aft ? 56.08 : 60.6
      const l = aft ? 12.1 : 12.86,
        w = aft ? 3.07 : 3.45
      const powered = s === -1 && !aft
      const unit = { unit: s > 0 ? 'port' : 'starboard' }
      const ids = aft ? (s > 0 ? ['M1', 'M3'] : ['M34', 'M33']) : s > 0 ? ['M30', 'M29'] : ['M31', 'M2']
      const suffix = side(s) + (aft ? '後部' : '前部') + (powered ? '内火艇' : '救命艇')
      function profile(u) {
        const t = u * 2 - 1
        return [x + t * l, w * (0.02 + 0.98 * (1 - Math.abs(t) ** 2.6) ** 0.63), t * t]
      }
      function line(u, v) {
        const [q, r, h] = profile(u),
          a = (v - 0.5) * pi
        return [q, y + 3.8 - 3.78 * Math.cos(a) * (1 - h * 0.42), z + r * Math.sin(a)]
      }
      const strake = (v, r, c) =>
        pipe(
          Array.from({ length: 27 }, (_, i) => line(i / 26, v)),
          r,
          c,
          6
        )
      // 内火艇だけ左右の外板を貼り合わせる。底面は母船と同じ B 色。
      if (powered)
        for (const half of sides) {
          const inner = half === 1
          piece(
            6,
            inner ? 'M32' : ids[0],
            suffix + (inner ? ' 左外板' : ' 右外板'),
            inner ? out(1, 4) : up(1, 2),
            () => {
              const strip = (a, b, c) => patch(40, 6, (u, v) => line(u, 0.5 + half * (a + (b - a) * v)), c)
              strip(0.004, 0.25, 'sKeel')
              strip(0.25, 0.5, 'sWhite')
              for (const v of [0.31, 0.38, 0.44]) strake(0.5 + half * v, 0.052, 'sPale')
              strake(inner ? 1 : 0, 0.066, 'sBlack')
            },
            [],
            unit
          )
        }
      else
        piece(
          6,
          ids[0],
          suffix + ' 船体',
          up(1, 2),
          () => {
            patch(40, 14, line, 'sWhite')
            for (const v of [0.08, 0.16, 0.26, 0.74, 0.84, 0.92]) strake(v, 0.05, 'sPale')
            for (const v of [0, 1]) strake(v, 0.062, 'sWhite')
          },
          [],
          unit
        )
      piece(
        6,
        ids[1],
        suffix + (powered ? ' 甲板' : ' 覆い'),
        up(2, 8),
        () => {
          patch(
            40,
            6,
            (u, v) => {
              const [q, r] = profile(u)
              return [q, y + 3.92 + Math.sin(v * pi) * 0.44, z + r * (v * 2 - 1)]
            },
            powered ? 'sFrame' : 'sPale'
          )
          if (powered) {
            box([x + 0.68, y + 5.08, z], [7.64, 1.56, 4.78], 'sFrame', 0.34)
            for (const a of sides)
              for (let j = -1; j <= 1; j++)
                box([x + 0.68 + j * 1.98, y + 5.08, z + a * 2.38], [1.62, 0.7, 0.08], 'sGlass')
            box([x + 0.68, y + 5.92, z], [8, 0.22, 4.96], 'sWood', 0.09)
            ring(x - 7.82, y + 4.4, z, 0.74, 0.18, 'sWood', [pi / 2, 0, 0], 20)
          } else
            for (let j = 1; j <= 14; j++) {
              const [q, r] = profile(j / 15)
              pipe(
                [
                  [q, y + 3.93, z - r],
                  [q, y + 4.36, z],
                  [q, y + 3.93, z + r],
                ],
                0.057,
                'sCanvas'
              )
            }
        },
        s > 0 ? (aft ? [56] : [68]) : aft ? [55] : [67],
        unit
      )
      if (powered) {
        piece(
          6,
          'M14',
          '内火艇 舵輪',
          up(3, 13),
          () => {
            post(x - 5.5, y + 4.44, z, 1.44, 0.15, 'sFrame')
            ring(x - 5.5, y + 5.98, z, 0.55, 0.092, 'sFrame', [0, pi / 2, 0], 14)
          },
          [],
          unit
        )
      } else {
        piece(
          6,
          aft ? (s > 0 ? 'M13' : 'M16') : 'M17',
          suffix + ' 舵',
          up(2, 8),
          () => {
            plate(
              [
                [x + l + 0.14, y + 3.83],
                [x + l + 0.57, y + 3.83],
                [x + l + 1, y + 2.01],
                [x + l + 0.17, y + 1.64],
              ],
              z,
              0.23,
              'sWhite',
              0
            )
          },
          [],
          unit
        )
      }
    }
}
function weatherDeck(s) {
  const z = s * 22
  box([-20, 66.25, z], [2.45, 0.39, 0.7], 'sWhite')
  post(-20, 66.46, z, 1.24, 0.41, s > 0 ? 'sPort' : 'sStbd')
  post(-20, 67.71, z, 0.21, 0.48, 'sBlack')
}
export function bridge() {
  piece(
    7,
    'V1',
    '船橋前面',
    up(1, 3),
    () => {
      box([-22.45, 57.42, 0], [0.52, 4.76, 32.6], 'sWhite')
      for (let j = -7; j <= 7; j++) {
        const z = j * 2.07
        box([-22.74, 58.2, z], [0.13, 1.48, 1.58], 'sFrame')
        box([-22.86, 58.2, z], [0.12, 1.24, 1.33], 'sGlass')
      }
    },
    [19, 20]
  )
  piece(7, 'C28', '船橋後壁', up(1, 3), () => box([-12.2, 57.41, 0], [0.61, 4.78, 30], 'sWhite'))
  for (const s of sides) {
    const t = side(s)
    piece(
      7,
      s > 0 ? 'V4' : 'V5',
      t + ' 船橋外壁',
      up(1, 3),
      () => {
        box([-17.22, 57.41, s * 16.03], [9.74, 4.78, 0.39], 'sWhite')
        for (let j = 0; j <= 4; j++) box([-20.92 + 1.8 * j, 58.02, 16.28 * s], [1.29, 1.57, 0.15], 'sGlass')
        rod([-23, 54.97, s * 12], [-23, 54.97, s * 16], 0.126, 'sWhite')
      },
      [s > 0 ? 21 : 22]
    )
    piece(7, s > 0 ? 'E10' : 'E11', t + ' 船橋下支柱', up(1, 3), () =>
      box([-17.21, 57.44, s * 5.5], [9.18, 4.71, 0.48], 'sInterior')
    )
    piece(7, s > 0 ? 'A16' : 'A17', t + ' 船橋昇降はしご', up(1, 3), () => {
      for (let j = 0; j < 7; j++) box([-14.8, 55.61 + j * 0.66, s * (9 + j * 0.32)], [2.2, 0.37, 0.46], 'sFrame')
    })
  }
  piece(7, 'E18', '船橋甲板', up(2, 13), () => {
    box([-17.55, 60.17, 0], [12.63, 0.58, 44.3], 'sWhite')
    box([-17.55, 60.48, 0], [12.4, 0.07, 43.9], 'sWood')
    for (const s of sides)
      for (const x of [-22, -13])
        pipe(
          [
            [x, 60.05, s * 21.88],
            [x, 57.71, s * 16.64],
          ],
          0.25,
          'sWhite'
        )
  })
  for (const s of sides) {
    piece(7, s > 0 ? 'A23' : 'A24', side(s) + ' 船橋舷壁', up(3, 21), () =>
      box([-17.48, 61.2, s * 21.95], [12.34, 1.23, 0.39], 'sWhite')
    )
    piece(
      7,
      s > 0 ? 'T1' : 'T2',
      side(s) + ' 見張り窓',
      up(3, 21),
      () => {
        box([-12.14, 62.83, s * 19], [1.21, 4.51, 4.9], 'sWhite')
        box([-12.14, 63.74, s * 21.5], [0.96, 1.33, 0.13], 'sGlass')
      },
      [16]
    )
    piece(
      8,
      s > 0 ? 'V2' : 'V3',
      side(s) + ' 操舵室',
      up(1),
      () => {
        box([-22.95, 62.94, s * 10.8], [0.76, 4.72, 21.54], 'sWhite')
        for (let j = 0; j < 10; j++) {
          const z = s * (1.06 + j * 2.146)
          box([-23.37, 63.38, z], [0.14, 2.06, 1.91], 'sFrame')
          box([-23.47, 63.38, z], [0.12, 1.7, 1.57], 'sGlass')
        }
        box([-18.2, 62.9, s * 16], [8.75, 4.62, 0.63], 'sWhite')
        for (let j = 0; j < 4; j++) box([-21.4 + 2.04 * j, 63.4, s * 16.34], [1.73, 1.74, 0.08], 'sGlass')
      },
      s === 1 ? [17, 18] : [21]
    )
    piece(8, s > 0 ? 'A25' : 'A26', side(s) + ' 操舵室背面', up(1), () =>
      box([-12.35, 62.96, s * 8.03], [0.78, 4.72, 15.93], 'sWhite')
    )
    piece(8, s > 0 ? 'E12' : 'E13', side(s) + ' 船橋庇', up(3), () => {
      box([-17.65, 65.87, s * 21.41], [12, 1.04, 0.25], 'sWhite')
      weatherDeck(s)
    })
    piece(8, s > 0 ? 'E1' : 'E2', side(s) + ' 信号灯', up(3), () => {
      post(-17.5, 66.1, s * 16.58, 1.63, 0.34, 'sGreen')
      rod([-17.87, 67.74, s * 16.58], [-17.17, 67.74, s * 16.58], 0.74, 'sBlack')
      rod([-17.96, 67.74, s * 16.58], [-17.87, 67.74, s * 16.58], 0.58, 'sSilver')
    })
    piece(8, s > 0 ? 'MA87' : 'MA88', side(s) + ' 羅針艦橋手すり', up(4), () =>
      rail([
        [-11.67, 66.14, s * 20.85],
        [-11.67, 66.14, s * 11.22],
        [-14, 66.14, s * 11.22],
      ])
    )
    piece(8, s > 0 ? 'MA70' : 'MA72', side(s) + ' 船橋脇手すり', up(4), () =>
      rail([
        [-23.42, 66.18, s * 20.72],
        [-12, 66.18, s * 20.72],
      ])
    )
  }
  piece(8, 'E21', '羅針艦橋甲板', up(2, 13), () => {
    box([-17.62, 65.7, 0], [12.23, 0.61, 42.31], 'sWhite')
    box([-17.62, 66.026, 0], [12.1, 0.07, 42.08], 'sWood')
  })
  piece(8, 'E17', '羅針艦橋正面ブルワーク', up(3), () => box([-23.93, 66.32, 0], [0.29, 1.67, 42.43], 'sWhite'))
  piece(8, 'MA69', '羅針艦橋正面手すり', up(4), () =>
    rail(
      [
        [-23.86, 67.22, -21],
        [-23.86, 67.22, 21],
      ],
      2.04,
      2.58
    )
  )

  piece(8, 'C32', '旗喉灯', up(3), () => post(-12.45, 66.15, -9.35, 2.41, 0.54))
}

function radar() {
  for (const s of sides) {
    piece(9, s > 0 ? 'A34' : 'A38', side(s) + ' レーダー塔', out(1, s * 4), () => {
      for (const t of sides) {
        const a = [-16 + t * 3.12, 66.33, s * 3.26],
          b = [-16 + t * 1.7, 82.35, s * 1.89]
        rod(a, b, 0.42, 'sWhite', 0.31)
        post(a[0], 66.16, a[2], 1.14, 0.51)
      }
      box([-16, 81.08, s * 1.9], [3.65, 4.94, 0.4], 'sWhite')
      for (let i = 0; i < 2; i++)
        rod([-18.64, 71 + i * 5, s * (2.8 - 0.4 * i)], [-13.36, 71 + i * 5, s * (2.8 - 0.4 * i)], 0.23)
      box([-16, 81.01, s * 2.12], [2.8, 0.41, 0.16], 'sPale')
    })
  }
  piece(9, 'A37', 'レーダー架台', up(2), () => {
    box([-16, 83.88, 0], [4.34, 0.53, 4.35], 'sWhite')
    post(-16, 84.18, 0, 1.98, 0.58, 'sSteel')
  })
  piece(9, 'MA60', '観測用レーダー台枠', up(3), () => {
    rail(
      [
        [-18.09, 84.23, -2],
        [-13.9, 84.23, -2],
        [-13.9, 84.23, 2],
        [-18.09, 84.23, 2],
      ],
      1.31,
      2,
      2
    )
  })
  piece(9, 'MA36', '観測用レーダー反射網', up(5), () => {
    for (let j = -9; j <= 9; j++) {
      const z = j * 0.68
      rod([-16.15 - 0.057 * z * z, 87.5, z], [-15.87 - 0.057 * z * z, 89.38, z], 0.057, 'sBrass')
    }
    for (let i = 0; i < 5; i++)
      pipe(
        Array.from({ length: 19 }, (_, k) => [
          -16.15 + 0.07 * i - 0.057 * (k - 9) ** 2 * 0.68 ** 2,
          87.5 + i * 0.47,
          (k - 9) * 0.68,
        ]),
        0.06,
        'sBrass',
        5
      )
  })
  piece(9, 'MA47', '反射網支持材', up(4), () => {
    for (const s of sides) rod([-16, 86.33, 0], [-16.97, 87.28, s * 4.07], 0.106, 'sBrass')
  })
  piece(9, 'M27', '探照灯架台', up(0.4, 2), () => post(-16, 70.55, 0, 0.39, 2.39))
  piece(9, 'M21', '探照灯', up(0.6, 4), () => {
    post(-16, 71, 0, 1.48, 0.53, 'sGreen')
    rod([-17, 72.42, 0], [-15.12, 72.42, 0], 0.95, 'sBlack')
    rod([-17.16, 72.42, 0], [-17, 72.42, 0], 0.78, 'sSilver')
  })
  piece(9, 'MA137', '探照灯手すり', up(0.8, 5.75), () =>
    rail(
      Array.from({ length: 13 }, (_, i) => [-16 + 2.05 * Math.cos((i * pi) / 6), 71, 2.05 * Math.sin((i * pi) / 6)]),
      1.61,
      2.5,
      2
    )
  )
  piece(9, 'MA25', '観測塔はしご', out(4, 8), () => ladder(-16, 66.3, 3.13, 17.2, true))
  const x = -20.61,
    z = -8.1
  piece(9, 'C22', '航海用レーダー支柱', up(1), () => post(x, 66.14, z, 20.82, 0.48, 'sWhite', 0.34))
  piece(9, 'G15', '航海用レーダー台', up(2), () => post(x, 87.02, z, 0.39, 2.02))
  piece(9, 'A4', '航海用レーダー基部', up(3), () => post(x, 87.53, z, 1.25, 0.47))
  piece(9, 'MA30', '航海用レーダー手すり', up(4), () =>
    rail(
      Array.from({ length: 13 }, (_, i) => [x + 1.9 * Math.cos((i * pi) / 6), 87.5, z + 1.9 * Math.sin((i * pi) / 6)]),
      1.21,
      2.1,
      2
    )
  )
  piece(9, 'MA38', '航海用レーダー空中線', up(5), () => box([x, 89.33, z], [0.18, 0.95, 5.43], 'sBrass'))
  piece(9, 'G12', '支柱の横桁', out(1, 7), () => {
    for (const y of [80.98, 82.91]) box([x, y, z + 2.15], [0.4, 0.45, 3.31], 'sWhite')
  })
  for (const [i, h] of [11.5, 23].entries())
    piece(9, 'UB1', '空中線 ' + h + ' mm', up(6), () => {
      post(x - 0.41, 87.48, z + (i ? 1.42 : -1.42), h, 0.086, 'sBrass')
    })
  piece(9, 'MA42', '航海用支柱はしご', out(2, -9), () => ladder(x, 66.16, z - 0.62, 20.6, true))
}
function funnel() {
  const x = 2.6
  for (const s of sides) {
    piece(
      10,
      s > 0 ? 'A30' : 'A31',
      side(s) + ' 煙突外筒',
      out(1, s * 9),
      () => {
        for (const [bottom, top, m] of [
          [55.62, 67.72, 'sWhite'],
          [67.72, 74.6, 'sBlue'],
          [74.6, 75.75, 'sWhite'],
          [75.75, 79.12, 'sBlack'],
        ]) {
          patch(
            32,
            1,
            (u, v) => [x + 5.78 * Math.cos(u * pi), bottom + v * (top - bottom), s * (0.024 + 4.12 * Math.sin(u * pi))],
            m
          )
        }
        rod([x + 5.9, 55.71, s * 0.73], [x + 5.9, 75, s * 0.73], 0.42)
      },
      [72]
    )
    piece(
      10,
      'MA130',
      side(s) + ' 煙突の紋章',
      out(2, s * 12),
      () => {
        const shape = Array.from({ length: 16 }, (_, i) => [
          x + (i % 2 ? 1.12 : 2.56) * Math.cos((i * pi) / 8),
          71.09 + (i % 2 ? 1.12 : 2.56) * Math.sin((i * pi) / 8),
        ])
        plate(shape, s * 4.29, 0.089, 'sWhite', 0)
        ring(x, 71.09, s * 4.36, 0.74, 0.18, 'sSilver', [0, 0, 0], 18)
      },
      [11]
    )
    piece(10, s > 0 ? 'MA26' : 'MA27', side(s) + ' 煙突はしご', out(3, s * 16), () =>
      ladder(6.36, 55.77, s * 3.62, 20.26, true, 0.84)
    )
  }
  piece(10, 'A35', '煙突上蓋', up(4), () => {
    post(x, 79.18, 0, 0.31, 4.1, 'sBlack', 4.1, 48).scale.x = 1.416
    for (const s of sides) ring(x + s * 2.42, 79.59, 0, 1.68, 0.12, 'sSteel', [pi / 2, 0, 0], 24)
  })
  piece(10, 'C21', '煙道口', up(5), () => {
    for (const s of sides) post(x + s * 2.42, 79.55, 0, 0.22, 1.46, 'sBlack', 1.46, 24)
    box([x, 79.82, 0], [3.7, 0.09, 0.47], 'sBlack')
  })
  for (const s of sides)
    piece(
      10,
      s > 0 ? 'E19' : 'E20',
      '通風機室 ' + (s > 0 ? '前' : '後'),
      up(1, 4),
      () => {
        box([13.68 - s * 1.31, 57.42, 0], [2.49, 3.61, 9.08], 'sWhite')
        box([13.68 - s * 1.31, 59.31, 0], [2.51, 0.18, 9.12], 'sCanvas')
        for (const t of sides) box([13.68 - s * 2.58, 58.35, t * 2.76], [0.13, 1.26, 1.6], 'sRed')
      },
      [],
      { unit: 'vent' }
    )
}
function gate() {
  piece(11, 'C9', '後部門型マスト', up(1), () => {
    for (const s of sides) {
      post(35, 55.67, s * 11.5, 12.7, 0.93)
      post(35, 68.37, s * 11.5, 15.1, 0.84, 'sBlack', 0.6)
      post(35, 83.47, s * 11.5, 9.22, 0.43, 'sBlack', 0.22)
      rod([35, 81.62, s * 11.5], [35, 83.2, s * 17.68], 0.28, 'sBlack')
      rod([35, 83.2, s * 0.22], [35, 83.2, s * 17.75], 0.73, 'sBlack')
    }
    post(35, 83.29, 0, 16.26, 0.59, 'sBlack', 0.36)
  })
  for (const s of sides) {
    piece(11, s > 0 ? 'MA81' : 'MA82', side(s) + ' 後部マスト手すり', up(3), () =>
      rail(
        [
          [34.44, 84.06, s * 0.51],
          [34.44, 84.06, s * 17.63],
        ],
        2.25
      )
    )
    piece(11, s > 0 ? 'MA11' : 'MA12', side(s) + ' 後部アンテナ', out(2, s * 10), () => {
      for (let j = 0; j < 8; j++) rod([35, 85 + j, s * 12.04], [35, 85 + j, s * 12.94], 0.071, 'sBrass')
      post(35, 85, s * 12.12, 9.56, 0.08, 'sBrass')
    })
    piece(11, 'MA140', side(s) + ' 後部マストはしご', out(3, s * 7), () => ladder(36.09, 55.64, s * 11.5, 27.61))
    piece(11, 'K1', side(s) + ' 後部マスト滑車', up(2, 8), () => post(35, 84.02, s * 8.74, 1.2, 0.44, 'sSilver'))
  }
  piece(11, 'M7', '後部マスト灯', up(2), () => post(35, 84.03, 4.6, 1.57, 0.52))
  piece(11, 'MA97', '後部マストの籠', up(4), () => {
    const w = 1.39
    rail(
      [
        [35 - w, 99.68, -w],
        [35 + w, 99.68, -w],
        [35 + w, 99.68, w],
        [35 - w, 99.68, w],
        [35 - w, 99.68, -w],
      ],
      4.46,
      4,
      2
    )
    for (const s of sides) rod([35, 99.68, 0], [35 + s * w, 99.68, w], 0.084, 'sBrass')
    post(35, 99.68, 0, 5.7, 0.103, 'sBrass')
  })
}
export function towers() {
  radar()
  funnel()
  gate()
}
