import { sides, vec } from './kit.js'
import { lampX, lampY } from './front.js'
import { outlet, axis } from './exhaust.js'

export function effects(scale) {
  const scaled = (p) => vec(p).multiplyScalar(scale)
  return {
    outlets: [scaled(outlet)],
    axis: vec(axis),
    lights(parts, group, texture, lamp, beamAt) {
      const materials = (...keys) =>
        parts.filter((p) => keys.includes(p.userData.code)).flatMap((p) => p.children.map((m) => m.material))
      const position = scaled([lampX, lampY, 0]).toArray()
      const head = lamp(
        group,
        texture,
        position,
        [-1, 0, 0],
        226,
        0xedf7ff,
        materials('F5', 'F6').filter((m) => m.name !== 'セミグロスブラック')
      )
      const beam = beamAt(position)
      group.add(beam)
      const rear = lamp(
        group,
        texture,
        scaled([81.23, 68.53, 0]).toArray(),
        [1, 0, 0],
        182,
        0xff1706,
        materials('H1', 'F3')
      )
      const indicators = sides.map((s) => {
        const signals = parts
          .filter((p) => p.userData.code === 'F1' && s * p.userData.center.z > 0)
          .map((p) => {
            const c = p.userData.center
            return lamp(
              group,
              texture,
              scaled(c.toArray()).toArray(),
              [Math.sign(c.x), 0, s * 0.23],
              91,
              0xff8a05,
              p.children.map((m) => m.material)
            )
          })
        return (on) => signals.forEach((signal) => signal(on ? 2.31 : 0))
      })
      return { head, beam, rear, indicators }
    },
  }
}
