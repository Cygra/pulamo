import { model } from './tools.js'
import { engine, exhaust } from './engine.js'
import { frame } from './frame.js'
import { wheels } from './wheels.js'
import { body, fairing } from './body.js'

export function motorcycle() {
  return model(() => {
    engine()
    frame()
    wheels()
    exhaust()
    body()
    fairing()
  })
}
