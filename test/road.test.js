import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3, Group } from 'three'
import { audit, distances } from '../scripts/clearance.js'
import { applyPlan } from '../src/motion.js'
import { VehicleEffects } from '../src/effects.js'
import { kits } from '../src/collection.js'
import * as xjr from '../src/kits/20510/index.js'
import * as cbr from '../src/kits/14070/index.js'

for (const [id, kit, size, base, points] of [
  ['20510', xjr, [169], 119.58, 155],
  ['14070', cbr, [181, 98, 73], 124.17, 117],
]) {
  const model = kit.build(),
    parts = model.children
  const item = kits.find((k) => k.id === id)
  const ns = kit.steps.map((_, i) => i + 1)
  test(id + '　部品と外形寸法、部組みの経路', () => {
    assert.equal(item.parts, points)
    assert.equal(parts.length, points)
    assert.equal(item.steps, kit.steps.length)
    assert.equal(new Set(parts.map((p) => p.name)).size, points)
    const box = new Box3().setFromObject(model, true)
    const measured = box.getSize(new Vector3()).toArray()
    size.forEach((v, i) => assert.ok(Math.abs(v - measured[i]) < 0.15, measured.join(', ')))
    assert.ok(Math.abs(box.min.y) < 0.05)
    const axles = parts.filter((p) => p.userData.axle != null).map((p) => p.userData.axle)
    assert.equal(axles.length, 2)
    assert.ok(Math.abs(Math.abs(axles[1] - axles[0]) - base) < 0.01)
    for (const p of parts) {
      const d = p.userData
      assert.ok(d.paints.length && d.mould.length === 4 && Array.isArray(d.marks), p.name)
      assert.ok(kit.visibleAt(d, d.step) && kit.visibleAt(d, ns.length), p.name)
      for (const m of p.children)
        for (const k of ['position', 'normal', 'uv'])
          assert.ok(m.geometry.attributes[k].array.every(Number.isFinite), p.name)
    }
    for (const n of ns) {
      const plan = kit.plan(parts, n)
      assert.ok(plan.length > 0 && kit.workingParts(parts, n).length > 0)
      const moved = new Set()
      const previous = new Map()
      for (const m of plan) {
        assert.ok(m.parts.length && m.seconds > 0)
        for (const p of m.parts) {
          assert.ok(kit.visibleAt(p.userData, n))
          if (previous.has(p)) assert.deepEqual(m.points[0], previous.get(p))
          previous.set(p, m.points.at(-1))
          moved.add(p)
        }
      }
      for (const p of parts) if (p.userData.step === n) assert.ok(moved.has(p), p.name)
      for (const t of [0, 0.33, 0.67, 1]) applyPlan(plan, t)
      for (const p of moved) assert.ok(p.position.length() < 1e-7, p.name)
    }
  })
  test(id + '　ランナーの使用番号、複数使う部品と工程の合流', () => {
    const copyCounts =
      id === '20510'
        ? { 47: 2, 48: 2, 63: 2, 65: 2, 73: 2, 77: 4, 87: 4, 96: 2, 97: 2, 99: 2, 112: 4 }
        : { B1: 4, B3: 2, C12: 2, C13: 2, C17: 2, D7: 2, E5: 2 }
    const ns = id === '20510' ? { '': 116 } : { A: 8, B: 28, C: 26, D: 10, E: 6 }
    const expected = Object.entries(ns)
      .flatMap(([letter, count]) => Array.from({ length: count }, (_, i) => letter + (i + 1)))
      .filter((code) => id !== '20510' || !['83', '84', '114'].includes(code))
      .flatMap((c) => Array(copyCounts[c] || 1).fill(c))
    const numbered = parts.map((p) => p.userData.code).filter((c) => !kit.customCode(c))
    assert.deepEqual(numbered.sort(), expected.sort())
    const data = (code) => parts.find((p) => p.userData.code === code).userData
    const on = (code, n) => kit.visibleAt(data(code), n)
    if (id === '20510') {
      assert.ok(on('TR', 2) && !on('TF', 2) && on('TF', 3) && !on('TR', 3))
      assert.ok(!on('TF', 7) && on('TF', 9) && on('TR', 9))
      assert.ok(!on('111', 12) && on('111', 13))
      assert.ok(data('3').paints.includes('pearl'))
      assert.ok(data('3').marks.includes(26) && data('81').marks.includes(27))
      assert.equal(parts.filter((p) => p.userData.code === 'SP').length, 2)
    } else {
      assert.ok(!on('TF', 15) && on('TF', 16) && on('TR', 15))
      assert.ok(on('E4', 14) && !on('C11', 14) && on('C11', 15))
      assert.ok(data('A1').paints.includes('metalblack'))
      assert.deepEqual(data('A7').marks, [2])
      assert.deepEqual(data('A8').marks, [2])
      assert.equal(parts.filter((p) => p.userData.code.startsWith('V-')).length, 11)
    }
  })
  test(id + '　完成品と取付中の三角形および取り付け面の近接', () => {
    const { collisions, unseparated, pairs, segments } = audit(parts, ns, kit)
    assert.equal(pairs, (points * (points - 1)) / 2)
    assert.equal(segments, id === '20510' ? 160 : 122)
    assert.deepEqual(collisions, [])
    assert.deepEqual(unseparated, [])
    const near = distances(parts)
    const reached = new Set([parts[0]])
    for (const a of reached) for (const b of parts) if (!reached.has(b) && near(a, b, 0.3) <= 0.3) reached.add(b)
    assert.deepEqual(
      parts.filter((p) => !reached.has(p)).map((p) => p.name),
      []
    )
  })
  test(id + '　左右別のウインカーと排気口の本数', () => {
    for (const p of parts) for (const m of p.children) m.material = m.material.clone()
    const e = new VehicleEffects(new Group(), parts, kit.effects(kit.view.scale))
    assert.equal(e.smoke.material.uniforms.outlets.value.length, id === '20510' ? 1 : 2)
    e.setEnabled(true)
    for (const [switchName, kind, n] of [
      ['left', 'left', 2],
      ['right', 'right', 2],
      ['headlight', 'head', 1],
      ['tail', 'rear', 1],
    ]) {
      e.toggle(switchName)
      const on = parts.filter((p) =>
        p.children.some((m) => m.material.emissive.getHex() !== 0 && m.material.emissiveIntensity > 0)
      )
      assert.equal(on.length, n)
      for (const p of on) assert.equal(p.userData.lamp, kind)
      e.toggle(switchName)
    }
  })
}
