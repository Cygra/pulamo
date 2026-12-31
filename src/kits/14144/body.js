import {
  piece,
  plate,
  box,
  bar,
  disc,
  hub,
  ring,
  tube,
  sides,
  side,
  hex,
  hardware,
  pi,
  patch,
  group,
  tau,
  mark,
  label,
  print,
  spline,
} from './kit.js'

// 塗膜を曲面の外側だけに配置するため、側面の原寸座標を UV に使う。
// 車体右側でも文字は読める方向に保ち、図形だけを対称にする。
function graphic(s, range, draw) {
  const [x, y, w, h] = range
  const m = print(
    1024,
    512,
    (ctx, W, H) => {
      ctx.fillStyle = '#dee1e7'
      ctx.fillRect(0, 0, W, H)
      ctx.scale(W / w, -H / h)
      ctx.translate(-x, -y - h)
      function fill(color, path) {
        ctx.fillStyle = color
        ctx.fill(new Path2D(path))
      }
      function logo(text, cx, cy, width, size, angle = 0, color = '#161826', bold = false) {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(angle)
        ctx.scale(s, -1)
        ctx.font = (bold ? 'italic 900 ' : '900 ') + size + 'px ' + (bold ? 'Arial' : 'serif')
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = color
        ctx.scale(width / ctx.measureText(text).width, 1)
        ctx.fillText(text, 0, 0)
        ctx.strokeStyle = color
        ctx.lineWidth = size * 0.025
        ctx.strokeText(text, 0, 0)
        ctx.restore()
      }
      draw(fill, logo)
    },
    'wolf'
  )
  m.color.setHex(0xffffff)
  return [m, (u, v, p) => [(p[0] - x) / w, (p[1] - y) / h]]
}
const pale = '#0870d6',
  dark = '#102873',
  line = '#f6f4e7'
const tankSections = [
  [-27, 76.84, 77.03, 3.1],
  [-26.6, 74, 78.73, 8.3],
  [-25.93, 71.37, 80.96, 13.6],
  [-21.78, 69.4, 83.17, 16.54],
  [-15.63, 66.39, 83.37, 17.45],
  [-8, 62.89, 82.88, 17.04],
  [-2.32, 60.16, 80.13, 15.16],
  [3.82, 59.86, 74.27, 12.7],
  [9.56, 60.37, 67.42, 10.52],
  [11.16, 60.91, 63.86, 9.21],
  [11.35, 61.75, 62.31, 6.1],
]
function tank() {
  piece(34, 'A5', '燃料タンクの底板', 'wolf', [1, 0, 18, 0], () => {
    for (const h of [0.13, 0.52])
      patch(
        42,
        2,
        (u, v) => {
          const [x, y] = spline(tankSections, 0.38 + u * 0.45)
          return [x, y - h, 12 * v - 6]
        },
        'wolf'
      )
    for (const s of sides)
      patch(
        42,
        1,
        (u, v) => {
          const [x, y] = spline(tankSections, 0.38 + u * 0.45)
          return [x, y - 0.13 - 0.39 * v, 6 * s]
        },
        'wolf'
      )
    box([4.2, 58.95, 0], [7.21, 0.84, 12.64], 'wolf', 0.27)
  })
  piece(
    34,
    'A9',
    '燃料タンク',
    'wolf',
    [2, 0, 23, 0],
    () => {
      for (const s of sides) {
        const [material, uv] = graphic(s, [-32, 59, 45, 26], (fill, logo) => {
          fill(
            dark,
            'M -18 79.86 L -14.8 79.86 L -18.15 71.18 Q -18.48 70.1 -17.32 70.12 L -5.12 70.12 Q -3.28 70.2 -1.21 68.34 L 5.16 61.25 L 2.16 61.25 L -2.45 66.57 Q -3.02 67.19 -4.7 67.19 L -20.95 67.19 Q -22.99 67.21 -22.07 69.55 Z'
          )
          fill(
            pale,
            'M -14.6 79.86 L -9.1 79.86 L -12.31 72.28 Q -12.62 71.43 -11.49 71.43 L -3.43 71.43 Q -.56 71.43 1.4 69.55 L 9.1 61.07 L 5.12 61.07 L -.87 67.62 Q -2.68 69.53 -4.17 69.53 L -17.6 69.51 Q -18.63 69.5 -18.21 70.61 Z'
          )
          fill(line, 'M -20.41 74.12 L -19.1 77.34 L -9.15 77.34 L -10.62 74.12 Z')
          logo('HONDA', -16.54, 75.53, 13.18, 2.97)
        })
        const surface = (u, v) => {
          const [x, low, top, w] = spline(tankSections, u)
          const a = (v * pi) / 2
          const t = 1 - Math.cos(a)
          const h = 1 - Math.pow(t, 2.66)
          return [x, low + (top - low) * h, w * (Math.sin(a) ** 0.92 - 0.106 * v ** 15) * s]
        }
        patch(54, 28, surface, material, uv)
        patch(
          54,
          2,
          (u, v) => {
            const [x, y, z] = surface(u, 1)
            return [x, y + 0.01, z * v]
          },
          'wolf'
        )
        for (const end of [0, 1])
          patch(
            20,
            1,
            (u, v) => {
              const [x, y, z] = surface(end, u)
              return [x, y, z * v]
            },
            'wolf'
          )
      }
      mark([-11.23, 83.43, 0], 5.9, 2.94, '⚠  WARNING', pi / 2, 0, -pi / 2, '#352517', '#f8f4e9')
    },
    [1, 2, 36]
  )
  piece(34, 'B14', 'フューエルキャップ', 'cbLight cbSpark', [3, 0, 29, 0], () => {
    bar([-18, 83.57, 0], [-18, 83.99, 0], 3.06, 'cbSpark', 2.95, 48)
    ring(-18, 84, 0.04, 2.13, 0.13, 'cbLight', [pi / 2, 0, 0])
    box([-18, 84, 0], [2.63, 0.26, 2.11], 'cbLight', 0.12)
    box([-18, 84.15, 0], [1.21, 0.11, 0.28], 'black')
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6
      bar(
        [-18 + 2.56 * Math.sin(a), 83.97, 2.56 * Math.cos(a)],
        [-18 + 2.56 * Math.sin(a), 84.09, 2.56 * Math.cos(a)],
        0.16,
        'steel',
        0.16,
        6
      )
    }
  })
  piece(34, 'B19', 'タンク固定ボルト', 'alloy', [4, 0, 31, 0], () => {
    bar([-26.8, 80.64, 0], [-26.8, 81.1, 0], 0.66, 'alloy', 0.66, 6)
  })
}
function covers() {
  for (const s of sides) {
    piece(
      35,
      s > 0 ? 'A4' : 'A3',
      'サイドカバー・' + side(s),
      'wolf silver',
      null,
      () => {
        const [m, uv] = graphic(s, [-4, 48, 39, 18], (fill, logo) => {
          fill(dark, 'M 3.2 58.76 L 9.8 51.87 L 16.13 51.87 L 10.86 56.79 L 24.95 59.2 L 25.9 60.72 Z')
          fill(line, 'M 5.75 58.47 L 10.62 52.15 L 19.89 52.15 L 15.25 55.92 L 26.56 58.71 L 27.1 60.25 Z')
          fill(pale, 'M 6.14 58.28 L 10.86 52.15 L 18.87 52.15 L 14.64 56 L 26.52 58.41 L 27.14 60 Z')
          logo('CB1000', 15.63, 57.61, 11.38, 1.73, 0.13, '#ffffff', true)
          logo('F', 15.63 + s * 6.39, 57.61 + s * 0.81, 1.32, 1.71, 0.13, '#ec2715', true)
        })
        const shape = [
          [0.45, 58.83, 59.66, 16.41],
          [3.23, 56.35, 59.96, 16.58],
          [9.69, 50.39, 60.49, 18.37],
          [13.63, 50, 60.87, 18.37],
          [20.43, 53.8, 61.76, 16.78],
          [27.76, 59.57, 62.74, 15.13],
          [31.38, 61.91, 62.96, 14.6],
        ]
        const face = (u, v, depth = 0) => {
          const [x, y, Y, z] = spline(shape, u)
          return [x, y + v * (Y - y), s * (z + Math.sin(pi * v) * 0.58 - depth)]
        }
        patch(32, 10, face, m, uv)
        patch(32, 10, (u, v) => face(u, v, 0.71), 'wolf')
        for (const i of [0, 1]) {
          patch(32, 1, (u, v) => face(u, i, v * 0.71), 'wolf')
          patch(10, 1, (u, v) => face(i, u, v * 0.71), 'wolf')
        }
        disc(9.99, 51.23, s * 17.69, 0.87, 0.81, 'wolf')
        if (s > 0) hex(26.7, 61.24, 16.29, 0.62)
      },
      [s > 0 ? 4 : 3]
    )
    piece(35, s > 0 ? 'D26' : 'D25', 'タンクサイドモール・' + side(s), 'satin', [1, 0, 0, s * 7], () => {
      plate(
        [
          [-13.44, 62.32],
          [-4.1, 60.93],
          [2.53, 54.04],
          [4.66, 54.61],
          [9.17, 50.72],
          [7.04, 54.68],
          [0.44, 60.59],
          [-8.69, 63.51],
        ],
        s * 18.93,
        0.76,
        'satin',
        0.11
      )
    })
    hardware(
      36,
      'S2',
      'サイドカバー固定ビス・' + side(s) + ' 1.2 × 2.5 mm',
      [11.34, 51.5, s * 19.06],
      [11.34, 51.5, s * 19.42],
      0.53,
      [2, 0, 0, s * 23]
    )
    piece(
      36,
      s > 0 ? 'A6' : 'A7',
      'シートカウル・' + side(s),
      'wolf',
      [s > 0 ? 3 : 5, 0, 0, s * 24],
      () => {
        const [m, uv] = graphic(s, [30, 57, 53, 24], (fill) => {
          fill(
            dark,
            'M 35 62.54 L 61.42 67.76 Q 64.51 68.25 66.04 69.78 L 72.46 75.64 L 69.64 75.3 L 63.16 70.61 L 38.07 63.79 Z'
          )
          fill(
            line,
            'M 36 62.47 L 62.53 68.71 Q 64.83 69.24 66.23 70.45 L 71.53 75.2 L 74.3 75.2 L 65.86 67.71 L 47.5 62.12 Z'
          )
          fill(
            pale,
            'M 36.81 62.23 L 61.96 68.21 Q 64.9 68.86 66.27 70.13 L 71.94 75.37 L 76.63 75.74 L 67.89 68.08 Q 66.67 66.78 64.59 66.23 L 46.68 61.63 Z'
          )
        })
        const shape = [
          [32.09, 62.55, 63.15, 14.37],
          [37.1, 60.74, 64.35, 14.47],
          [46.9, 59.75, 66.88, 14.83],
          [56.8, 62.73, 69.8, 14.39],
          [65.36, 65.02, 73.41, 13.48],
          [72.05, 66.23, 76.11, 12.29],
          [78.39, 66.3, 76.68, 10.91],
          [81, 68.98, 76.32, 11.05],
        ]
        const shell = (u, v, d = 0) => {
          const [x, lo, hi, w] = spline(shape, u)
          return [x, lo + (hi - lo) * v, (w - 0.91 * Math.pow(2 * v - 1, 2) - d) * s]
        }
        patch(34, 10, shell, m, uv)
        patch(34, 8, (u, v) => shell(u, v, 0.79), 'wolf')
        for (const i of [0, 1]) {
          patch(34, 1, (u, v) => shell(u, i, v * 0.79), 'wolf')
          patch(10, 1, (u, v) => shell(i, u, v * 0.79), 'wolf')
        }
        bar([58, 64, 9.92 * s], [58, 64, 13.34 * s], 0.8, 'wolf')
      },
      [s > 0 ? 5 : 6]
    )
    piece(36, 'B42', 'シートカウルボルト・' + side(s), 'cbSpark', [6, 0, 0, 30 * s], () =>
      disc(58, 64, s * 14.41, 0.54, 0.41, 'cbSpark', 6)
    )
    hardware(
      36,
      'S2',
      'シートカウル固定ビス・' + side(s) + ' 1.2 × 2.5 mm',
      [37, 62, s * 14.59],
      [37, 62, s * 14.94],
      0.53,
      [7, 0, 0, 35 * s]
    )
  }
  piece(
    36,
    'A10',
    'テールエンド',
    'wolf',
    [4, 0, 19, 0],
    () => {
      plate(
        [
          [69.92, 70.68],
          [80.98, 71.18],
          [81.36, 76.41],
          [70.03, 75.85],
        ],
        0,
        17.75,
        'wolf',
        0.13
      )
      bar([72, 69.89, 0], [72, 71.08, 0], 1.72, 'wolf')
      mark([81.59, 73.88, 0], 9.13, 1.73, 'HONDA', pi / 2, 0, 0, '#111214')
    },
    [7]
  )
}
function seat() {
  piece(37, 'D12', '段付きダブルシート', 'cbSeat', [1, 0, 17, 0], () => {
    const sections = [
      [11.61, 61.85, 65.49, 8.94],
      [14.58, 61.69, 66.24, 9.51],
      [23.3, 62.78, 66.87, 11.39],
      [33.88, 63.71, 69.63, 12.32],
      [39.82, 64.7, 73.89, 12.77],
      [46.67, 66.85, 75.36, 12.64],
      [56.46, 69.45, 76.29, 12.18],
      [63.9, 71.55, 76.9, 11.16],
      [67.6, 72.84, 76.82, 9.68],
      [69.44, 73.76, 75.69, 8.63],
    ]
    const point = (u, t) => {
      const [x, low, hi, w] = spline(sections, u)
      const a = Math.abs(t),
        v = 1 - a ** 5
      const quilt =
        x < 39
          ? 0.29 *
            Math.sin(pi * Math.min(1, Math.max(0, (x - 11.51) / 27))) ** 0.45 *
            Math.pow(Math.abs(Math.sin((x - 11.7) * 0.69) * Math.sin(t * 3.9)), 0.43)
          : 0
      return [x, low + (hi - low) * (0.42 + 0.58 * v ** 0.54) + quilt, t * w]
    }
    patch(140, 60, (u, v) => point(u, v * 2 - 1), 'cbSeat')
    patch(
      48,
      2,
      (u, v) => {
        const [x, lo, hi, w] = spline(sections, u)
        return [x, lo, (v * 2 - 1) * w * 0.86]
      },
      'cbSeat'
    )
    for (const s of sides) {
      patch(
        60,
        4,
        (u, v) => {
          const [x, lo, hi, w] = spline(sections, u)
          return [x, lo + (hi - lo) * 0.42 * v, s * w * (0.86 + 0.14 * Math.sin((v * pi) / 2))]
        },
        'cbSeat'
      )
      tube(
        Array.from({ length: 52 }, (_, i) => point(i / 51, s * 0.83)),
        0.111,
        'satin',
        51,
        7
      )
    }
    for (const i of [0, 1])
      patch(
        24,
        3,
        (u, v) => {
          const [x, y, z] = point(i, 2 * u - 1)
          return [x, y * v + (1 - v) * sections[i ? sections.length - 1 : 0][1], z * (0.86 + v * 0.14)]
        },
        'cbSeat'
      )
    for (const x of [0.574, 0.63])
      tube(
        Array.from({ length: 41 }, (_, i) => point(x, i / 20 - 1)),
        0.17,
        'satin'
      )
    plate(
      [
        [11.86, 61.43],
        [36, 62.48],
        [56.34, 66.42],
        [66.61, 69.83],
        [66.61, 73.47],
        [40, 65.71],
        [12, 64.22],
      ],
      0,
      17.51,
      'cbSeat',
      0.08
    )
    for (const x of [18, 32, 60])
      bar([x, x === 60 ? 67.71 : x === 32 ? 59.93 : 58, 0], [x, x === 60 ? 71 : 64, 0], 0.89, 'cbSeat')
  })
}
export function body() {
  tank()
  covers()
  seat()
  steps()
}

function steps() {
  piece(33, 'B13', 'リヤブレーキマスターとペダル', 'cbPale satin cbLight alloy', [2, 0, 0, -19], () => {
    bar([14.81, 28, -18.54], [15.62, 35.64, -18.54], 0.96, 'cbLight')
    bar([15.62, 35.64, -18.54], [15.86, 37.58, -18.54], 1.38, 'cbPale')
    bar([15.86, 37.58, -18.54], [15.89, 38.1, -18.54], 1.46, 'satin')
    bar([14.81, 28, -18.54], [13, 24, -18.38], 0.61, 'alloy')
    tube(
      [
        [13, 24, -18.38],
        [10.41, 22, -18.38],
        [6, 22, -18.96],
        [4, 22.84, -19.84],
      ],
      0.48,
      'alloy'
    )
    bar([4, 22.84, -19.84], [4, 22.84, -23.17], 0.61, 'alloy')
  })
  piece(33, 'B16', '右ステップステー', 'alloy', [1, 0, 0, -10], () => {
    plate(
      [
        [12.81, 22.64],
        [15.26, 22.17],
        [18.3, 24.32],
        [19.42, 33.32],
        [16.36, 30.63],
      ],
      -16.14,
      1.12,
      'alloy',
      0.09,
      [[16.53, 26.88, 0.79]]
    )
    hex(13, 24, -17.29, 0.67)
  })
  piece(33, 'D31', '右ヒールガード', 'satin', [3, 0, 0, -24], () => {
    plate(
      [
        [12.09, 25.87],
        [15.32, 25.91],
        [18, 31.12],
        [16.86, 33.31],
        [13.04, 29.66],
      ],
      -19.95,
      0.7,
      'satin',
      0.09
    )
    for (let i = 0; i < 4; i++) bar([13.63 + i * 0.66, 27, -20.28], [15.16 + i * 0.66, 30, -20.28], 0.16, 'gun')
  })
  for (const s of sides) {
    piece(38, s > 0 ? 'B27' : 'B28', 'ステップブラケット・' + side(s), 'cbSpark', [1, 0, 0, 10 * s], () => {
      plate(
        [
          [12.01, 21.72],
          [16.44, 21.81],
          [17.03, 24.22],
          [16.41, 25.14],
          [13.71, 24.41],
        ],
        s * (s > 0 ? 19.44 : 19.95),
        0.71,
        'cbSpark',
        0.06
      )
      if (s < 0) bar([16.46, 23.07, -19.79], [16.46, 23.07, -16.89], 0.77, 'cbSpark')
      hex(15.45, 22.95, s * (s > 0 ? 19.91 : 20.47), 0.43, 'gun')
    })
    piece(38, s > 0 ? 'B29' : 'B30', 'フットレスト・' + side(s), 'cbTyre alloy', [2, 0, 0, 19 * s], () => {
      const z = s > 0 ? 20.03 : -20.57
      bar([13.39, 22.95, z], [13.39, 22.95, z + s * 6.56], 0.87, 'alloy')
      box([13.39, 23.61, z + s * 3.6], [2.29, 1.03, 5.66], 'cbTyre', 0.42)
      for (let i = 0; i < 6; i++) box([13.39, 24.11, z + s * (1.3 + i * 0.81)], [1.99, 0.18, 0.34], 'satin', 0.08)
    })
  }
  piece(
    38,
    'B33',
    'シフトリンケージ',
    'silver satin',
    [6, 0, 0, 26],
    () => {
      tube(
        [
          [12.36, 21.94, 20.47],
          [9.19, 20.17, 20.46],
          [4.11, 21.67, 20.18],
        ],
        0.46,
        'satin'
      )
      bar([4.11, 21.67, 20.18], [4.11, 21.67, 24.17], 0.71, 'satin')
      bar([7, 21.42, 20.35], [4.21, 36.15, 19.14], 0.29, 'silver')
      for (const [x, y, z] of [
        [7, 21.42, 20.35],
        [4.21, 36.15, 19.14],
      ])
        hex(x, y, z, 0.69)
    },
    [33]
  )
  piece(38, 'C19', 'サイドスタンド', 'black', [4, 0, 0, 3], () => {
    hub(9.11, 18.94, 15.5, 1.87, 2.11, 'black', 0.72)
    bar([9.81, 19.54, 15.53], [32.35, 17.12, 16.72], 0.85, 'black')
    box([32.36, 17.28, 16.9], [3.43, 4.43, 1.31], 'black', 0.34)
    tube(
      [
        [27.45, 17.42, 16.38],
        [27.47, 16.49, 18.4],
        [28, 16.22, 21.28],
      ],
      0.35,
      'black'
    )
  })
  hardware(38, 'S4', 'スタンド固定ビス 1.2 × 4 mm', [9.11, 18.94, 13.66], [9.11, 18.94, 16.67], 0.6, [5, 0, 0, 5.5])
  piece(
    40,
    'D19',
    '車名プレート',
    'satin',
    [2, 14, 0, 0],
    () => {
      group([86.379, 54.44, 0], [0, 0, 0.405], () => {
        box([0, 0, 0], [0.87, 11.77, 18.78], 'satin', 0.31)
        label(
          [0.47, 0, 0],
          17.32,
          10.51,
          print(528, 320, (c, w, h) => {
            c.fillStyle = '#1e1f22'
            c.fillRect(0, 0, w, h)
            c.fillStyle = '#fff'
            c.textAlign = 'center'
            c.font = 'italic 900 119px Arial'
            c.fillText('CB', 264, 156)
            c.font = 'italic 900 60px Arial'
            c.fillText('1000', 242, 217)
            c.fillStyle = '#dd100e'
            c.fillText('F', 331, 217)
          }),
          pi / 2
        )
        for (const s of sides) bar([-0.36, 3.29, 5.81 * s], [-2.72, 3.29, 5.81 * s], 0.42, 'satin')
        for (const s of sides) bar([0.45, 4.62, 5.81 * s], [0.58, 4.62, 5.81 * s], 0.34, 'silver')
      })
    },
    [23]
  )
}
