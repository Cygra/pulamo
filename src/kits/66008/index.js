import { model } from '../../model/tools.js'
import { axleX } from './parts.js'
import { running, outriggers } from './running.js'
import { chassis } from './chassis.js'
import { equipment, boards } from './equipment.js'
import { upper } from './upper.js'
import { cabAssembly } from './cab.js'
import { boomAssembly } from './boom.js'
import { details } from './details.js'
export { effects } from './details.js'
export { paintRefs } from './parts.js'
export { steps, info } from './guide.js'
export { visibleAt, workingParts, plan } from './assembly.js'

export const separationAxes = [
  [1, 0.15, 0],
  [1, -0.406, 0],
]
export const view = {
  scale: 1220 / 216,
  contacts: axleX.flatMap((x) => [
    [x, 24],
    [x, -24],
  ]),
  yaw: 2.61,
  pitch: 0.19,
  span: 985,
  centerY: 230,
}
export const angles = {
  1: [0.5, 0.45],
  3: [2.67, 0.44],
  4: [1.05, 0.27],
  6: [0.43, -0.51],
  7: [0.42, -0.36],
  9: [-0.7, 0.3],
  10: [3.9, 0.26],
  11: [0.69, 0.46],
  13: [1.02, 0.25],
  14: [2.52, 0.5],
  15: [2.58, 0.33],
  16: [2.67, 0.16],
  17: [2.61, 0.28],
  18: [1.11, 0.82],
  19: [0.34, 0.27],
  21: [2.61, 0.24],
  22: [0.53, 0.42],
  23: [2.52, 0.29],
  24: [0.42, 0.17],
  26: [2.58, 0.27],
  27: [0.74, 0.55],
  28: [0.64, -0.49],
  29: [2.68, 0.18],
}
export function build() {
  return model(
    () => {
      running()
      chassis()
      equipment()
      upper()
      cabAssembly()
      boomAssembly()
      boards()
      details()
      outriggers()
    },
    {},
    null
  )
}
