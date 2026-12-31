import { Group } from 'three'
import { sides, vec, palette } from '../model/tools.js'
import { exhaustX, exhaustY, exhaustZ } from './parts.js'

export function truckEffects(scale) {
  const position = (p) => vec(p).multiplyScalar(scale)
  return {
    outlets: sides.map((s) => position([exhaustX, exhaustY, s * exhaustZ])),
    lights(parts, group, texture, lamp, beamAt) {
      const rows = parts.filter((p) => p.userData.lamp)
      const lamps = (kind, keys, color, diameter, filter = () => true) => {
        const lights = rows
          .filter((p) => p.userData.lamp === kind && filter(p.userData))
          .map((p) => {
            const { center } = p.userData
            const materials = p.children
              .filter((m) => m.isMesh)
              .map((m) => m.material)
              .filter((m) => keys.some((k) => m.name === palette[k][0]))
            const direction =
              kind === 'marker' ? [0, 0, Math.sign(center.z)] : [center.x > 0 || kind === 'tail' ? 1 : -1, 0, 0]
            return lamp(group, texture, position(center.toArray()).toArray(), direction, diameter, color, materials)
          })
        return (level) => lights.forEach((light) => light(level))
      }
      const beam = new Group()
      for (const s of sides) beam.add(beamAt(position([-183.15, 40.16, s * 29]).toArray()))
      group.add(beam)
      const head = lamps('head', ['bulb', 'lemon'], 0xffe6b1, 68)
      const signs = lamps('sign', ['decal'], 0x86f4ff, 26)
      const outline = lamps('marker', ['orange', 'green'], 0xff7e18, 16)
      const rear = lamps('tail', ['stop'], 0xff1305, 42)
      const indicators = sides.map((s) => {
        const front = lamps(s > 0 ? 'left' : 'right', ['orange'], 0xff8a00, 52)
        const back = lamps('signal', ['lemon'], 0xff9900, 49, (d) => d.side === s)
        return (on) => {
          front(on ? 2 : 0)
          back(on ? 2 : 0)
        }
      })
      return {
        beam,
        indicators,
        rear,
        head: (level) => {
          head(level)
          outline(level * 0.61)
          signs(level * 0.21)
        },
      }
    },
  }
}
