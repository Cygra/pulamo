import { group, ring, sides, lathe, bush, pi, tau } from '../../model/tools.js'
import { make, axleX, cornerX, block, slab, across, along, up, side, panel, col, round, rect, pin } from './parts.js'

function axle(x, n) {
  const end = n === 1 ? '前' : '後',
    f = n === 1 ? -1 : 1
  make(n, 'D4', end + '車軸とデフケース', 'bk', null, () => {
    slab(x - 1.65, x + 1.65, 13.1, 16.9, -15.5, 15.5, 'bk', 0.55)
    block([x, 15, 0], [8.6, 8.9, 9.8], 'bk', 1.75)
    along(x - 4.85, x + 4.85, 15, 0, 3.55, 'gm')
    for (const s of sides) {
      block([x, 15, 13.6 * s], [4.5, 4.8, 3.7], 'bk', 0.45)
      up(x, 16.5, 23.38, 9.7 * s, 1.38, 'bk')
      up(x, 18.4, 21.5, 9.7 * s, 1.6, 'gm')
      for (let i = 0; i < 8; i++) {
        let a = (tau * i) / 8
        along(x + 4.8 * s, x + 5 * s, 15 + 2.8 * Math.cos(a), 2.8 * Math.sin(a), 0.31, 'bk', 6)
      }
    }
  })
  for (const s of sides) {
    const z = 13.6 * s
    for (const t of sides) {
      const y = 15 + 3.33 * t
      make(
        n,
        'E' + ((s * f > 0 ? 3 : 4) + (t > 0 ? 2 : 0)),
        end + '輪ナックル ' + side(s) + (t > 0 ? '上' : '下'),
        'bk',
        [1, 0, 7 * t, 0],
        () => {
          block([x, y, z], [4.7, 1.14, 3.35], 'bk', 0.32)
          up(x, y - 0.81, y + 0.81, z, 1.13, 'gm', 8)
        }
      )
    }
    make(n, 'PC1', end + '輪 ポリキャップ ' + side(s), '', [4, 0, 0, 9 * s], () => {
      bush([x, 15, 15.65 * s], [x, 15, 17.8 * s], 2.38, 1.16, 'flat')
    })
    make(n, 'E8', end + '輪 ブレーキ ' + side(s), 'si br', [5, 0, 0, 14 * s], () => {
      bush([x, 15, 17.94 * s], [x, 15, 19.44 * s], 6.55, 1.19, col('si'))
      ring(x, 15, 19.42 * s, 5.3, 0.07, col('gm'))
      block([x + 5 * f, 15, 18.61 * s], [3.4, 6.1, 2.74], 'br', 0.63)
    })
    const t = s * f
    make(
      n,
      t < 0 ? 'E1' : 'E2',
      end + '輪 ' + (t < 0 ? 'ステアリングシリンダー' : 'タイロッド'),
      'bk si',
      [3, t * 12, 0, 0],
      () => {
        const a = x + 6.7 * t
        across(a, 19.05, -13.6, 13.6, 0.58, 'si')
        across(a, 19.05, -10.7, 10.7, 0.89, 'bk')
        across(a, 19.05, -2, 2, t < 0 ? 1.32 : 1.04, 'gm')
        for (const sign of sides) {
          const h = sign * 13.6
          block([a, 17.1, h], [2.2, 5.5, 2.3], 'bk', 0.35)
          along(a, x + 2.4 * t, 15, h, 0.62, 'bk')
          up(a, 14, 20.21, h, 0.44, 'si', 6)
        }
      }
    )
  }
}

function transmission() {
  for (const s of sides)
    make(2, s < 0 ? 'K12' : 'K13', '変速機 ' + (s < 0 ? '前半' : '後半'), 'bk', s < 0 ? null : [1, 13, 0, 0], () => {
      const x = 28.6 + s * 1.9
      block([x, 15.5, 0], [3.65, 10, 9.5], 'bk', 0.9)
      block([x, 15, 0], [0.62, 10.4, 9.95], 'gm', 0.3)
      for (let i = 0; i < 5; i++) block([x, 12 + i * 1.63, 0], [3.55, 0.35, 10], 'gm')
      along(x + s * 1.6, x + s * 2.5, 15, 0, 2.7, 'bk')
    })
  for (const s of sides)
    make(2, s < 0 ? 'N14' : 'J11', (s < 0 ? '前' : '後') + 'プロペラシャフト', 'bk', [2, 15 * s, 0, 0], () => {
      const x = s < 0 ? 23.99 : 33.21,
        end = s < 0 ? axleX[0] + 5.13 : axleX[1] - 5.13
      along(x, end, 15, 0, 1.28, 'bk')
      for (const [a, t] of [
        [x, s],
        [end, -s],
      ]) {
        along(a, a + 1.64 * t, 15, 0, 2.36, 'bk')
        along(a + 1.64 * t, a + 4.42 * t, 15, 0, 1.74, 'gm')
        for (const m of sides) up(a + 2 * t, 15 + m, 15 + m * 1.89, 0, 0.56, 'bk')
      }
    })
}
function wheel(x, s, which) {
  const n = 7,
    z = s * 24,
    name = side(s) + which + '輪'
  make(n, 'T134', name + ' タイヤ', '', [1, 0, 0, s * 12], () => {
    group([x, 15, z], [0, 0, 0], () => {
      lathe(
        [
          [9.12, -3.96],
          [12.4, -4.37],
          [13.62, -4.28],
          [14.33, -3.67],
          [14.6, -2.7],
          [14.6, 2.7],
          [14.33, 3.67],
          [13.62, 4.28],
          [12.4, 4.37],
          [9.12, 3.96],
          [9.12, -3.96],
        ],
        'rubber',
        96
      )
      for (const t of sides)
        for (const r of [10.1, 12.7, 13.1]) ring(0, 0, (r > 11 ? 4.32 : 4.09) * t, r, 0.083, 'rubber')
      for (let i = 0; i < 72; i++) {
        const a = (i * tau) / 72
        group([0, 0, 0], [0, 0, a], () => {
          for (const t of sides) {
            block([0, 14.48977, t * 2.53], [0.86, 0.67, 2.25], 'rubber', 0, [t * -0.15, t * 0.26, 0])
            block([0, 14.72, t * 0.64], [0.89, 0.42, 1.02], 'rubber', 0, [0, t * -0.24, 0])
          }
        })
      }
    })
  })
  make(n, 'S8', name + ' ホイール', 'bl', null, () => {
    group([x, 15, z], [0, 0, 0], () => {
      lathe(
        [
          [8.26, -4],
          [8.91, -4],
          [8.91, 4],
          [8.26, 4],
          [8.26, -4],
        ],
        col('bl'),
        72
      )
      for (const t of sides) ring(0, 0, 4.03 * t, 8.62, 0.31, col('bl'))
      const holes = []
      for (let i = 0; i < 8; i++) {
        const a = (tau * i) / 8,
          b = a + pi / 8
        holes.push(round(7.14 * Math.cos(a), 7.14 * Math.sin(a), 0.84, 14))
        const u = 4.46 * Math.cos(b),
          v = 4.46 * Math.sin(b)
        across(u, v, s * 2.06, s * 2.32, 0.69, 'gm')
        across(u, v, s * 2.26, s * 2.85, 0.51, 'bl', 6)
      }
      panel(round(0, 0, 8.36, 64), 1.35 * s, 1.54, 'bl', holes)
      ring(0, 0, 2.17 * s, 5.48, 0.16, col('bl'))
      across(0, 0, 1.91 * s, 2.8 * s, 3.55, 'bl')
      across(0, 0, 1.17 * s, -8.18 * s, 1.01, 'bl')
    })
  })
  make(n, 'S5', name + ' ハブキャップ', 'bl', [2, 0, 0, 19 * s], () => {
    across(x, 15, 26.89 * s, 27.91 * s, 3.17, 'bl')
    across(x, 15, 27.85 * s, 28.18 * s, 2.45, 'bl')
    ring(x, 15, 28.15 * s, 2.19, 0.08, col('bl'))
    for (const t of sides) across(x + t * 2.55, 15, 27.88 * s, 28.29 * s, 0.36, 'bk', 6)
  })
}
export function running() {
  axle(axleX[0], 1)
  transmission()
  axle(axleX[1], 3)
  for (const [i, x] of axleX.entries())
    for (const s of sides) {
      const f = i ? 1 : -1,
        name = side(s) + (i ? '後' : '前'),
        end = x - 19 * f
      make(6, 'D3', name + ' サスペンションリンク', 'bk', [4, 0, -27, 0], () => {
        pin([x, 11.52, s * 8], [end, 11.52, s * 8], 0.92, 'bk')
        for (const a of [x, end]) {
          across(a, 11.52, s * 6.5, s * 9.5, 1.42, 'bk')
          across(a, 11.52, s * 6.25, s * 9.75, 0.65, 'gm', 6)
        }
        up(end, 12.6, 23.37, s * 8, 1.3, 'bk')
      })
      make(6, 'K' + (i ? (s > 0 ? 27 : 26) : s > 0 ? 9 : 8), name + ' マッドガード', 'gm', [5, 0, -12, 0], () => {
        block([x + 16.73 * f, 20, s * 23], [0.63, 18.9, 10.5], 'gm', 0.27)
        for (const y of [11.45, 12.51, 13.57]) block([x + 17.09 * f, y, s * 23], [0.19, 0.33, 9.43], 'bk')
      })
      wheel(x, s, i ? '後' : '前')
    }
}

// 差し替え式のX型。走行時は4本のジャッキを引き込み、F1とF2を対にする。
export function outriggers() {
  for (const [i, x] of cornerX.entries())
    for (const s of sides) {
      const name = side(s) + (i ? '後' : '前'),
        z = s * 24
      const a = x - s * 3.65
      const code = i ? 4 : 3
      make(6, 'F' + code, name + ' ジャッキ取付板', 'gm', [5, 0, -14, 0], () => {
        block([a, 22.17, s * 14.34], [5, 2.42, 5], 'gm', 0.32)
        block([a, 19.25, s * 14], [3.4, 3.25, 4], 'gm')
      })
      for (const t of sides) {
        const k = (i ? 1 : -1) * s > 0 ? 7 : 5
        make(
          6,
          'F' + (t > 0 ? k + 1 : k),
          name + ' ジャッキ上部 ' + (t > 0 ? '外' : '内'),
          'gm si',
          [6, 0, -30, t > 0 ? s * 5 : 0],
          () => {
            block([a, 23.15, z + s * t * 1.63], [5.7, 11.7, 3.08], 'gm', 0.53)
            for (const y of [20.13, 26, 27.3])
              block([a, y, z + s * t * 1.63], [6.26, 0.46, 3.12], y === 26 ? 'si' : 'bk')
            block([a, 29.6, z + s * t * 1.63], [5.4, 1.5, 3.07], 'bk', 0.39)
          }
        )
      }
      for (const t of sides) {
        const outer = t * s > 0,
          xx = a + t * 1.7
        make(
          27,
          t < 0 ? 'F1' : 'F2',
          name + ' アウトリガ ' + (t < 0 ? '前半' : '後半'),
          'gm',
          t === -s ? [2, t * 9, 0, 0] : null,
          () => {
            slab(xx - 1.59, xx + 1.59, 12.95, 17.14, -2 * s, 26 * s, 'gm', 0.25)
            block([xx, 13.19, z], [3.08, 7.9, 6.16], 'gm', 0.62)
            slab(xx - 1.56, xx + 1.56, 10.1, 13.66, s * 12, s * 24, 'gm')
            slab(xx - 1.56, xx + 1.56, 9.74, 11.03, s * 19, s * 25, 'bk')
            block([xx, 9.06, z], [3.15, 1.53, 3.01], 'bk')
            block([a + 1.88 * t, 8.06, z], [3.65, 0.65, 7.6], 'gm', 0.2)
            block([xx, 14.3, s * 27.22], [3.07, 5.5, 0.47], 'bk', 0.18)
            if (outer) for (const j of [5, 10]) up(xx, 17, 21.31, s * j, 1.1, 'gm')
          }
        )
      }
    }
  make(28, 'D1', '前アウトリガの保護カバー', 'bk', [2, 0, -40, 0], () => {
    block([cornerX[0], 10.7, 0], [8.45, 4.34, 12], 'bk', 0.55)
    for (let i = -3; i <= 3; i++) block([cornerX[0], 8.46, i * 1.48], [8.1, 0.34, 0.54], 'gm')
  })
}
