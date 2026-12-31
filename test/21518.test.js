import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Vector3 } from 'three'
import * as xlr from '../src/kits/21518/index.js'
import { palette } from '../src/model/tools.js'
import { applyPlan } from '../src/motion.js'
import { VehicleEffects } from '../src/effects.js'
import { audit, distances } from '../scripts/clearance.js'
import { kits } from '../src/collection.js'

const model = xlr.build()
const parts = model.children
const numbers = xlr.steps.map((_, i) => i + 1)
const byCode = (code) => parts.filter((p) => p.userData.code === code)
const one = (code) => byCode(code)[0].userData
const inventory = [
  'A28 A29 A12 A14 A25 A26 A27 A33',
  'A17 A9 A23 J18',
  'C34 C42 C33 C50 A19 UA1A UA1B UA1C',
  'C1 C6 C51 J5 J41 J42 UA1D',
  'A18 C23 J33 J34 J37 J17 J43 L1 M1',
  'UA1E',
  'J10 J11 C22 UA1F UA1G',
  'J15 J16 J25 J39 C24 C25 A22 A24',
  'J21 J26 J1 J14 J29 UB3',
  'UB1 J36',
  'UA1H UA1I C35 J38 C14 C39',
  'J2 J3 J12 UA1J UA1K UA1L UA1M C36 C26 C40',
  'J27 J28 J6',
  'J19 J32 J4',
  'C44 C43 C47',
  'T136 S1 S2 J23 S5',
  'C20 UB1 J35',
  'C10 C11 C18 C19 V1 V1 A31',
  'J22 J20 C46 A30 UB2 J40',
  'T135 S3 S4 S6 S7 J13 J24',
  'UB2 C38 J7 J8 J31 J30 C12 C49 A4 UA1N UA1O',
  'C30 C29 C31 B2 A6 C15 C15 A15 C28 C27 C7 C8 C32 A10 A11',
  'C9 UA1P UA1Q UA2R',
  'A16 A2 A3 A8 A7 J9 C37 A21',
  'A20 N1 A5 A32',
  'X1 D1 B1',
  'Q1 C41 C21 V3 A13 V2 C16 C17 V1 V1 C13 C4',
]

test('XLR250R は BK18 の 27 工程、168 点。選択式のスタンドとナンバーは各 1 仕様', () => {
  const item = kits.find((k) => k.id === '21518')
  assert.equal(item.parts, parts.length)
  assert.equal(item.steps, numbers.length)
  assert.equal(numbers.length, 27)
  assert.equal(parts.length, 168)
  assert.equal(new Set(parts.map((p) => p.name)).size, 168)
  assert.equal(new Set(parts.map((p) => p.userData.code)).size, 162)
  for (const n of numbers) {
    const used = parts.filter((p) => p.userData.step === n)
    assert.deepEqual(used.map((p) => p.userData.code).sort(), inventory[n - 1].split(' ').sort(), '工程 ' + n)
    assert.ok(xlr.steps[n - 1].every(Boolean))
    assert.ok(xlr.workingParts(parts, n).length)
  }
  const lengths = [31, 24, 8, 8, 16, 56, 8, 76, 74, 37, 20, 30, 80, 17, 67, 26, 23, 56]
  for (const [i, mm] of lengths.entries()) {
    const code = (i === 17 ? 'UA2' : 'UA1') + String.fromCharCode(65 + i)
    assert.equal(one(code).lengthMM, mm, code)
  }
  assert.equal(byCode('C5').length, 0)
  assert.deepEqual(one('A13').marks, [21])
  assert.deepEqual(one('A7').marks, [2])
  assert.deepEqual(one('A8').marks, [1])
  assert.ok(one('A17').paints.includes('xlWhite'))
  assert.ok(one('N1').paints.includes('xlRed'))
  assert.ok(one('J7').paints.includes('xlBlue'))
  assert.equal(one('D1').mould[0], palette.bikeChrome[1])
  assert.equal(one('X1').mould[0], palette.clear[1])
  assert.equal(one('T135').mould[0], palette.rubber[1])
  for (const p of parts) {
    const d = p.userData
    assert.ok((d.paints.length || d.note) && d.paints.every((k) => xlr.paintRefs.has(palette[k][0])), p.name)
    assert.ok(d.mould.length === 4 && d.mould.every(Number.isFinite))
    assert.ok(Array.isArray(d.marks) && !d.marks.includes(35))
    assert.ok(xlr.visibleAt(d, d.step) && xlr.visibleAt(d, 27))
    assert.ok(p.children.length)
    for (const m of p.children)
      for (const key of ['position', 'normal', 'uv'])
        assert.ok(m.geometry.attributes[key].array.every(Number.isFinite), p.name)
  }
})

test('XLR250R の全長・全高、前後輪とスタンドの接地、実車諸元からの軸距', () => {
  const b = new Box3().setFromObject(model, true)
  const { x, y } = b.getSize(new Vector3())
  assert.ok(Math.abs(x - 180) < 0.01 && Math.abs(y - 120) < 0.01)
  for (const code of ['T135', 'T136', 'C4']) {
    const floor = new Box3().setFromObject(byCode(code)[0], true).min.y
    assert.ok(Math.abs(floor) < 0.01, code)
  }
  assert.ok(Math.abs(one('T136').axle - one('T135').axle - 1430 / 12) < 1e-6)
  assert.ok(one('T135').size.y > one('T136').size.y)
  assert.ok(one('T135').size.z < one('T136').size.z)
  assert.ok(one('J23').center.z < 0 && one('J24').center.z > 0)
})

test('XLR250R の部組みの合流、待機位置から終点までの連続性', () => {
  const moving = new Set()
  for (const [n, code, base] of [
    [5, 'L1', 'A28'],
    [9, 'J39', 'A29'],
    [16, 'T136', 'C43'],
    [18, 'C11', 'T136'],
    [20, 'T135', 'J22'],
    [22, 'A6', 'J7'],
  ]) {
    assert.ok(xlr.visibleAt(one(code), n) && !xlr.visibleAt(one(base), n))
    assert.ok(xlr.visibleAt(one(code), n + 1) && xlr.visibleAt(one(base), n + 1))
  }
  for (const n of numbers) {
    const moves = xlr.plan(parts, n)
    const reversed = xlr.plan([...parts].reverse(), n)
    assert.ok(moves.length)
    const prev = new Map()
    for (const [i, m] of moves.entries()) {
      assert.ok(m.parts.length && m.seconds > 0)
      assert.deepEqual(m.points, reversed[i].points)
      for (const p of m.parts) {
        if (prev.has(p)) assert.deepEqual(prev.get(p), m.points[0])
        prev.set(p, m.points.at(-1))
        assert.ok(xlr.visibleAt(p.userData, n))
        moving.add(p)
      }
    }
    for (const t of [0, 0.23, 0.47, 0.82, 1]) {
      applyPlan(moves, t)
      for (const p of prev.keys()) {
        assert.ok(p.position.toArray().every(Number.isFinite))
        if (t === 1) assert.ok(p.position.length() < 1e-6, p.name)
      }
    }
  }
  assert.deepEqual(
    parts.filter((p) => !moving.has(p)).map((p) => p.userData.code),
    ['A28']
  )
})

test('XLR250R の完成時 14,028 組、全取り付け経路と 0.3 mm 以内の近接関係', () => {
  const result = audit(parts, numbers, xlr)
  assert.equal(result.pairs, 14028)
  assert.equal(result.segments, 151)
  assert.deepEqual(result.collisions, [])
  assert.deepEqual(result.unseparated, [])
  const near = distances(parts)
  const reached = new Set(byCode('A28'))
  for (const p of reached) for (const q of parts) if (!reached.has(q) && near(p, q, 0.3) <= 0.3) reached.add(q)
  assert.deepEqual(
    parts.filter((p) => !reached.has(p)).map((p) => p.name),
    []
  )
})

test('角形単灯と左右別の V1、V3 の尾灯・制動灯、車体右の排気口', () => {
  const config = xlr.effects(xlr.view.scale)
  assert.equal(config.outlets.length, 1)
  assert.ok(config.outlets[0].z < 0 && config.axis.x > 0)
  for (const p of parts) for (const m of p.children) m.material = m.material.clone()
  const fx = new VehicleEffects(new Group(), parts, config)
  const intensity = (p) =>
    Math.max(...p.children.map(({ material: m }) => (m.emissive.getHex() ? m.emissiveIntensity : 0)))
  fx.toggle('smoke')
  fx.toggle('headlight')
  assert.ok(!fx.beam.visible && !fx.smoke.visible)
  fx.setEnabled(true)
  assert.ok(fx.beam.visible && fx.smoke.visible && intensity(byCode('X1')[0]) > 0)
  for (const [key, sign] of [
    ['left', 1],
    ['right', -1],
    ['hazard', 0],
  ]) {
    fx.toggle(key)
    const on = byCode('V1').filter(intensity)
    assert.equal(on.length, sign ? 2 : 4)
    if (sign) assert.ok(on.every((p) => sign * p.userData.center.z > 0))
    fx.update(0.38)
    assert.ok(byCode('V1').every((p) => !intensity(p)))
  }
  fx.toggle('tail')
  const glow = intensity(byCode('V3')[0])
  fx.toggle('brake')
  assert.ok(glow > 0 && intensity(byCode('V3')[0]) > glow)
  assert.equal(intensity(byCode('V2')[0]), 0)
})
