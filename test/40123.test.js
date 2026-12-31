import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3, Group } from 'three'
import * as soya from '../src/kits/40123/index.js'
import { applyPlan } from '../src/motion.js'
import { palette } from '../src/model/tools.js'
import { VehicleEffects } from '../src/effects.js'
import { audit, distances } from '../scripts/clearance.js'

const ship = soya.build()
const parts = ship.children
const codes = [
  'A11 A18 A19 A20 A21 A36 A39 C31 MA123*2 MA124*2 MA125*2 MA126*2',
  'A1 A2 A9 C6 C23 C25 C29 E16 T3',
  'A12 A13 C1 C7 C10 C11 C17 C26 C27 K18*4 L12*2 L15*2 L16*2 L17*2',
  'A5 A6 E7 G10',
  'A7 A8 A14 A15 A27 C24 E15 L7*2 L8*2 L9*2 L14*2 L18*2 MA20 MA21 MA51 MA52 MA71 MA89 MA94 MA95 MA96 MA114 MA136*2',
  'M1 M2 M3 M13 M14 M16 M17 M29 M30 M31 M32 M33 M34',
  'A16 A17 A23 A24 C28 E3 E10 E11 E18 T1 T2 V1 V4 V5',
  'A25 A26 C32 E1 E2 E12 E13 E17 E21 K9 K17 M5 M23 MA23 MA24 MA69 MA70 MA72 MA83 MA84 MA85 MA86 MA87 MA88 MA131 MA132 V2 V3',
  'A4 A34 A37 A38 C22 G12 G15 M21 M27 MA25 MA30 MA36 MA38 MA42 MA47 MA60 MA61 MA137 UB1*2',
  'A30 A31 A35 C21 E19 E20 MA26 MA27 MA130*2',
  'C9 K1*2 M7 MA11 MA12 MA81 MA82 MA97 MA115 MA140*2',
  'A22 C2 C3 C4 C12 C13 G2 G3 K2*2 K24*2 K25*2 MA45*2',
  'C8 C14 G16 K1*6 K16*2 K18*3 K19*2 K29 L11*4 M8 M18 MA9 MA10 MA14 MA16*2 MA17 MA29 MA31 MA37 MA40 MA41',
  'E5 E6 G8 G9 G11',
  'J10*2 J11*2 K12*2',
  'C33 E8 K9 K17 K23*2 K27*2 M15 M19 M20 M22 M24 M28',
  'C5 C15 C16 C18 C19 G4 K4*2 K10*2 K14*2 K21*2 M25 MA43 MA44 MA56 MA57 MA63*2 MA67 MA80 MA92 MA93',
  'E4 E14 K18*3 L2*2 L13*2 MA73*2',
  'MA13 MA50*2 MA76 MA77 R1 R6 R7 R8*2 R10 R11 R12 R13*2 R16 R17 R18 S1*2 S2*2 S6*2 S8*4 S9*4 S10*2 S11*2',
  'A33 C20 K2*2 K5*2 K8*2 K11*2 K15*2 M4 M6 M10 M11 M12 MA4 MA5 MA6 MA28 MA74',
  'A32 K2*2 K3*2 K6*2 K7*2 K28*2 M9 M26 MA1 MA2 MA3 MA28 MA74 UB2*2',
  'A28 A29 F1*2 G1',
]
const numbers = codes.map((_, i) => i + 1)
const byCode = (code) => parts.find((p) => p.userData.code === code)
test('40123 の船体寸法、工程別の部品表、エッチングとマーク', () => {
  assert.equal(parts.length, 370)
  assert.equal(soya.steps.length, 22)
  assert.equal(new Set(parts.map((p) => p.name)).size, 370)
  assert.equal(new Set(parts.map((p) => p.userData.code)).size, 282)
  assert.equal(parts.filter((p) => p.userData.code.startsWith('MA')).length, 94)
  const box = new Box3().setFromObject(ship)
  assert.ok(Math.abs(box.getSize(new Vector3()).x - 239) < 0.001)
  assert.equal(box.min.y, 0)
  for (const { name, userData: d, children } of parts) {
    assert.ok(children.length && d.paints.every((k) => palette[k]) && (d.note || d.paints.length), name)
    assert.ok(soya.visibleAt(d, d.step) && soya.visibleAt(d, 22), name)
    for (const { geometry: g } of children)
      for (const attr of ['position', 'normal', 'uv']) assert.ok(g.attributes[attr].array.every(Number.isFinite), name)
  }
  for (const n of numbers) {
    const ids = codes[n - 1].split(' ').flatMap((key) => {
      const [code, count = 1] = key.split('*')
      return Array(+count).fill(code)
    })
    assert.deepEqual(
      parts
        .filter((p) => p.userData.step === n)
        .map((p) => p.userData.code)
        .sort(),
      ids.sort(),
      '工程 ' + n
    )
  }
  assert.deepEqual(byCode('C24').userData.marks, [15])
  assert.deepEqual(byCode('G1').userData.marks, [24])
  assert.ok(byCode('A11').userData.paints.includes('sKeel'))
  assert.equal(soya.paintRefs.get(palette.sHull[0]), 'H14 / C59')
})
test('宗谷の部組みの待機と取付、2 機のローター、完成時の展示台', () => {
  const present = (code, n) => soya.visibleAt(byCode(code).userData, n)
  for (const [id, n] of [
    ['A30', 17],
    ['C9', 18],
    ['M1', 20],
    ['M31', 21],
    ['R10', 20],
    ['MA76', 21],
    ['MA77', 21],
  ]) {
    assert.ok(present(id, n))
    if (byCode(id).userData.step !== n - 1) assert.ok(!present(id, n - 1))
  }
  assert.ok(byCode('MA76').userData.size.z > 3 * byCode('MA77').userData.size.z)
  const moved = new Set()
  for (const n of numbers) {
    const moves = soya.plan(parts, n)
    assert.ok(soya.workingParts(parts, n).length)
    assert.ok(moves.length)
    for (const m of moves) {
      assert.ok(m.seconds > 0)
      for (const p of m.parts) {
        assert.ok(soya.visibleAt(p.userData, n))
        moved.add(p)
      }
    }
    for (const t of [0, 0.25, 0.67, 1]) {
      applyPlan(moves, t)
      if (n === 22 && !t) assert.equal(byCode('A11').position.y, 31)
      for (const m of moves)
        for (const p of m.parts) {
          assert.ok(p.position.toArray().every(Number.isFinite))
          if (t === 1) assert.ok(p.position.length() < 0.00001)
        }
    }
  }
  assert.equal(moved.size, 370)
})
test('宗谷の全 68,265 組と 22 工程の干渉、接続距離', () => {
  const check = audit(parts, numbers, soya)
  assert.equal(check.pairs, 68265)
  assert.equal(check.segments, 141)
  assert.deepEqual(check.collisions, [])
  assert.deepEqual(check.unseparated, [])
  const distance = distances(parts)
  const linked = new Set([byCode('A11')])
  for (const p of linked) for (const q of parts) if (!linked.has(q) && distance(p, q, 0.3) <= 0.3) linked.add(q)
  assert.deepEqual(
    parts.filter((p) => !linked.has(p)).map((p) => p.name),
    []
  )
})
test('宗谷の航海灯、独立した船尾灯、1 本の煙突', () => {
  const config = soya.effects(soya.view.scale)
  const lights = new VehicleEffects(new Group(), parts, config)
  const lit = (code) =>
    byCode(code).children.some((m) => m.material.emissiveIntensity > 0 && m.material.emissive.getHex() !== 0)
  assert.equal(config.outlets.length, 1)
  lights.toggle('headlight')
  lights.toggle('smoke')
  assert.equal(lights.smoke.visible, false)
  lights.setEnabled(true)
  assert.ok(lit('E12') && lit('E13') && lit('C8'))
  assert.ok(lights.smoke.visible)
  assert.ok(!lit('C20'))
  lights.toggle('tail')
  assert.ok(lit('C20'))
  lights.setEnabled(false)
  assert.ok(!lit('C20') && !lit('E12') && !lights.smoke.visible)
})
