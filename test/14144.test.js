import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Vector3 } from 'three'
import * as kit from '../src/kits/14144/index.js'
import { audit, distances } from '../scripts/clearance.js'
import { applyPlan } from '../src/motion.js'
import { palette } from '../src/model/tools.js'
import { VehicleEffects } from '../src/effects.js'

const parts = kit.build().children
const steps = kit.steps.map((_, i) => i + 1)
const byCode = (code) => parts.filter((p) => p.userData.code === code)
const one = (code) => byCode(code)[0]

test('CB1000F の仕様 A は 40 工程。SE 用の部品と選択式のセンタースタンドを混ぜない', () => {
  assert.equal(steps.length, 40)
  assert.equal(parts.length, 191)
  assert.equal(new Set(parts.map((p) => p.name)).size, 191)
  const sprues = parts.filter((p) => !kit.customCode(p.userData.code))
  assert.equal(sprues.length, 159)
  assert.equal(new Set(sprues.map((p) => p.userData.code)).size, 145)
  const inventory = [
    'G12 G8',
    'G11 G3 G7 G14',
    'G6 G4 G2 D20 D18 G10 D17 D9',
    'B32 B34 G5',
    'D16 D15 B24 B24',
    'C12 C9 C20 C5',
    'C7 C8 D3',
    'C16 C16 S4 S4 B1',
    'B36 B37 PC PC B23 B31 B22 RV SP',
    'C1 C2 C15 S6',
    'C6 TR B5 B2 B39 Va',
    'C10 D1 D2',
    'S23 B41 B40 D32 PC',
    'RV RV C17 C17 S6',
    'Vb Vc C3 C4 D21',
    'D29',
    'D23 D33 D34 F1 F1 F3 H1 H2',
    'Vd Ve D35 B11',
    'B10 B15 D4',
    'B8 B4 B9 B3 E8 E7 E6 D36 S6',
    'E1 S2 S4',
    'D11 D10 B35 B35 D13 D14',
    'D30 Vf',
    'C11 C14 TF B6',
    'C13 B7',
    'G23 G23 E3 E3 G21 G22 A11 G1 B44 S18',
    'B38 B38 B18 G17 G18 G19 G20',
    'F2 F2 Vg Vh',
    'B17 S18',
    'D7 C21 F4 D22 D24 D24 F1 F1',
    'D8',
    'D5 D6 E2 F5 F6 B25 B26',
    'B13 B16 D31',
    'A5 A9 B14 B19',
    'A3 A4 D25 D26',
    'A6 A7 A10 B42 B42 S2 S2 S2 S2',
    'D12',
    'B33 B27 B28 B29 B30 C19 S4',
    'G16 G15 G9 G13 D27 D28 E4 E5 B20 B20 B21',
    'D19',
  ]
  for (const n of steps) {
    assert.deepEqual(
      parts
        .filter((p) => p.userData.step === n)
        .map((p) => p.userData.code)
        .sort(),
      inventory[n - 1].split(' ').sort(),
      '工程 ' + n
    )
    assert.ok(kit.workingParts(parts, n).length)
  }
  const marks = parts.flatMap((p) => p.userData.marks).sort((a, b) => a - b)
  assert.deepEqual(marks, [1, 2, 3, 4, 5, 6, 7, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 35, 36, 37, 45])
  const bounds = new Box3()
  for (const p of parts) {
    const { userData: d } = p
    assert.ok(
      p.children.length && (d.paints.length || d.note) && d.paints.every((k) => kit.paintRefs.has(palette[k][0])),
      p.name
    )
    assert.ok(kit.visibleAt(d, d.step) && kit.visibleAt(d, 40), p.name)
    for (const mesh of p.children) {
      for (const k of ['position', 'normal', 'uv']) assert.ok(mesh.geometry.attributes[k].array.every(Number.isFinite))
      bounds.union(mesh.geometry.boundingBox)
    }
  }
  const { x, y, z } = bounds.getSize(new Vector3())
  assert.ok(Math.abs(x - 178) < 0.03 && Math.abs(y - 109) < 0.03 && Math.abs(z - 73) < 0.03, [x, y, z].join('×'))
  assert.equal(one('TR').userData.center.x - one('TF').userData.center.x, 121.25)
})
test('CB1000F の部組み、両端の取付位置と連続移動を確認', () => {
  const moved = new Set()
  for (const n of steps) {
    const plan = kit.plan(parts, n),
      sorted = kit.plan([...parts].reverse(), n)
    assert.ok(plan.length > 0)
    const previous = new Map()
    for (const [i, m] of plan.entries()) {
      assert.ok(m.parts.length && m.seconds > 0)
      assert.deepEqual(m.points, sorted[i].points)
      for (const p of m.parts) {
        assert.ok(kit.visibleAt(p.userData, n))
        if (previous.has(p)) assert.deepEqual(previous.get(p), m.points[0])
        previous.set(p, m.points.at(-1))
        moved.add(p)
      }
    }
    for (const t of [0, 0.32, 0.84, 1]) {
      applyPlan(plan, t)
      for (const p of previous.keys()) {
        assert.ok(p.position.toArray().every(Number.isFinite))
        if (t === 1) assert.ok(p.position.length() < 1e-5, p.name)
      }
    }
  }
  assert.deepEqual(
    parts.filter((p) => !moved.has(p)).map((p) => p.userData.code),
    ['C12']
  )
  assert.equal(kit.visibleAt(one('G12').userData, 7), false)
  assert.equal(kit.visibleAt(one('G12').userData, 8), true)
  assert.equal(kit.visibleAt(one('TF').userData, 28), true)
  assert.equal(kit.visibleAt(one('TR').userData, 28), false)
  assert.equal(kit.visibleAt(one('TR').userData, 29), true)
})
test('CB1000F の 18,145 組と全取付経路を検査し、0.3 mm 以内の近接部品をたどる', () => {
  const check = audit(parts, steps, kit)
  assert.equal(check.pairs, 18145)
  assert.equal(check.segments, 181)
  assert.deepEqual(check.collisions, [])
  assert.deepEqual(check.unseparated, [])
  const d = distances(parts)
  const linked = new Set(byCode('G12'))
  for (const a of linked) for (const b of parts) if (!linked.has(b) && d(a, b, 0.3) <= 0.3) linked.add(b)
  assert.deepEqual(
    parts.filter((p) => !linked.has(p)).map((p) => p.name),
    []
  )
})
test('CB1000F は右側 1 本出し。前後 4 個のウインカーと独立した尾灯を点灯する', () => {
  const config = kit.effects(kit.view.scale)
  assert.equal(config.outlets.length, 1)
  assert.ok(config.outlets[0].z < 0)
  for (const p of parts) for (const mesh of p.children) mesh.material = mesh.material.clone()
  const effects = new VehicleEffects(new Group(), parts, config)
  const lit = (p) => p.children.some((m) => m.material.emissiveIntensity > 0 && m.material.emissive.getHex() !== 0)
  effects.toggle('headlight')
  effects.toggle('left')
  effects.toggle('smoke')
  assert.equal(effects.beam.visible, false)
  effects.setEnabled(true)
  assert.ok(effects.beam.visible && effects.smoke.visible && lit(one('F5')) && lit(one('F6')))
  assert.equal(byCode('F1').filter(lit).length, 2)
  assert.ok(
    byCode('F1')
      .filter(lit)
      .every((p) => p.userData.center.z > 0)
  )
  assert.equal(lit(one('H1')), false)
  effects.toggle('brake')
  assert.ok(lit(one('H1')))
  effects.toggle('hazard')
  assert.ok(byCode('F1').every(lit))
})
