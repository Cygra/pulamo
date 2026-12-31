import { print } from './tools.js'

// 14016 の台紙番号。左右に同じ図案を貼る場合も、文字は表側から読む。
export const marks = {
  CW: [1, 4, 12],
  A6: [2],
  A5: [5],
  A4: [3, 6, 13],
  C6: [7, 8],
  A7: [9, 11, 18],
  B7: [10],
  C7: [14],
  C9: [14],
  D20: [15],
  E3: [16],
  B12: [17],
}

// 台紙上の比率で作図。ブラウザーの代替フォントや字詰めには依存しない。
const artwork = {
  HONDA: [
    400,
    46,
    `
    M0 1H38V10H29V18H51V10H42V1H80V10H72V36H80V45H42V36H51V27H29V36H38V45H0V36H8V10H0Z
    M82 23C82 7 98 0 120 0C142 0 157 7 157 23S142 46 120 46C98 46 82 39 82 23Z
    M104 23C104 32 109 37 120 37S135 32 135 23S130 9 120 9S104 14 104 23Z
    M158 1H193L218 29V10H209V1H240V10H232V45H206L180 16V36H189V45H158V36H166V10H158Z
    M243 1H290C311 1 320 9 320 23S310 45 290 45H243V36H251V10H243Z
    M273 10V36H284C294 36 298 32 298 23S294 10 284 10Z
    M319 45V36H325L341 10H333V1H371L393 36H400V45H361V36H369L366 31H342L339 36H347V45Z
    M347 23H361L354 11Z`,
  ],
  CX500: [
    498,
    80,
    `
    M8 0H87Q96 0 96 9V31H76V17H21V63H76V49H96V71Q96 80 87 80H8Q0 80 0 72V8Q0 0 8 0Z
    M98 0H119V8L148 28L177 8V0H198V15L162 40L198 65V80H177V72L148 52L119 72V80H98V65L134 40L98 15Z
    M201 0H297V16H221V29H288Q297 29 297 38V71Q297 80 288 80H201V63H277V45H201Z
    ${[300, 400]
      .map(
        (x) => `M${x + 9} 0h78q10 0 10 10v60q0 10 -10 10h-78q-9 0 -9 -9v-62q0 -9 9 -9Z
      M${x + 20} 16v48h56v-27l6 -11v-10Z`
      )
      .join('')}`,
  ],
  TURBO: [
    386,
    60,
    `
    M0 0H73V14H45V60H28V14H0Z
    M76 0H92V40Q92 46 98 46H130Q136 46 136 40V0H152V44Q152 60 136 60H92Q76 60 76 44Z
    M156 0H218Q231 0 231 12V25Q231 31 224 33Q231 35 231 42V60H215V46Q215 40 209 40H172V60H156Z
    M172 14V26H211Q215 26 215 22V18Q215 14 211 14Z
    M235 0H296Q309 0 309 12V21Q309 27 303 30Q310 32 310 40V48Q310 60 296 60H235Z
    M251 13V24H289Q294 24 294 18Q294 13 289 13Z M251 36V47H289Q294 47 294 41Q294 36 289 36Z
    M328 0H371Q386 0 386 15V45Q386 60 371 60H328Q313 60 313 45V15Q313 0 328 0Z
    M335 14Q329 14 329 20V40Q329 46 335 46H364Q370 46 370 40V20Q370 14 364 14Z`,
  ],
}

export function stamp(c, word, x, y, w, h, color, direction = 1, angle = 0) {
  const [width, height, d] = artwork[word]
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale((direction * w) / width, h / height)
  c.translate(-width / 2, -height / 2)
  c.fillStyle = color
  c.fill(new Path2D(d), 'evenodd')
  c.restore()
}
export function badge(word, color) {
  return print(1024, 184, (c, w, h) => stamp(c, word, w / 2, h / 2, w - 4, h - 4, color))
}
export function noseMark() {
  // ⑫ はルームミラーで読める鏡文字。白抜きの字の下と右に赤い影だけが残る。
  return print(1536, 288, (c, w, h) => {
    stamp(c, 'TURBO', w / 2 + 13, h / 2 + 17, 1490, 232, '#f2230e', -1)
    stamp(c, 'TURBO', w / 2 - 13, h / 2 - 17, 1490, 232, '#fffdf5', -1)
  })
}
export function sideBadge(c, x, y, side) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.12)
  c.scale(side, 1)
  stamp(c, 'CX500', 1.2, 1.7, 94, 16, '#17141b')
  stamp(c, 'CX500', 0, 0, 94, 16, '#ff3b14')
  stamp(c, 'TURBO', 1, 14, 55, 8, '#34333a')
  stamp(c, 'TURBO', 0, 13, 55, 8, '#eeeef1')
  c.restore()
}
export function numberPlate() {
  return print(720, 600, (c, w, h) => {
    c.fillStyle = '#cd3327'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#16171d'
    c.fillRect(10, 10, w - 20, h - 20)
    stamp(c, 'CX500', 360, 231, 642, 152, '#f5f5ee')
    stamp(c, 'TURBO', 360, 376, 474, 81, '#f5f5ee')
  })
}
