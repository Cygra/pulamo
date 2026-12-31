import { box, ring, plate, patch, group, label, sides, spline, pi } from '../../model/tools.js'
import { piece, up, out, rod, post, pipe, floor, mark, panelText } from './parts.js'

// 実機の曲面をステーションごとの胴体断面で近似。機体ごとに左右の透明部品を貼り合わせる。
function fuselage(data, s, m, open) {
  const at = (u, v) => {
    const [x, y, w, r] = spline(data, u)
    const angle = v * pi
    return [x, y - r * Math.cos(angle), s * (0.028 + w * Math.sin(angle))]
  }
  if (open) {
    patch(64, 8, (u, v) => at(u, v * 0.41), m)
    patch(64, 4, (u, v) => at(u, 0.41 + v * 0.156), 'sWhite')
    patch(64, 9, (u, v) => at(u, 0.566 + v * 0.434), m)
  } else patch(52, 16, at, m)
  // 操縦室窓・ドア・サービスパネルは曲面の法線方向にわずかに浮かせる。
  return (u, v, pad = 0.036) => {
    const [x, y, z] = at(u, v)
    return [x, y - pad * Math.cos(pi * v), z + s * pad * Math.sin(pi * v)]
  }
}
function beaver() {
  const unit = { unit: 'beaver' }
  function part(code, name, move, create, marks = []) {
    piece(19, code, 'DHC-2 ' + name, move, create, marks, unit)
  }
  for (const s of sides) {
    const z = s * 4.25,
      n = s > 0 ? '左' : '右'
    part(s > 0 ? 'R17' : 'R18', n + 'フロート', out(1, s * 4), () => {
      const data = [
        [-54.62, 57.63, 0.09, 0.18],
        [-53, 57.49, 0.68, 0.7],
        [-50, 57.2, 1.1, 1.02],
        [-44, 57.19, 1.14, 1.05],
        [-38, 57.23, 1.02, 1.03],
        [-34.32, 57.29, 0.68, 0.72],
        [-33.51, 57.52, 0.12, 0.3],
      ]
      patch(
        32,
        16,
        (u, v) => {
          const [x, y, w, h] = spline(data, u)
          return [x, y + h * Math.sin(v * 2 * pi), z + w * Math.cos(v * 2 * pi)]
        },
        'sSilver'
      )
      box([-43, 57.18, z], [16, 0.062, 2.27], 'sPale')
    })
    part(s > 0 ? 'R7' : 'R6', n + 'フロート支柱', up(2, 3), () => {
      for (const x of [-48.41, -41.05]) {
        rod([x, 58.39, z], [x, 60.38, s * 1.08], 0.146, 'sSilver')
      }
      rod([-48.41, 58.39, z], [-41.05, 60.38, s * 1.08], 0.094, 'sSilver')
    })
    part(
      s > 0 ? 'R11' : 'R12',
      n + '胴体',
      [3, 0, 6, s * 8],
      () => {
        const skin = fuselage(
          [
            [-54.86, 62.34, 1.79, 1.72],
            [-52.09, 62.44, 1.84, 1.84],
            [-50.08, 62.69, 2.08, 2.19],
            [-45, 62.67, 2.04, 2.21],
            [-42, 62.82, 1.81, 1.93],
            [-36, 63, 1.07, 1.15],
            [-31, 63.08, 0.56, 0.63],
            [-29.24, 63.11, 0.08, 0.11],
          ],
          s,
          'sSilver',
          false
        )
        for (let i = 0; i < 4; i++)
          patch(5, 5, (u, v) => skin(0.276 + i * 0.071 + 0.058 * u, 0.455 + v * 0.212), 'sGlass')
        patch(6, 6, (u, v) => skin(0.182 + u * 0.079, 0.589 + v * 0.395), 'sGlass')
        patch(
          18,
          5,
          (u, v) => skin(0.622 + 0.027 * Math.cos(2 * pi * u) * v, 0.491 + Math.sin(2 * pi * u) * v * 0.228),
          mark('sRed', 19)
        )
        for (const u of [0.17, 0.267, 0.425, 0.733, 0.855])
          pipe(
            Array.from({ length: 14 }, (_, i) => skin(u, i / 13)),
            0.02,
            'sSteel',
            5
          )
        plate(
          [
            [-34, 63.5],
            [-32.2, 67.23],
            [-31.05, 67.89],
            [-30.21, 67.65],
            [-29.56, 63.04],
          ],
          s * 0.178,
          0.29,
          'sRed',
          0
        )
        label([-31.74, 64.92, 0.37 * s], 3.1, 1.11, mark(panelText('JA3111'), 19), s > 0 ? 0 : pi)
      },
      [s > 0 ? 48 : 49]
    )
    part('R8', n + '水平尾翼', out(4, s * 13), () => {
      floor(
        [
          [-33.81, s * 0.99],
          [-33.54, s * 6.13],
          [-32.21, s * 6.57],
          [-30.38, s * 6.31],
          [-30.36, s * 0.98],
        ],
        63.26,
        0.29,
        'sSilver'
      )
    })
    part('R13', n + '主翼支柱', out(5, s * 16), () => rod([-46.55, 61.6, s * 1.99], [-47.1, 65.06, s * 11.6], 0.132))
  }
  part('R1', 'フロート横材', up(1, 1.88), () => {
    for (const x of [-46.48, -40.82]) rod([x, 57.23, -2.94], [x, 57.23, 2.94], 0.13, 'sSilver')
    rod([-46.48, 57.23, 0], [-40.82, 57.23, 0], 0.07, 'sSilver')
  })
  part(
    'R10',
    '主翼',
    up(6, 21),
    () => {
      for (const s of sides) {
        for (const [a, b, m] of [
          [0, 11, 'sSilver'],
          [11, 20.42, 'sRed'],
        ]) {
          box([-47.28, 65.45, s * (a + b) * 0.5], [5.8, 0.51, b - a], m, 0.21)
        }
        for (let i = 0; i <= 18; i++) box([-47.21, 65.71, s * (0.93 + i)], [4.94, 0.026, 0.046], 'sPale')
        box([-45.42, 65.73, s * 9.9], [0.064, 0.026, 19.39], 'sSteel')
        const title = mark(panelText('JA3111'), 19)
        if (s === 1) label([-47.21, 65.77, s * 15.8], 8.6, 3.14, title).rotation.set(-pi / 2, 0, -pi / 2)
        else {
          box([-47.28, 65.77, -15.49], [4.25, 0.04, 4.9], 'sWhite')
          post(-47.28, 65.8, -15.49, 0.04, 1.62, 'sRed', 1.62, 20)
        }
      }
    },
    [64, 65]
  )
  part('R16', 'エンジンカウル', [4, -3, 0, 0], () => {
    rod([-56.42, 62.34, 0], [-54.98, 62.34, 0], 1.8, 'sSilver', 1.87, 28)
    rod([-56.52, 62.34, 0], [-56.4, 62.34, 0], 1.42, 'sBlack', 1.42, 20)
    ring(-56.48, 62.34, 0, 1.62, 0.12, 'sSilver', [0, pi / 2, 0], 28)
  })
  part('MA13', 'プロペラ', [5, -6, 0, 0], () => {
    box([-56.77, 62.34, 0], [0.18, 0.42, 6.68], 'sBlack', 0, [0.46, 0, 0])
    rod([-57.36, 62.34, 0], [-56.63, 62.34, 0], 0.085, 'sSilver', 0.49)
  })
}
function blade(r, tilt) {
  // 金属板のブレード。前縁・後縁とリブを独立した帯で表現。
  group([0, 0, 0], [0, tilt, 0], () => {
    box([12.22, 0, 0], [23.74, 0.076, 1.07], 'sBrass')
    for (let i = 0; i < 18; i++) box([1.51 + i * 1.23, 0.042, 0], [0.041, 0.02, 0.94], 'sFrame')
    box([23.45, 0, 0], [0.12, 0.095, 1.07], 'sWhite')
    rod([0.18, 0, 0], [2.09, 0, 0], r, 'sSteel', 0.099)
  })
}
function helicopter(folded) {
  const unit = { unit: folded ? 'folded' : 'open' }
  const x = folded ? 56.3 : 84.4,
    d = folded ? -1 : 1
  const serial = folded ? 'JA7201' : 'JA7202'
  function part(code, name, move, draw, marks = []) {
    piece(
      19,
      code,
      'S-58 ' + serial + ' ' + name,
      move,
      () => group([x, 0, 0], [0, folded ? pi : 0, 0], draw),
      marks,
      unit
    )
  }
  const data = [
    [-12.3, 61.52, 0.18, 0.37],
    [-11.35, 61.3, 1.81, 1.9],
    [-9.02, 61.19, 2.88, 2.86],
    [-6.62, 61.93, 3.17, 3.72],
    [-3.82, 62.64, 3.21, 4.65],
    [0.16, 62.21, 3.12, 4.29],
    [4.43, 62.29, 2.46, 3.63],
    [8.44, 62.67, 1.47, 2.37],
    [14.8, 63.07, 0.92, 1.48],
    [21.53, 63.44, 0.6, 0.94],
    [24, 63.62, 0.29, 0.62],
  ]
  for (const s of sides) {
    const n = s > 0 ? '左' : '右'
    part(
      s > 0 ? 'S10' : 'S11',
      n + '胴体',
      out(1, d * s * 4),
      () => {
        const skin = fuselage(data, s, 'sHull', true)
        plate(
          [
            [20.22, 63.84],
            [24.73, 68.51],
            [25.96, 68.35],
            [24.1, 63.57],
          ],
          s * 0.244,
          0.42,
          'sHull',
          0
        )
        // 機首上段の操縦室と側面窓
        patch(8, 10, (u, v) => skin(0.236 + 0.071 * u - 0.019 * v, 0.687 + v * 0.294), 'sGlass')
        patch(12, 6, (u, v) => skin(0.132 + 0.086 * u, 0.532 + v * 0.199), 'sBlack')
        for (let i = 0; i < 3; i++)
          patch(6, 8, (u, v) => skin(0.311 + i * 0.049 + 0.041 * u, 0.636 + 0.182 * v), 'sGlass')
        for (let j = 0; j < 4; j++)
          patch(5, 5, (u, v) => skin(0.397 + j * 0.045 + 0.031 * u, 0.447 + 0.084 * v), 'sGlass')
        for (let j = 0; j < 5; j++)
          pipe([skin(0.239 + j * 0.009, 0.532), skin(0.245 + j * 0.009, 0.626)], 0.04, 'sBlack')
        for (const u of [0.116, 0.229, 0.385, 0.447, 0.573, 0.739, 0.866, 0.914]) {
          pipe(
            Array.from({ length: 24 }, (_, i) => skin(u, i / 23, 0.012)),
            0.018,
            'sFrame',
            5
          )
        }
        for (const v of [0.407, 0.571])
          pipe(
            Array.from({ length: 52 }, (_, i) => skin(i / 51, v)),
            0.014,
            'sFrame',
            5
          )
        // 国籍標識と機番
        patch(
          20,
          5,
          (u, v) => skin(0.605 + 0.016 * Math.cos(2 * pi * u) * v, 0.491 + Math.sin(2 * pi * u) * v * 0.053),
          mark('sRed', 19)
        )
        patch(
          16,
          4,
          (u, v) => skin(0.704 + (s === 1 ? u : 1 - u) * 0.108, 0.298 + v * 0.119, 0.061),
          mark(panelText(serial), 19)
        )
        for (let j = 0; j < 3; j++)
          rod([-0.52 + j * 0.31, 65.12, s * 2.18], [-0.52 + j * 0.31, 65.66, s * 2.18], 0.065, 'sSteel')
      },
      [folded ? (s > 0 ? 26 : 27) : s > 0 ? 32 : 33, folded ? 35 : 37]
    )
    part('S8', n + '主脚', out(2, d * s * 9), () => {
      rod([-5.42, 61.03, s * 3.43], [-4.28, 56.92, s * 4.6], 0.19, 'sHull')
      rod([-2.61, 58.61, s * 2.37], [-4.28, 56.92, s * 4.6], 0.14, 'sHull')
      rod([-4.28, 56.92, s * 3.89], [-4.28, 56.92, s * 4.85], 0.24, 'sSilver')
    })
    part('S9', n + '主車輪', out(3, d * s * 12), () => {
      rod([-4.28, 56.92, s * 4.96], [-4.28, 56.92, s * 5.76], 1.26, 'sBlack', 1.26, 22)
      rod([-4.28, 56.92, s * 5.76], [-4.28, 56.92, s * 5.92], 0.65, 'sSilver', 0.65, 16)
      rod([-4.28, 56.92, s * 5.92], [-4.28, 56.92, s * 6.05], 0.38, 'sHull')
    })
  }
  part('S1', '尾輪と支持枠', [2, 0, -4, 0], () => {
    for (const s of sides) rod([14.87, 61.48, s * 0.31], [16.1, 56.61, s * 0.11], 0.13, 'sHull')
    rod([16.1, 56.53, -0.32], [16.1, 56.53, 0.32], 0.82, 'sBlack', 0.82, 18)
    rod([16.1, 56.53, -0.4], [16.1, 56.53, 0.4], 0.36, 'sSilver')
  })
  part('S2', '尾翼', out(3, -d * 11), () => box([21.62, 64.18, -2.62], [1.76, 0.23, 3.56], 'sHull'))
  part('MA50', 'テールローター', out(3, d * 12), () => {
    rod([24.22, 67.33, 0.53], [24.22, 67.33, 1.18], 0.31, 'sSteel')
    for (const a of [0.75, 0.75 + pi / 2]) box([24.22, 67.33, 1.18], [7.44, 0.41, 0.09], 'sBrass', 0, [0, 0, a])
  })
  part('S6', '主ローター軸', up(4, 10), () => {
    post(0, 66.94, 0, 1.1, 0.84, 'sBlack', 0.36)
    post(0, 68.04, 0, 0.75, 0.21, 'sSteel')
  })
  part(folded ? 'MA77' : 'MA76', folded ? '折り畳みローター' : '展開ローター', up(5, 15), () => {
    post(0, 68.86, 0, 0.62, 0.88, 'sBrass')
    for (let j = 0; j < 4; j++)
      group([0, 69 + j * 0.126, 0], [0, 0, 0], () => blade(0.15, folded ? -0.25 + 0.1667 * j : 0.54 + (j * pi) / 2))
  })
}
export function aircraft() {
  beaver()
  helicopter(true)
  helicopter(false)
}
