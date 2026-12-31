import { BoxGeometry, Group, Mesh } from 'three'
import { mat, sides } from '../model/tools.js'

// 切り落とす部分は製品の一部であり、組立点数には含めない。各部品の座標で加工前の形を作る。
function offcut(parent, material, x, y, z, w, h, d) {
  const block = new Mesh(new BoxGeometry(w, h, d), mat(material))
  block.position.set(x, y, z)
  parent.add(block)
  return block
}
export function machining(part) {
  const { code, center } = part.userData
  const cutAt = {
    RUB: 4,
    I24: 5,
    CAB: 6,
    'F#M25': 15,
    'F#M1': 15,
    'F#M2': 15,
    'F#O26': 17,
    'F#O27': 17,
    I1: 20,
    'MMG-G12': 21,
    T8: 22,
    'T-N1': 25,
    'T-N11': 27,
    'T-N12': 27,
    K2N12: 28,
  }[code]
  if (!cutAt) return null
  const stock = new Group()
  const side = Math.sign(center.z)
  if (code === 'RUB') {
    offcut(stock, 'flat', -67.63, 20.2, 29 * side, 0.49, 2, 23)
    offcut(stock, 'flat', -67.63, 11.7, 40.5 * side, 0.49, 15, 2)
  }
  if (code === 'I24') for (const s of sides) offcut(stock, 'scarlet', -117, 36.95, 33 * s, 1.8, 3.6, 1.8)
  if (code === 'F#M25') for (const s of sides) offcut(stock, 'chrome', -175.7, 89.64, s * 9, 0.9, 2.1, 0.9)
  if (code === 'F#M1' || code === 'F#M2')
    for (const y of [67, 81]) offcut(stock, 'chrome', -143.16, y, side * 36.66, 0.7, 0.7, 1.66)
  if (code === 'F#O26' || code === 'F#O27') offcut(stock, 'chrome', -179.94, 73, side * 51.09, 2, 0.78, 0.78)
  if (code === 'I1') for (const s of sides) offcut(stock, 'scarlet', -178.2, 37.41, 13 * s, 2.1, 4.4, 2.1)
  if (code === 'MMG-G12') for (const y of [38, 81]) offcut(stock, 'chrome', -117, y, 0, 1.1, 3.1, 1.1)
  if (code === 'T-N11' || code === 'T-N12') offcut(stock, 'chrome', 179.45, 47.5, 20 * side, 1.1, 2.66, 4.8)
  if (code === 'CAB') {
    for (const s of sides) offcut(stock, 'wood', -180.66, 42.79, 36.22 * s, 1.2, 9.97, 1.6)
    const glyphs = [
      '111100100111100100100000',
      '101101101101101101111000',
      '111100100111001001111000',
      '111101101101101101111000',
    ]
    glyphs.forEach((g, i) =>
      [...g].forEach((p, j) => {
        if (p === '1')
          offcut(
            stock,
            'wood',
            -181.17,
            56.95 - 0.62 * Math.floor(j / 3),
            -12.66 + i * 8 + (j % 3) * 0.66,
            0.36,
            0.65,
            0.69
          )
      })
    )
  }
  if (code === 'T-N1') {
    for (const y of [11.86, 18, 24.14]) offcut(stock, 'chrome', -31.08, y, 39.32, 35.5, 1.72, 1.72)
    offcut(stock, 'chrome', -44, 18, 38, 1.85, 12.5, 1.85)
    const brace = offcut(stock, 'chrome', -44, 29.78, 33.355, 1.85, Math.hypot(11.32, 9.29), 1.85)
    brace.rotation.x = Math.atan2(-9.29, 11.32)
    offcut(stock, 'chrome', -44, 41.1, 28.71, 1.85, 11.32, 1.85)
    stock.scale.z = side
  }
  if (code === 'T8') for (const s of sides) offcut(stock, 'scarlet', -64.5, 47.44, 13 * s, 30, 1.37, 1.12)
  if (code === 'K2N12') for (const s of sides) offcut(stock, 'white', 181.89, 27, 13 * s, 1.36, 4, 4)
  return { stock, cutAt }
}
