import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { VehicleEffects } from '../src/effects.js'
import { motorcycle } from '../src/model/index.js'
import { palette } from '../src/model/tools.js'

const parts = motorcycle().children

function setup() {
  // Studio と同じく左右で材質を共有しない。
  for (const p of parts) for (const mesh of p.children) mesh.material = mesh.material.clone()
  const effects = new VehicleEffects(new Group(), parts)
  effects.setEnabled(true)
  return effects
}

function brightness(code) {
  const part = parts.find((p) => p.userData.code === code)
  return Math.max(...part.children.map(({ material }) => material.emissive.r * material.emissiveIntensity))
}

test('展示照明は点滅中も暗さを保ち、最後の灯火を消すと排気中でも元に戻る', () => {
  const effects = setup()
  effects.toggle('smoke')
  assert.equal(effects.lightsOn, false)
  for (const name of ['left', 'right', 'hazard', 'headlight', 'tail', 'brake']) {
    effects.toggle(name)
    assert.equal(effects.lightsOn, true)
    effects.update(0.4)
    assert.equal(effects.lightsOn, true)
    effects.toggle(name)
    assert.equal(effects.lightsOn, false)
  }
  effects.toggle('headlight')
  effects.toggle('tail')
  effects.toggle('headlight')
  assert.equal(effects.lightsOn, true)
  effects.setEnabled(false)
  assert.equal(effects.lightsOn, false)
  effects.setEnabled(true)
  assert.equal(effects.lightsOn, true)
})

test('ウインカーは車体の左右別に前後が同期し、ハザードは四灯が同時に点滅する', () => {
  const effects = setup()
  const lit = () => ['F1', 'F3', 'F4', 'F5'].filter((code) => brightness(code) > 0)
  assert.deepEqual(lit(), [])
  effects.toggle('left')
  assert.deepEqual(lit(), ['F3', 'F5'])
  assert.ok(effects.update(0.4))
  assert.deepEqual(lit(), [])
  effects.update(0.4)
  assert.deepEqual(lit(), ['F3', 'F5'])
  effects.toggle('right')
  assert.deepEqual(lit(), ['F1', 'F4'])
  effects.toggle('hazard')
  assert.deepEqual(lit(), ['F1', 'F3', 'F4', 'F5'])
  effects.update(0.4)
  assert.deepEqual(lit(), [])
  effects.toggle('hazard')
  assert.equal(effects.update(0.4), false)
  assert.deepEqual(lit(), [])
})

test('前照灯の光束はレンズから車体前方だけに伸び、単体表示中は消える', () => {
  const effects = setup()
  const { beam } = effects
  const lens = parts.find((p) => p.userData.code === 'F6')
  assert.ok(lens.children.some((mesh) => mesh.geometry.boundingBox.containsPoint(beam.position)))
  assert.ok(beam.geometry.boundingBox.min.x < 0 && beam.geometry.boundingBox.max.x === 0)
  effects.toggle('tail')
  assert.equal(beam.visible, false)
  effects.toggle('headlight')
  assert.equal(beam.visible, true)
  effects.setEnabled(false)
  assert.equal(beam.visible, false)
  effects.setEnabled(true)
  assert.equal(beam.visible, true)
  effects.toggle('headlight')
  assert.equal(beam.visible, false)
})

test('ブレーキを解除すると元の尾灯の明るさに戻り、展示を離れると発光と排気が止まる', () => {
  const effects = setup()
  effects.toggle('headlight')
  assert.ok(brightness('F6') > 0 && brightness('E12') > 0)
  assert.equal(brightness('F7'), 0)
  effects.toggle('tail')
  const tail = brightness('F7')
  assert.ok(tail > 0)
  effects.toggle('brake')
  assert.ok(brightness('F7') > tail)
  effects.toggle('brake')
  assert.equal(brightness('F7'), tail)
  assert.equal(brightness('B8'), 0)
  assert.equal(effects.update(0.1), false)
  effects.toggle('smoke')
  assert.ok(effects.smoke.visible && effects.update(0.1))
  const outlets = effects.smoke.material.uniforms.outlets.value
  for (const p of parts.filter((p) => p.userData.code === 'E1')) {
    const tip = p.children.find((mesh) => mesh.material.name === palette.flat[0])
    assert.ok(outlets.some((outlet) => tip.geometry.boundingBox.containsPoint(outlet)))
  }
  effects.setEnabled(false)
  assert.equal(brightness('F6') + brightness('F7'), 0)
  assert.equal(effects.smoke.visible, false)
  assert.equal(effects.update(0.1), false)
  effects.setEnabled(true)
  assert.equal(brightness('F7'), tail)
  assert.ok(effects.smoke.visible)
  effects.toggle('smoke')
  assert.equal(effects.smoke.visible, false)
})
