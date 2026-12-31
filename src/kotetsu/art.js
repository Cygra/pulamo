import { print, tau } from '../model/tools.js'

// D9 と縦書きの D20〜26。後板の正面から見た順に、ロープ、小判、小槌、文字を描く。
export function tailArt() {
  return print(1152, 784, (c) => {
    const navy = '#13152e',
      gold = '#e7b943',
      red = '#bd2e21',
      cream = '#fff6d2'
    const path = (shape, fill, stroke = navy, w = 5) => {
      const p = new Path2D(shape)
      if (fill) {
        c.fillStyle = fill
        c.fill(p)
      }
      if (stroke) {
        c.lineWidth = w
        c.strokeStyle = stroke
        c.stroke(p)
      }
    }
    const oval = (x, y, a, b, color, stroke = navy, width = 5) => {
      c.beginPath()
      c.ellipse(x, y, a, b, 0, 0, tau)
      c.fillStyle = color
      c.fill()
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke()
    }
    for (let j = 0; j < 18; j++) {
      c.save()
      c.translate(176 + ((j * 181) % 402), 465 + ((j * 83) % 178))
      c.rotate(0.8 * Math.sin(j * 12))
      oval(0, 0, 19, 10, gold)
      oval(0, 0, 9, 5, '#a57025', navy, 2)
      c.restore()
    }
    c.lineCap = 'round'
    const thread = 'M508 337 C790 326 537 603 759 521 S720 204 713 357 S1020 427 864 241 Q805 182 920 113'
    path(thread, null, navy, 36)
    c.setLineDash([19, 16])
    path(thread, null, cream, 32)
    c.setLineDash([])
    for (let j = 0; j < 14; j++) {
      const x = 900 + j * 4
      path('M' + x + ' 126 q -12 -68 108 -72', null, j % 2 ? navy : '#4b548d', 5)
    }
    c.save()
    c.translate(430, 291)
    c.rotate(-0.63)
    path('M-172 -126 L167 -126 Q204 -36 177 126 L-172 126Z', red)
    for (const s of [-1, 1]) {
      oval(s * 157, 0, 73, 135, navy, gold, 15)
      oval(s * 157, 0, 58, 111, cream)
      oval(s * 157, 0, 43, 95, navy)
    }
    path('M-90 -93 Q-101 -190 -15 -210 L70 -195 L64 -86Z', gold)
    path('M-74 -92 Q-91 -182 -12 -186 L51 -178 L39 -98Z', red)
    path('M-86 -79 L-50 -169 L76 -123 L68 -47Z', navy, gold, 7)
    path('M-59 -66 L-16 -140 L52 -92 L19 -24Z', cream)
    c.font = 'bold 51px serif'
    c.fillStyle = navy
    c.fillText('福', -26, -65)
    for (let i = 0; i < 5; i++) {
      const x = -94 + i * 43,
        y = 33 + (i % 2) * 53
      for (let j = 0; j < 5; j++)
        oval(x + 16 * Math.cos((tau * j) / 5), y + 16 * Math.sin((tau * j) / 5), 14, 14, cream, navy, 2)
      oval(x, y, 7, 7, gold)
    }
    c.restore()
    c.fillStyle = '#fcf0c8'
    c.strokeStyle = '#605442'
    c.lineWidth = 3.4
    c.textAlign = 'center'
    const verse = [
      '天下の御法度',
      '知っちゃいるが',
      'いいじゃないか',
      '人生一度',
      'スカッと咲かせて',
      'やろうじゃないか',
      'それが男の意気地',
    ]
    c.font = '900 61px serif'
    verse.forEach((line, i) => {
      const x = 1043 - i * 154
      Array.from(line).forEach((ch, j) => {
        const y = 94 + (i % 2) * 64 + j * 71
        c.strokeText(ch, x, y)
        c.fillText(ch, x, y)
      })
    })
    for (const x of [56, 1096]) {
      c.save()
      c.translate(x, 723)
      path('M-40 34 L0 -34 L40 34 Z', red, cream, 4)
      c.restore()
    }
    path('M924 681 L1007 681 L965 750 Z', null, cream, 8)
    c.fillStyle = '#ece7de'
    c.font = 'bold 19px serif'
    c.fillText('最大積載量', 829, 776)
  })
}
