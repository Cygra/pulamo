import { box, bush, disc, group, hub, lathe, ring, tau } from '../model/tools.js'
import { piece, radius as r, side, sides, wheelX } from './parts.js'

// 前輪は片側 1 本、後輪と台車は内外 2 本。リムの中にポリキャップと車軸を通す。
function tyre(x, z) {
  group([x, r, z], [0, 0, 0], () => {
    lathe(
      [
        [9.55, -3.58],
        [10.4, -3.99],
        [13.5, -4.07],
        [15.34, -3.72],
        [16.05, -3.12],
        [16.05, 3.12],
        [15.34, 3.72],
        [13.5, 4.07],
        [10.4, 3.99],
        [9.55, 3.58],
        [9.55, -3.58],
      ],
      'rubber',
      64
    )
    for (const s of sides) {
      for (const rad of [10.55, 13.76, 14.49]) ring(0, 0, s * 3.96, rad, 0.093, 'rubber')
      for (let i = 0; i < 56; i++) {
        const a = (tau * i) / 56
        group([0, 0, 0], [0, 0, a], () => {
          box([0, 16.095, s * 2.47], [1.45, 0.33, 1.61], 'rubber', 0, [0, s * 0.16, 0])
          box([0, 16.12, s * 0.8], [1.43, 0.3, 1.22], 'rubber', 0, [0, -s * 0.25, 0])
        })
      }
    }
  })
}
function rim(x, s, front, trailer) {
  const a = front ? 27.18 : 20.68,
    b = front ? 35.66 : 37.72
  const axis = (z) => [x, r, s * z]
  bush(axis(a), axis(b), 9.38, 8.56, 'scarlet')
  const web = front ? 31.5 : 26.7
  bush(axis(web - 0.6), axis(web + 0.6), 8.7, 2.17, 'scarlet')
  bush(axis(web - 2.9), axis(web + 2.9), 4.4, 2.17, 'scarlet')
  for (const z of [a + 0.16, b - 0.16]) ring(x, r, s * z, 9.12, 0.28, trailer ? 'white' : 'scarlet')
  if (trailer) bush(axis(b - 0.31), axis(b + 0.14), 9.4, 8.39, 'white')
  for (let j = 0; j < 10; j++) {
    const angle = (j * tau) / 10,
      dx = Math.cos(angle),
      dy = Math.sin(angle)
    disc(x + dx * 5.7, r + dy * 5.7, s * (web + 0.81), 0.51, 0.61, 'scarlet', 6)
    disc(x + dx * 7.54, r + dy * 7.54, s * (web + 0.61), 0.69, 0.12, 'gun', 12)
  }
}
function cover(x, s, front) {
  const z = front ? 36.05 : 38.11
  hub(x, r, s * z, 9.32, 0.38, 'chrome', 3.65)
  ring(x, r, s * (z + 0.2), 9, 0.18, 'chrome')
  disc(x, r, s * (z + 0.38), 4.55, 0.86, 'chrome')
  disc(x, r, s * (z + 1.04), 3, 0.75, 'silver')
  ring(x, r, s * (z + 1.4), 2.7, 0.17, 'chrome')
  for (let i = 0; i < 20; i++) {
    const a = (tau * i) / 20
    const at = (rad, d) => [x + Math.cos(a) * rad, r + Math.sin(a) * rad, s * (z + d)]
    box(at(7.04, 0.205), [2.66, 1.37, 0.105], 'gun', 0, [0, 0, a])
    if (i % 2 === 0) disc(...at(4.82, 0.53), 0.54, 0.62, 'chrome', 6)
  }
}
export function wheels(index) {
  const x = wheelX[index],
    front = index === 0,
    trailer = index > 1,
    n = [2, 4, 26, 26][index]
  const prefix = ['前輪', '後輪', '台車前輪', '台車後輪'][index]
  if (!front)
    piece(
      n,
      'AX62',
      prefix + ' シャフト 62 mm',
      '',
      [2, 0, 0, 70],
      () => {
        disc(x, r, 0, 0.92, 62, 'bright')
      },
      { note: '金属製の車軸。左右の車輪を貫きます。' }
    )
  for (const s of sides) {
    const title = prefix + ' ' + side(s)
    const center = front ? 31.42 : 29.2
    const more = { unit: title }
    piece(
      n,
      front ? 'WH1' : 'WH2',
      'スチールホイール ' + title,
      trailer ? 'scarlet white' : 'scarlet',
      0,
      () => rim(x, s, front, trailer),
      more
    )
    for (const d of front ? [0] : [-1, 1]) {
      piece(
        n,
        'TY',
        title + ' タイヤ' + (d === 0 ? '' : d === 1 ? ' 外' : ' 内'),
        '',
        [3, 0, 0, (d || 1) * s * 13],
        () => {
          tyre(x, s * (center + d * 4.18))
        },
        { ...more, note: 'ゴム製。刻印側を外へ向けます。' }
      )
    }
    for (let i = 0; i < 2; i++) {
      piece(
        n,
        'PC',
        title + ' ポリキャップ ' + (i + 1),
        '',
        [4 + i, 0, 0, -s * (13 + i * 5)],
        () => {
          hub(x, r, s * ((front ? 31.5 : 26.7) + (i === 0 ? 1.32 : -1.32)), 2.03, 2.48, 'darkraw', 1.06)
        },
        more
      )
    }
    if (front) {
      piece(2, s > 0 ? 'I2' : 'I3', title + ' ナックル', 'scarlet', [6, 0, 0, -s * 18], () => {
        hub(x, r, s * 22.67, 4.78, 8.62, 'scarlet', 1.11)
        box([x + 4.4, r + 2.63, s * 22], [5, 2, 3.1], 'scarlet', 0.45)
        box([x + 6.4, r + 4.36, s * 22], [2.1, 2, 3.1], 'scarlet', 0.49)
      })
      piece(
        2,
        'RV',
        title + ' リベット',
        '',
        [7, 0, 0, -s * 23],
        () => {
          disc(x, r, s * 26.28, 0.91, 16.37, 'bright')
          disc(x, r, s * 17.77, 2.32, 0.79, 'bright')
        },
        { note: '金属製。ホイールの中心を通します。' }
      )
    }
    if (!trailer)
      piece(21, front ? 'STD1' : 'STD2', title + ' ホイールキャップ', '', [5, 0, 0, 17 * s], () => cover(x, s, front))
  }
}
