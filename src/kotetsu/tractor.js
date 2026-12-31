import { bar, box, disc, group, plate, pi } from '../model/tools.js'
import { piece, marker, rod, side, sides, slab, signFace, exhaustX as x, exhaustY, exhaustZ } from './parts.js'
import { wheels } from './wheels.js'

function frame() {
  piece(1, 'I1', 'トラクターフレーム', 'scarlet', 0, () => {
    for (const s of sides) {
      for (const y of [23, 29]) box([-122, y, 13 * s], [117, 0.7, 3.6], 'scarlet')
      box([-122, 26, 13 * s], [117, 6, 1.2], 'scarlet')
      for (let j = 0; j < 12; j++) disc(-177 + j * 9.8, 26, s * 13.7, 0.57, 0.42, 'scarlet', 8)
      box([-110, 25.9, 17 * s], [10, 5.5, 5], 'scarlet', 0.62)
      box([-153, 32.29, s * 13], [53, 5.98, 2.8], 'scarlet', 0.36)
      box([-175, 32, s * 18], [3.5, 5, 10], 'scarlet', 0.33)
    }
    for (const cx of [-179, -163, -145, -128, -96, -66]) box([cx, 26.3, 0], [2.75, 5.9, 25], 'scarlet')
    slab(-168, -135, 23.06, 30.8, -11.5, 11.5, 'scarlet', 0.95)
    for (let j = 0; j < 8; j++) box([-165 + j * 3.6, 23, 0], [0.7, 1.5, 20.7], 'scarlet')
    box([-120, 28, 0], [8, 2.2, 24], 'scarlet')
    for (const z of [-6.6, 0, 6.6]) bar([-132, 25, z], [-111, 25, z], 3, 'scarlet')
  })
  piece(1, 'I23', 'リヤフェンダーと台枠', 'scarlet', [1, 0, 21, 0], () => {
    for (const s of sides) {
      const contour = (rad, i) => [-86 + Math.cos((i * pi) / 36) * rad, 16.3 + Math.sin((i * pi) / 36) * rad]
      const arc = (rad) => Array.from({ length: 37 }, (_, i) => contour(rad, i))
      plate([...arc(17.54), ...arc(16.83).reverse()], s * 29, 21, 'scarlet', 0)
      for (const z of [20, 24, 34, 38]) plate([...arc(17.89), ...arc(17.5).reverse()], s * z, 0.58, 'scarlet', 0)
      box([-86, 31, s * 15.6], [14, 3.02, 6], 'scarlet')
      box([-95, 29.96, s * 16.62], [3, 0.8, 4], 'scarlet')
    }
    box([-86, 31, 0], [12, 1.22, 28], 'scarlet')
  })
  for (const s of sides) {
    for (const [cx, code, len] of [
      [-158, s > 0 ? 'I11' : 'I10', 15],
      [-86, s > 0 ? 'I6' : 'I5', 16],
    ]) {
      piece(
        1,
        code,
        side(s) + (cx === -158 ? ' フロント' : ' リヤ') + 'リーフスプリング',
        'scarlet',
        [2, 0, -14, 0],
        () => {
          for (let i = 0; i < 4; i++) {
            const a = len - i * 2
            plate(
              [
                [cx - a, 22.48 - i * 0.43],
                [cx, 21.58 - i * 0.43],
                [cx + a, 22.48 - i * 0.43],
                [cx + a, 21.92 - i * 0.43],
                [cx, 21.02 - i * 0.43],
                [cx - a, 21.92 - i * 0.43],
              ],
              13 * s,
              3,
              'scarlet',
              0
            )
          }
          box([cx, 21, s * 13], [3.2, 3, 3.46], 'scarlet', 0.22)
          for (const k of [-1, 1]) disc(cx + k * (len - 1), 21.56, 13 * s, 0.91, 4.4, 'scarlet')
        }
      )
    }
  }
  piece(1, 'I7', 'フロントアクスル', 'scarlet', [3, 0, -21, 0], () => {
    box([-158, 18.53, 0], [3.3, 1.7, 34.3], 'scarlet', 0.38)
    for (const s of sides) box([-158, 16.5, 15.84 * s], [3, 3.9, 2.65], 'scarlet', 0.57)
  })
  wheels(0)
  piece(3, 'I8', 'タイロッド', 'scarlet', [2, 0, -12, 0], () => {
    box([-151.65, 16.93, 0], [1.9, 1.13, 45.5], 'scarlet', 0.28)
    for (const s of sides) bar([-151.65, 16.21, s * 22], [-151.65, 17.72, s * 22], 1.22, 'scarlet')
  })
  piece(3, 'I9', 'プロペラシャフト', 'scarlet', [3, 0, -16, 0], () => {
    bar([-144, 17.55, 0], [-92.2, 16.3, 0], 1.16, 'scarlet')
    for (const k of [-140, -93.8]) bar([k - 1.4, 17, 0], [k + 1.4, 17, 0], 1.67, 'scarlet')
  })
  for (const k of sides)
    piece(
      3,
      k < 0 ? 'I20' : 'I19',
      'デフケース ' + (k < 0 ? '前' : '後'),
      'scarlet',
      [k < 0 ? 4 : 5, 0, -21, k * 2.5],
      () => {
        const arc = (rad) =>
          Array.from({ length: 25 }, (_, i) => {
            const a = pi * (i / 24 - 0.5)
            return [-86 + k * (0.052 + rad * Math.cos(a)), 16.3 + rad * Math.sin(a)]
          })
        const shell = (r, d) => plate([...arc(r), ...arc(1.14).reverse()], 0, d, 'scarlet', 0)
        shell(3.03, 40.68)
        shell(5.35, 8.5)
        if (k < 0) bar([-92.06, 16.3, 0], [-89, 16.3, 0], 1.93, 'scarlet')
        for (const s of sides) box([-86 + k * 1.53, 19, 13 * s], [2.89, 0.87, 3.5], 'scarlet')
      }
    )
  wheels(1)
  piece(4, 'I15', 'リヤステー', 'scarlet', [7, 0, -12, 0], () => {
    box([-66, 21.99, 0], [1.6, 1.02, 29], 'scarlet')
    for (const s of sides) box([-66, 19, s * 13], [1.55, 6, 2], 'scarlet')
  })
  piece(4, 'I16', 'シャシー下部ステップ', 'scarlet', [7, 0, -12, 0], () => {
    box([-134, 20, 13], [3, 5, 2], 'scarlet')
    box([-133.5, 17.6, 17], [5.89, 0.95, 9], 'scarlet', 0.41)
  })
  piece(4, 'I17', '補機カバー', 'scarlet', [7, 0, -12, 0], () => box([-115, 21.18, 13], [9, 2.55, 4], 'scarlet', 0.44))
  for (const s of sides)
    piece(
      4,
      'RUB',
      '泥よけ ' + side(s),
      '',
      [8, 14, 0, 0],
      () => {
        box([-67.63, 11.7, s * 29], [0.49, 15, 21], 'flat')
        box([-67.87, 17.74, s * 29], [0.32, 1.86, 20], 'flat')
      },
      { note: 'ゴムシートから 21 × 15 mm に切り出します。' }
    )
}

function platform() {
  piece(5, 'I22', '燃料キャップ', 'bright', [1, 0, 10, 0], () => {
    bar([-112, 31.11, 29], [-112, 32.02, 29], 1.85, 'bright')
  })
  piece(5, 'I21', '燃料タンク', 'scarlet', 0, () => {
    box([-116.9, 23.4, 25.54], [20.8, 15.22, 11.8], 'scarlet', 2)
    for (const cx of [-123, -111]) box([cx, 23.4, 25.54], [1.05, 15.29, 12.03], 'bright', 0.47)
  })
  piece(5, 'I24', 'カプラー台と踊り場', 'scarlet satin', [3, 0, 26, 0], () => {
    box([-94.5, 34.69, 0], [59, 1.1, 35], 'scarlet', 0.48)
    box([-115.8, 34.69, 0], [16.4, 1.1, 69], 'scarlet', 0.44)
    for (const s of sides) {
      box([-89, 33.4, 13 * s], [10, 1.39, 2.4], 'scarlet')
      box([-117, 31.78, s * 13], [9.5, 4.46, 2.6], 'scarlet')
    }
    for (let i = 0; i < 28; i++) box([-122 + i * 2, 35.28, 0], [0.44, 0.19, 32], 'scarlet')
    box([-123.16, 38.2, 0], [1.58, 6.1, 28], 'scarlet', 0.68)
    box([-123.16, 40.84, 0], [1.77, 0.88, 26], 'satin')
  })
  piece(5, 'I12', 'カプラー', 'scarlet', [4, 0, 33, 0], () => {
    // 後方が開いた馬蹄形の連結器。台車のキングピン用の空間を残す。
    group([-86, 38.05, 0], [pi / 2, 0, 0], () => {
      const arc = Array.from({ length: 37 }, (_, i) => {
        const a = (0.19 + (1.62 * i) / 36) * pi
        return [Math.cos(a) * 9.85, Math.sin(a) * 10.6]
      })
      const cut = Array.from({ length: 25 }, (_, i) => {
        const a = (1.5 - i / 24) * pi
        return [Math.cos(a) * 2.14, Math.sin(a) * 2.14]
      })
      plate([[10.3, 8.86], ...arc, [10.3, -8.86], ...cut], 0, 2.95, 'scarlet', 0.06)
    })
    for (const s of sides) box([-86, 36, s * 6.2], [11, 0.99, 3], 'scarlet')
  })
  piece(5, 'I4', 'カプラー操作レバー', 'scarlet', [5, 0, 29, 0], () => {
    rod(
      [
        [-122, 39, 7],
        [-121.7, 39, 7],
        [-121.7, 53, 7],
      ],
      0.49,
      'scarlet'
    )
    disc(-121.7, 53, 7, 1.05, 1.03, 'scarlet')
  })
  for (const s of sides) {
    const lr = side(s)
    piece(5, 'T-N6', 'ヘッド側サイドバンパー ' + lr, '', 0, () => {
      for (const y of [14, 20.4])
        rod(
          [
            [-134, y, s * 34],
            [-131, y, 36 * s],
            [-107, y, 36 * s],
            [-105, y, 34 * s],
          ],
          0.91,
          'chrome'
        )
      for (const cx of [-130, -109]) {
        rod(
          [
            [cx, 14, s * 35.8],
            [cx, 26, s * 35.8],
            [cx, 26, s * 32.7],
            [cx, 33.96, s * 32.7],
          ],
          0.78,
          'chrome'
        )
      }
    })
    for (let j = 0; j < 14; j++)
      marker(
        5,
        'f',
        lr + ' サイド ' + (j + 1),
        [-131.23 + 1.8 * j, 17.2, s * 37.17],
        [6, 0, 0, 8 * s],
        [1.62, 4.44, 1.07]
      )
    piece(5, 'GKM6', 'テール枠 ' + lr, '', 0, () => box([-66.65, 16.34, 29 * s], [1.2, 5, 17.6], 'chrome', 0.45))
    piece(
      5,
      s > 0 ? 'GKM7' : 'GKM8',
      'テールレンズ ' + lr,
      'stop orange',
      [7, 9, 0, 0],
      () => {
        box([-65.58, 16.34, 29 * s], [0.71, 4.1, 16.4], 'stop', 0.3)
        box([-65.16, 16.34, 29 * s], [0.14, 1, 16.2], 'orange', 0, [0.18 * s, 0, 0])
      },
      { lamp: 'tail' }
    )
    piece(
      5,
      'F#M62',
      '後部プレート ' + lr,
      '',
      [8, 12, 0, 0],
      () => {
        box([-66.89, 9.53, 29 * s], [0.87, 7.9, 15.7], 'chrome', 0.3)
        signFace(-66.42, 9.53, 29 * s, 14.9, 6.88, s > 0 ? 'ふ・・19' : '虎 鐵', 5, 1, s > 0 ? 'plate' : 'black')
      },
      { marks: [s > 0 ? 2 : 4] }
    )
  }
}

function stacks() {
  piece(21, 'MMG-G12', '煙突マフラー取付枠', '', [1, 0, 20, 0], () => {
    rod(
      [
        [x, 36.06, -26],
        [x, 82, -26],
        [x, 83, -24],
        [x, 83, 24],
        [x, 82, 26],
        [x, 36.06, 26],
        [x, 36.06, -26],
      ],
      0.76,
      'chrome'
    )
    for (const s of sides)
      for (const y of [45, 69])
        rod(
          [
            [x, y, 26 * s],
            [x, y, 28.06 * s],
          ],
          0.59,
          'chrome'
        )
  })
  for (const s of sides) {
    const z = s * exhaustZ,
      lr = side(s)
    for (const k of sides) {
      piece(
        21,
        'MMG-G' + (k < 0 ? (s > 0 ? 10 : 11) : s > 0 ? 7 : 8),
        '煙突マフラー ' + lr + (k < 0 ? ' 前半' : ' 後半'),
        '',
        [k < 0 ? 2 : 3, k * 13, 0, 0],
        () => {
          // 煙突の前後二分割。先端には中空の断面を残す。
          const arc = (radius) =>
            Array.from({ length: 25 }, (_, i) => [
              k * (0.045 + radius * Math.sin((pi * i) / 24)),
              radius * Math.cos((pi * i) / 24),
            ])
          group([x, 0, z], [pi / 2, 0, 0], () => {
            plate([...arc(3.81), ...arc(1.17).reverse()], -55, 34, 'chrome', 0)
            plate([...arc(1.74), ...arc(1.13).reverse()], -(72 + exhaustY) / 2, exhaustY - 72, 'chrome', 0)
            for (let y = 40; y < 72; y += 1.68)
              for (let i = 1; i < 9; i++) {
                const a = (pi * (i + (Math.round(y) % 2) * 0.4)) / 9
                const u = k * Math.sin(a),
                  v = Math.cos(a)
                bar([3.7 * u, v * 3.7, -y], [3.87 * u, v * 3.87, -y], 0.29, 'gun', 0.29, 6)
              }
          })
          for (const y of [38.6, 71.4])
            group([x, y, z], [pi / 2, 0, 0], () => plate([...arc(4), ...arc(3.4).reverse()], 0, 1, 'chrome', 0))
        }
      )
    }
    piece(21, s > 0 ? 'MMG-G9' : 'MMG-G6', '排気管 ' + lr, '', [4, 0, 0, 16 * s], () => {
      bar([x, 36.6, z], [x, 37.87, z], 1.61, 'chrome')
      rod(
        [
          [x, 37.17, z],
          [x, 36.42, z],
          [x + 11, 36.42, z],
          [x + 11, 36.42, 17 * s],
        ],
        0.69,
        'chrome'
      )
    })
  }
}
export function tractor() {
  frame()
  platform()
  stacks()
}
