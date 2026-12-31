import { marks } from './markings.js'
import { fairing } from './fairing.js'
import { model } from './tools.js'
import { engine, exhaust } from './engine.js'
import { frame } from './frame.js'
import { wheels } from './wheels.js'
import { body } from './body.js'

export function motorcycle() {
  return model(() => {
    engine()
    frame()
    wheels()
    exhaust()
    body()
    fairing()
  }, marks)
}
