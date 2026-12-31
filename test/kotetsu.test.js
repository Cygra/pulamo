import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Vector3 } from 'three'
import { Studio } from '../src/studio.js'
import { VehicleEffects } from '../src/effects.js'
import { truckEffects } from '../src/kotetsu/lights.js'
import { applyPlan } from '../src/motion.js'
import * as kit from '../src/kotetsu/index.js'
import { steps } from '../src/kotetsu/guide.js'
import { palette } from '../src/model/tools.js'
import { machining } from '../src/kotetsu/cuts.js'
import { audit, distances } from '../scripts/clearance.js'

const parts = kit.kotetsu().children
const byCode = (code) => parts.filter((p) => p.userData.code === code)
const numbers = steps.map((_, i) => i + 1)

test('虎鐵の部品表、付属品と使用デカール', () => {
  assert.equal(parts.length, 288)
  assert.equal(new Set(parts.map((p) => p.name)).size, parts.length)
  assert.equal(steps.length, 29)
  assert.equal(new Set(parts.map((p) => p.userData.code)).size, 135)
  const expected = [
    'I1 I5 I6 I7 I10 I11 I23',
    'WH1*2 TY*2 PC*4 I2 I3 RV*2',
    'I8 I9 I19 I20',
    'AX62 WH2*2 TY*4 PC*4 RUB*2 I15 I16 I17',
    'GKM6*2 GKM7 GKM8 F#M62*2 I4 I12 I21 I22 I24 T-N6*2 ML-f*28',
    'CAB',
    'A6 FU-W1',
    'FU-W2 FU-W3',
    'FU-C21 FU-C23 A4 A5 A10 A11*2 A12',
    '',
    'A15*2 FU-C22',
    'FU-B68 FU-W4 FU-W5 FU-W6*2 BEZ24 BEZ25',
    'WB-D8 WB-D5*2 WB-D6*2 F#M63*6',
    'F#N11 F#N12 F#N29',
    'F#M25 F#M15 F#M31 F#M32 F#M33 F#M20*2 F#M1 F#M2 F#M21 F#M22 F#N19 F#N20',
    'F#N26 F#N27 F#N23 F#N24 F#N21 F#N22 F#M61*2',
    'F#O26 F#O27 F#O29 F#O30*2 F#O31*2',
    'GKM4 AL51 AL52 AL53*2 AL54*2 F#M34*4 ML-h*6 F#M63*4',
    'F#N4 F#N5 F#N1*2 F#N14 F#M27',
    '',
    'STD1*2 STD2*2 MMG-G6 MMG-G7 MMG-G8 MMG-G9 MMG-G10 MMG-G11 MMG-G12',
    'T8 T21 T25 T26 T27 T16*2 T17*2 T33 T34 T6*4 T14',
    'BED K2N10 K2N11 AL53*3 AL54*3 ML-h*10',
    'K2N8 K2N9 ML-f*20',
    'T-N1*2',
    'T-N3 WH2*4 TY*8 PC*8 AX62*2 FU-B1*2 ML-t*2',
    'T-N11 T-N12 F#N15*2 T-N4*2 F#N51*6',
    'K2N12 AL53 AL54 DPO1 T-N10 F#N25*2',
    '',
  ]
  for (const n of numbers) {
    const ids = expected[n - 1]
      .split(' ')
      .filter(Boolean)
      .flatMap((item) => {
        const [id, count = 1] = item.split('*')
        return Array(+count).fill(id)
      })
    assert.deepEqual(
      parts
        .filter((p) => p.userData.step === n)
        .map((p) => p.userData.code)
        .sort(),
      ids.sort(),
      '工程 ' + n
    )
    assert.ok(kit.workingParts(parts, n).length > 0)
  }
  const marks = new Set(parts.flatMap((p) => p.userData.marks))
  assert.deepEqual(
    [...marks].sort((a, b) => a - b),
    [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 32, 33, 36, 40,
      42, 43, 44, 45, 46, 47,
    ]
  )
  const bounds = new Box3()
  for (const p of parts) {
    const { paints, note, code, step } = p.userData
    assert.ok(p.children.length > 0 && (paints.length || note) && paints.every((k) => palette[k]), code)
    for (const mesh of p.children) {
      for (const attr of ['position', 'normal', 'uv'])
        assert.ok(mesh.geometry.attributes[attr].array.every(Number.isFinite))
      bounds.union(mesh.geometry.boundingBox)
    }
    assert.ok(kit.visibleAt(p.userData, step) && kit.visibleAt(p.userData, 29), p.name)
    const cut = machining(p)
    if (cut) assert.ok(cut.cutAt >= step && cut.stock.children.length)
  }
  assert.equal(bounds.getSize(new Vector3()).x, 380)
  assert.equal(byCode('TY').length, 14)
  for (const p of byCode('AX62')) assert.equal(p.userData.size.z, 62)
  for (const p of byCode('RUB'))
    assert.ok(Math.abs(p.userData.size.y - 15) < 0.00001 && Math.abs(p.userData.size.z - 21) < 0.00001)
})
test('虎鐵の部組みが待機位置から連続して移動し、最後に連結する', () => {
  const attached = new Set()
  const visible = (n) => parts.filter((p) => kit.visibleAt(p.userData, n))
  assert.equal(visible(21).length, 183)
  assert.equal(visible(28).length, 105)
  assert.ok(visible(15).every((p) => p.userData.step !== 13))
  assert.ok(visible(19).some((p) => p.userData.step === 13))
  assert.deepEqual(kit.plan(parts, 29)[0].parts, visible(28))
  for (const n of numbers) {
    const moves = kit.plan(parts, n)
    const prev = new Map()
    assert.ok(moves.length)
    for (const m of moves) {
      assert.ok(m.parts.length && m.seconds > 0)
      for (const p of m.parts) {
        assert.ok(kit.visibleAt(p.userData, n))
        if (prev.has(p)) assert.deepEqual(prev.get(p), m.points[0], p.name)
        prev.set(p, m.points.at(-1))
        attached.add(p)
      }
    }
    for (const progress of [0, 0.3, 0.77, 1]) {
      applyPlan(moves, progress)
      for (const p of prev.keys()) {
        assert.ok(p.position.toArray().every(Number.isFinite))
        if (progress === 1) assert.ok(p.position.length() < 1e-6, p.name)
      }
    }
  }
  assert.deepEqual(
    parts.filter((p) => !attached.has(p)).map((p) => p.userData.code),
    ['I1']
  )
})
test('虎鐵の全 41,328 組と 29 工程を連続検査し、0.3 mm 以内の接続を確認', () => {
  const check = audit(parts, numbers, kit)
  assert.equal(check.pairs, 41328)
  assert.equal(check.segments, 163)
  assert.deepEqual(check.collisions, [])
  assert.deepEqual(check.unseparated, [])
  const distance = distances(parts)
  const linked = new Set(byCode('I1'))
  for (const p of linked) for (const q of parts) if (!linked.has(q) && distance(p, q, 0.3) <= 0.3) linked.add(q)
  assert.deepEqual(
    parts.filter((p) => !linked.has(p)).map((p) => p.name),
    []
  )
  assert.ok(distance(byCode('I12')[0], byCode('T8')[0]) < 0.3)
})

test('虎鐵の加工、塗り分け、貼付時期と展示時の点灯', () => {
  // WebGL なしで描画と同じ display を呼び、工程を逆にたどったときも確認する。
  const items = kit.kotetsu().children
  const studio = Object.assign(Object.create(Studio.prototype), {
    truck: true,
    parts: items,
    scale: 3.25,
    visibleAt: kit.visibleAt,
    table: {},
    shadow: {},
    center: new Vector3(),
    plans: numbers.map((n) => kit.plan(items, n)),
  })
  studio.setupPaint()
  for (const p of items) {
    p.cut = machining(p)
    if (p.cut) p.add(p.cut.stock)
  }
  const effects = (studio.effects = new VehicleEffects(new Group(), items, truckEffects(studio.scale)))
  const part = (code) => items.find((p) => p.userData.code === code)
  const show = (number, paint, spread) => studio.display({ mode: 'build', number, paint, spread })
  for (const n of numbers) {
    for (const [paint, spread] of [
      [-0.1, 1],
      [1.1, 1],
      [1.1, 0.5],
      [1.1, 0],
      [-0.1, 1],
    ]) {
      show(n, paint, spread)
      for (const p of items) {
        const { name, userData: d } = p
        assert.equal(p.visible, kit.visibleAt(d, n), name)
        if (!p.visible) continue
        if (p.cut) assert.equal(p.cut.stock.visible, n < p.cut.cutAt || (n === p.cut.cutAt && paint < 0), name)
        if (d.step !== n) assert.equal(p.paint.paintLevel.value, 2, name)
        if (!spread) assert.ok(p.position.length() < 1e-6, name)
        for (const mesh of p.children) {
          const data = mesh.material?.userData
          if (data?.decalStep)
            assert.equal(mesh.visible, n > data.decalStep || (n === data.decalStep && paint > 0), name)
          if (data?.tip) assert.ok(mesh.position.x === (n === 25 && paint < 0 ? -35.5 : 0), name)
        }
      }
    }
  }
  show(6, -0.1, 1)
  assert.equal(part('CAB').paint.paintLevel.value, -0.1)
  show(6, 1.1, 1)
  assert.equal(part('CAB').paint.paintLevel.value, 1.1)
  show(29, -0.1, 1)
  assert.equal(part('T8').position.y, 61)
  assert.equal(part('I12').position.y, 0)
  effects.toggle('headlight')
  effects.toggle('smoke')
  assert.equal(effects.beam.visible, false)
  studio.display({ mode: 'show', number: 29 })
  assert.equal(effects.beam.children.length, 2)
  assert.equal(effects.beam.visible, true)
  assert.equal(effects.smoke.visible, true)
  const lit = (p) => p.children.some((m) => m.material?.emissiveIntensity > 0 && m.material.emissive.getHex() !== 0)
  assert.ok(['AL51', 'ML-f', 'FU-W4', 'FU-W5'].every((k) => lit(part(k))))
  effects.toggle('left')
  assert.equal(lit(part('FU-W2')), true)
  assert.equal(lit(part('FU-W3')), false)
  assert.deepEqual(
    items.filter((p) => p.userData.lamp === 'signal' && lit(p)).map((p) => p.userData.side),
    [1]
  )
  studio.display({ mode: 'show', number: 29, solo: part('CAB') })
  assert.equal(effects.smoke.visible, false)
  assert.equal(items.filter((p) => p.visible).length, 1)
})
