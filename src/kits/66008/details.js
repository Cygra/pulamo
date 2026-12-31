import { Group } from 'three'
import { sides, pi, ring, vec, palette, group } from '../../model/tools.js'
import { make, slab, block, across, along, wire, pin, panel, notice, side, col, up } from './parts.js'
import { tilt } from './boom.js'
import { liftPivot } from './upper.js'

function mirrors() {
  for (const s of sides) {
    const x = -59.9
    make(
      25,
      s > 0 ? 'L19' : 'L18',
      'ミラーステーと後写鏡 ' + side(s),
      'gm si',
      [2, 0, 19, 0],
      () => {
        wire(
          [
            [x, 38.99, s * 24.16],
            [x, 43.5, s * 24.16],
            [x, 45.21, 28.32 * s],
            [x, 45.76, 31.57 * s],
            [x, 56.61, 31.57 * s],
          ],
          0.48,
          'gm'
        )
        block([x - 0.19, 54.86, s * 31.57], [1.41, 8.83, 5.86], 'gm', 0.54)
        block([x + 0.56, 54.86, s * 31.57], [0.28, 7.94, 5.03], 'si', 0.13)
        up(x, 38.94, 41.45, s * 24.16, 0.79, 'bk')
      },
      [s > 0 ? 46 : 51]
    )
    make(
      25,
      s > 0 ? 'N16' : 'L20',
      'アンダーミラー ' + side(s),
      'gm si',
      [3, -19, 0, 0],
      () => {
        pin([-60.48, 49.46, 31.5 * s], [-63.74, 49.75, 30.12 * s], 0.36, 'gm')
        group([-65.21, 49.64, s * 30.11], [0, 0, -0.81], () => {
          along(-0.27, 0.44, 0, 0, 3.23, 'gm', 32)
          along(0.28, 0.58, 0, 0, 2.86, 'si', 32)
        })
      },
      [52]
    )
  }
  make(
    25,
    'N5',
    '下段ミラー',
    'gm si',
    [4, 0, 0, -14],
    () => {
      block([-61.2, 43.92, -31.57], [1.33, 7.76, 5.46], 'gm', 0.63)
      block([-60.53, 43.92, -31.57], [0.17, 6.94, 4.86], 'si')
    },
    [50]
  )
  make(
    25,
    'N22',
    '補助ミラー',
    'gm si',
    [2, 0, 14, 0],
    () => {
      up(-51, 29.49, 38.14, -10.21, 0.36, 'gm')
      block([-51, 39.74, -10.21], [1.16, 4.73, 4.42], 'gm', 0.47)
      block([-50.39, 39.74, -10.21], [0.16, 3.98, 3.85], 'si')
    },
    [49]
  )
}
function finishing() {
  make(26, 'N11', 'フロントワイパー', 'gm', [2, -11, 0, 0], () => {
    wire(
      [
        [-19.51, 48.31, -16.1],
        [-19.96, 50.28, -16.1],
        [-16.71, 57.62, -15.63],
        [-14.42, 62.1, -14.21],
      ],
      0.53,
      'bk'
    )
    wire(
      [
        [-18.65, 53.2, -15.73],
        [-16.91, 57.51, -15.51],
        [-9.51, 71.94, -12.79],
      ],
      0.44,
      'gm'
    )
    along(-19.91, -19.22, 48.31, -16.1, 0.89, 'gm')
  })
  make(26, 'N10', 'ルーフワイパー', 'gm', [3, 0, 12, 0], () => {
    wire(
      [
        [26.12, 79.88, -17.67],
        [20, 80.97, -17.21],
        [9.27, 81.11, -15.34],
      ],
      0.46,
      'bk'
    )
    wire(
      [
        [3.71, 80.66, -15.54],
        [21.39, 80.66, -16.04],
      ],
      0.34,
      'gm'
    )
    up(26.12, 79.42, 80.51, -17.67, 0.72, 'bk')
  })
  make(26, 'L3', 'ラジオアンテナ', 'gm', [4, 0, 17, 0], () => {
    up(30.5, 79.84, 81.43, -17.62, 0.37, 'bk')
    wire(
      [
        [30.5, 81.11, -17.62],
        [42.33, 84.51, -17.62],
      ],
      0.17,
      'gm'
    )
  })
  make(
    26,
    'N3',
    'キャブ側面ミラー',
    'gm si',
    [4, 0, 0, -15],
    () => {
      across(0.49, 54.76, -28.92, -30.41, 0.49, 'gm')
      block([0.79, 55.92, -31.68], [1.32, 5.11, 2.67], 'gm', 0.47)
      block([1.51, 55.92, -31.68], [0.23, 4.43, 2.06], 'si')
    },
    [53]
  )
  make(26, 'L4', '無線アンテナ', 'gm', [3, 0, 9, 0], () => {
    up(30.16, 60.36, 67.91, 26.41, 0.21, 'gm')
    up(30.16, 60.21, 61.66, 26.41, 0.59, 'bk')
  })
  make(26, 'B14', '上部手すり', 'wh', [3, 0, 12, 0], () => {
    wire(
      [
        [44, 60.24, 25.3],
        [44, 64.92, 25.3],
        [46.3, 64.92, 25.3],
        [46.3, 60.24, 25.3],
      ],
      0.25,
      'wh'
    )
  })
  make(26, 'C9', '機器室点検ふた', 'wh', [2, 0, 9, 0], () => {
    block([37.46, 60.8, 19.96], [8.92, 0.87, 13.97], 'wh', 0.27)
    for (const t of sides) for (const z of [14.11, 25.22]) up(37.46 + t * 3.42, 61.17, 61.38, z, 0.23, 'gm', 6)
  })
  const lamps = [
    ['L7', 25, -49.92, 57.3, -5.73],
    ['L6', 26, -2.05, 81.36, -25.3],
    ['L5', 26, -6.19, 47.85, 25.37],
  ]
  for (const [code, n, x, y, z] of lamps) {
    make(n, code, '作業灯 ' + { L7: 'ブーム', L6: 'ルーフ', L5: '機器室' }[code], 'gm wh', [5, 0, 12, 0], () => {
      block([x, y, z], [2.83, 3.25, 3.41], 'gm', 0.54)
      if (code === 'L6')
        wire(
          [
            [x + 0.62, y, z],
            [x + 1.32, y - 1.31, z],
            [x + 1.92, y - 2.15, z],
          ],
          0.31,
          'wh'
        )
      if (code === 'L5')
        wire(
          [
            [x, y - 1.38, z],
            [x - 0.12, y - 2.68, z],
            [x + 0.96, y - 3.85, z],
          ],
          0.26,
          'gm'
        )
      if (code === 'L7') across(x, y - 1, z, -2.95, 0.41, 'wh')
    })
    make(
      n,
      'U6',
      '作業灯レンズ ' + { L7: 'ブーム', L6: 'ルーフ', L5: '機器室' }[code],
      'si',
      [6, -13, 0, 0],
      () => {
        block([x - 1.71, y, z], [0.41, 2.67, 2.85], 'lens', 0.18)
        for (let j = -2; j <= 2; j++) block([x - 1.95, y + j * 0.47, z], [0.11, 0.12, 2.37], 'si')
      },
      [],
      { lamp: 'work' }
    )
  }
}
function rigging() {
  make(29, 'UB2', '巻上げワイヤー', '', [1, 0, 19, 0], () => {
    const rope = [[57.04, 76.42, 4.2]]
    for (let i = 0; i <= 10; i++) {
      const a = (i * pi) / 20
      rope.push([54.4 + 2.64 * Math.cos(a), 76.8 + 2.64 * Math.sin(a), 4.2])
    }
    rope.push([41.31, 81.94, 4.2], [-59.51, 68.05, 4.2], [-103.71, 54.47, 4.2])
    for (let i = 1; i <= 12; i++) {
      const a = (i * pi) / 24
      rope.push([-103.71 - 4.12 * Math.sin(a), 50.35 + 4.12 * Math.cos(a), 4.2])
    }
    rope.push([-107.83, 23.91, 4.2])
    wire(rope, 0.17, 'rope')
  })
  make(29, 'R2', 'フックのロープ止め', 'bl', [2, 0, -12, 0], () => {
    wire(
      [
        [-107.83, 23.62, 4.2],
        [-97.51, 23.62, 4.2],
      ],
      0.17,
      'rope'
    )
    along(-99.49, -97.01, 23.62, 4.2, 1.94, 'bl')
    along(-99.88, -99.18, 23.62, 4.2, 2.15, 'bl')
    for (const x of [-98.23, -97.63]) ring(x, 23.62, 4.2, 1.93, 0.12, col('bk'), [0, pi / 2, 0], 24)
  })
  make(29, 'R1', 'フックブロック', 'bl', [3, 0, -15, 0], () => {
    pin([-96.83, 23.62, 4.2], [-89.22, 23.62, 4.2], 2.48, 'bl', 2.36)
    along(-89.51, -87.64, 23.62, 4.2, 2.12, 'bl')
    for (const s of sides) block([-94, 23.62, 4.2 + 2.4 * s], [2.07, 1.3, 0.17], 'bk', 0.07)
  })
  make(29, 'Q9', 'フック', 'bl', [4, 0, -18, 0], () => {
    along(-87.5, -85.46, 23.62, 4.2, 1.48, 'bl')
    const a = [[-85.56, 23.62, 4.2]]
    for (let j = 0; j <= 15; j++) {
      const t = j * pi * 0.094
      a.push([-82.91 + 1.92 * Math.sin(t), 26.11 - 1.92 * Math.cos(t), 4.2])
    }
    wire(a, 0.73, 'bl')
    pin(a.at(-1), [-85.73, 26.06, 4.2], 0.72, 'bl', 0.21)
  })
}
export function details() {
  mirrors()
  finishing()
  rigging()
}

export function effects(scale) {
  const at = (v) => vec(v).multiplyScalar(scale)
  return {
    outlets: [at([88.74, 52.86, 21])],
    lights(parts, group, texture, lamp, beamAt) {
      const beam = new Group()
      const lamps = (kind, paint, color, d, side) =>
        parts
          .filter((p) => p.userData.lamp === kind && (!side || p.userData.side === side))
          .map((p) => {
            const mats = p.children.map((m) => m.material).filter((m) => m.name === palette[col(paint)][0])
            const pos = p.userData.center.clone().multiplyScalar(scale).toArray()
            return lamp(group, texture, pos, [pos[0] > 0 ? 1 : -1, 0, 0], d, color, mats)
          })
      const head = [
        ...lamps('head', 'lens', 0xffefd8, 84),
        ...lamps('work', 'lens', 0xe7f1ff, 55),
        ...lamps('fog', 'ty', 0xffc13a, 41),
      ]
      const rear = lamps('tail', 'tr', 0xff1610, 67)
      const indicators = sides.map((s) => {
        const signals = lamps('signal', 'to', 0xff9200, 58, s)
        return (on) => signals.forEach((light) => light(on ? 2.25 : 0))
      })
      for (const s of sides) beam.add(beamAt(at([-65, 27.2, 17 * s]).toArray()))
      group.add(beam)
      return {
        beam,
        head: (level) => head.forEach((light) => light(level)),
        rear: (level) => rear.forEach((light) => light(level)),
        indicators,
      }
    },
  }
}
