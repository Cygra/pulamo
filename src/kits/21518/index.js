import { head, tail } from './trim.js'
import { tank, seat } from './body.js'
import { handle } from './bar.js'
import { steering, forkAssembly } from './front.js'
import { pedals, exhaust, outlet } from './controls.js'
import { model, finish, front, rear, slope, lights, ground } from './parts.js'
import { motor, skid } from './motor.js'
import { wheels, swing } from './running.js'
import { frame, mudguard, intake } from './frame.js'
export * from './routes.js'
export { paintRefs } from './parts.js'
export const separationAxes = [
  [slope, 1, 0],
  [-4.63, 22.44, 0],
]
export function build() {
  const bike = model(
    () => {
      frame()
      mudguard()
      intake()
      motor()
      pedals()
      skid()
      exhaust()
      swing()
      wheels()
      steering()
      forkAssembly()
      handle()
      tank()
      seat()
      head()
      tail()
    },
    {},
    null
  )
  finish(bike.children)
  for (const p of bike.children) {
    const s = { S1: -1, S2: 1, S3: -1, S4: 1, J23: -1, J24: 1 }[p.userData.code]
    if (s) p.userData.move = p.userData.code.startsWith('J') ? [3, 0, 0, 18 * s] : [1, 0, 0, 10 * s]
  }
  return bike
}

export const view = {
  scale: 1220 / 180,
  contacts: [
    [front.x, 0],
    [rear.x, 0],
  ],
  yaw: 2.63,
  pitch: 0.16,
  span: 1190,
  centerY: 361,
}
export const effects = (scale) => lights(scale, [[outlet[0], outlet[1] - ground, outlet[2]]], [1, 0.14, 0])
export { steps, info } from './guide.js'
