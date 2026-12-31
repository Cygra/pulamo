import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, Group, Vector3 } from 'three'
import * as kit from '../src/kits/66008/index.js'
import { palette } from '../src/model/tools.js'
import { applyPlan } from '../src/motion.js'
import { VehicleEffects } from '../src/effects.js'
import { audit, distances } from '../scripts/clearance.js'

const parts = kit.build().children
const codes = [
  'D4 E1 E2 E3 E4 E5 E6 PC1*2 E8*2',
  'N14 K12 K13 J11',
  'D4 E1 E2 E3 E4 E5 E6 PC1*2 E8*2',
  'Q10*2 R9*2 R3 R6 R7 J2 L8 L9 S6 A1 A2 U3*2 U4*2 A11 K7',
  'J3 K32 K33 S4 K30 K31 J8 Q2 Q11 K22 J12 K10 K11 K6 K28 K29 J1 PC3*8 S2 J15 S3',
  'D3*4 F7*2 F8*2 F5*2 F6*2 K26 K27 K8 K9 F3*2 F4*2',
  'T134*4 S5*4 S8*4',
  'L10 L11 L12 L13 L14 L15 N1',
  'N7 N8 N9 N12 N13 J9 J10 K5 K2 K3 K21 A10 K14 K15 L22 L17 E7 K24 U1*2 K19 K20 U5*2 W1',
  'N17 N18 N19 N20 N21 D1 K1 N15 A9 K23 U1*2 E7 L16 L21',
  'B16 UB1 B10 C12*2 D2*2 B15 B12 C4 B9 B5 B6 PC2 K25 B4 B3 B2 B8 C8',
  'C13 C3 C14 R4 U2 R5 U2 R8',
  'V1 V2 V3 V4',
  'Q16 Q14 Q15 Q6 Q5 J7 J14 J13 K17 K18 K4 K16',
  'A3 A14 A15 A12 A6 A8 A7 U7 U8*2',
  'T1 T2 J4 J5 J6 A16 A5',
  'T3 T4 A4 A13',
  'N2 N4 N23 N24 L1 L2 L23 L24 B1 B18',
  'C15 C16 C17 C18 C19 N6',
  'Q3 Q13 Q7 Q8 Q1',
  'Q12 Q4 C5 B17 C1 C10 C11 B7 B13 C2',
  'S1 S7 E7*2',
  '',
  'UB1',
  'L7 U6 C7 C6 N22 L18 L20 N5 L19 N16',
  'N10 N11 N3 L3 L4 L6 L5 U6*2 B14 C9',
  'F1*4 F2*4',
  'D1',
  'UB2 Q9 R1 R2',
]
const steps = codes.map((_, i) => i + 1)
test('WM08 の部品表、寸法、塗装と各ユニットの表示', () => {
  assert.equal(parts.length, 287)
  assert.equal(new Set(parts.map((p) => p.name)).size, 287)
  assert.equal(kit.steps.length, 29)
  const box = new Box3()
  for (const { children, userData: d } of parts) {
    assert.ok(children.length && (d.paints.length || d.note) && d.paints.every((k) => palette[k]))
    assert.ok(kit.visibleAt(d, d.step) && kit.visibleAt(d, 29))
    for (const { geometry: g } of children) {
      box.union(g.boundingBox)
      for (const k of ['position', 'normal', 'uv']) assert.ok(g.attributes[k].array.every(Number.isFinite))
    }
  }
  assert.deepEqual(
    box
      .getSize(new Vector3())
      .toArray()
      .map((x) => Math.round(x)),
    [216, 85, 69]
  )
  assert.ok(Math.abs(box.min.y) < 0.001)
  assert.equal(parts.filter((p) => p.userData.segment != null).length, 11)
  for (const n of steps) {
    const expected = codes[n - 1]
      .split(' ')
      .filter(Boolean)
      .flatMap((k) => {
        const [code, count = 1] = k.split('*')
        return Array(+count).fill(code)
      })
    assert.deepEqual(
      parts
        .filter((p) => p.userData.step === n)
        .map((p) => p.userData.code)
        .sort(),
      expected.sort()
    )
    assert.ok(kit.workingParts(parts, n).length)
    const moves = kit.plan(parts, n),
      prev = new Map()
    assert.ok(moves.length)
    for (const m of moves) {
      assert.ok(m.seconds > 0 && m.parts.length)
      for (const p of m.parts) {
        assert.ok(kit.visibleAt(p.userData, n))
        if (prev.has(p)) assert.deepEqual(prev.get(p), m.points[0])
        prev.set(p, m.points.at(-1))
      }
    }
    for (const t of [0, 0.37, 1]) {
      applyPlan(moves, t)
      for (const p of prev.keys())
        assert.ok(t === 1 ? p.position.length() < 0.0001 : p.position.toArray().every(Number.isFinite))
    }
  }
})
test('WM08 の 41,041 組、29 工程と取付面の近接', () => {
  const report = audit(parts, steps, kit)
  assert.equal(report.pairs, 41041)
  assert.equal(report.segments, 218)
  assert.deepEqual(report.collisions, [])
  assert.deepEqual(report.unseparated, [])
  const dist = distances(parts)
  const linked = new Set([parts.find((p) => p.userData.code === 'J1')])
  for (const a of linked) for (const b of parts) if (!linked.has(b) && dist(a, b, 0.3) <= 0.3) linked.add(b)
  assert.deepEqual(
    parts.filter((p) => !linked.has(p)).map((p) => p.name),
    []
  )
})
test('WM08 の作業灯・前照灯・方向指示器と排気管', () => {
  const spec = kit.effects(kit.view.scale)
  assert.equal(spec.outlets.length, 1)
  for (const p of parts) for (const m of p.children) m.material = m.material.clone()
  const fx = new VehicleEffects(new Group(), parts, spec)
  fx.setEnabled(true)
  fx.toggle('left')
  fx.toggle('headlight')
  fx.toggle('smoke')
  const lit = (p) => p.children.some((m) => m.material.emissiveIntensity > 0 && m.material.emissive.getHex() !== 0)
  assert.equal(fx.beam.children.length, 2)
  assert.equal(fx.smoke.visible, true)
  for (const p of parts) {
    const { lamp, side } = p.userData
    if (lamp === 'signal') assert.equal(lit(p), side === 1)
    if (lamp === 'work' || lamp === 'head') assert.ok(lit(p))
  }
})
