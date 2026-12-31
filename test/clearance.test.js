import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, BoxGeometry, Mesh, Vector3, Group, Raycaster } from 'three'
import { motorcycle } from '../src/model/index.js'
import { face } from '../src/model/fairing.js'
import { plan, applyPlan } from '../src/motion.js'
import { mm, palette } from '../src/model/tools.js'
import { finishes } from '../src/model/finishes.js'
import { audit, distances } from '../scripts/clearance.js'

const parts = motorcycle().children

test('各ユニットの取り付けとスライドマーク全18番', () => {
  const fixed = ['B17', 'D7', 'A7', 'B8', 'A4', 'CW', 'D12']
  const attached = new Set()
  for (let n = 1; n <= 16; n++) {
    const moves = plan(parts, n)
    const moving = moves.flatMap((g) => g.parts)
    assert.ok(moves.every((g) => g.parts.length > 0))
    assert.equal(moving.length, new Set(moving).size)
    for (const p of parts.filter((p) => p.userData.step === n))
      assert.equal(moving.includes(p), !fixed.includes(p.userData.code), p.name)
    for (const p of moving) attached.add(p)
    for (const t of [0, 0.27, 0.5, 0.63, 0.97, 1]) {
      applyPlan(moves, t)
      for (const p of moving) {
        assert.ok(p.position.toArray().every(Number.isFinite))
        if (t === 1 && n !== 1) assert.ok(p.position.length() < 1e-6 && Math.abs(p.quaternion.z) < 1e-8, p.name)
      }
    }
  }
  assert.deepEqual(
    parts.filter((p) => !attached.has(p)).map((p) => p.userData.code),
    ['B17']
  )
  const marks = parts.flatMap((p) => p.userData.marks)
  assert.deepEqual(
    [...new Set(marks)].sort((a, b) => a - b),
    Array.from({ length: 18 }, (_, i) => i + 1)
  )
  assert.deepEqual(
    parts
      .filter((p) => p.userData.marks.includes(14))
      .map((p) => p.userData.code)
      .sort(),
    ['C7', 'C9']
  )
})

test('塗装の指示は台紙と表示用の反射材質から独立している', () => {
  assert.deepEqual(new Set(finishes.keys()), new Set(parts.map((p) => p.userData.code)))
  for (const {
    userData: { code, paints, note },
  } of parts) {
    assert.ok(paints.length || note, code)
    assert.ok(
      paints.every((key) => palette[key] && key !== 'decal'),
      code
    )
  }
  assert.deepEqual(finishes.get('F6').paints, [])
  assert.deepEqual(finishes.get('C6').paints, ['satin'])
  assert.deepEqual(finishes.get('CW').paints, ['pearl', 'satin'])
  for (const code of ['F1', 'F3', 'F4', 'F5']) assert.deepEqual(finishes.get(code).paints, ['amber'])
})

test('A5・A6 のマーク面は左右とも車体の外側だけを向き、裏面とボスは成形色のまま', () => {
  for (const [code, side, mark] of [
    ['A5', -1, 5],
    ['A6', 1, 2],
  ]) {
    const panel = parts.find((p) => p.userData.code === code)
    assert.deepEqual(panel.userData.marks, [mark])
    panel.updateMatrixWorld()
    const view = (x, y, sign) => {
      const ray = new Raycaster(new Vector3(x, y, 200 * sign), new Vector3(0, 0, -sign))
      return ray.intersectObject(panel).map((hit) => hit.object.material)
    }
    for (const [x, y] of [[209, 345], [256, 391], [362, 407]]) {
      assert.equal(view(x, y, side)[0].name, palette.pearl[0], code)
      const interior = view(x, y, -side)
      assert.ok(interior.length > 0, code)
      assert.ok(interior.every((m) => m.name === palette.raw[0] && !m.map), code)
    }
  }
})

test('完成時の全組み合わせと全16工程の連続した移動区間に干渉がない', () => {
  const { pairs, segments, collisions, unseparated } = audit(parts)
  assert.equal(pairs, 5356)
  assert.ok(segments >= 157)
  assert.deepEqual(collisions, [])
  assert.deepEqual(unseparated, [])
})

test('表面に交差がない場合も、閉じた箱の中に埋まった別部品を検出する', () => {
  const pieces = [1, 0.1].map((size, i) => {
    const part = new Group()
    part.name = String(i)
    part.add(new Mesh(new BoxGeometry(size, size, size)))
    return part
  })
  const { collisions, unseparated } = audit(pieces, [])
  assert.deepEqual(collisions, [])
  assert.deepEqual(unseparated, ['1 / 0'])
  const diagonal = audit(pieces, [], { separationAxes: [[1, -1, 0], [-1, 1, -1]] })
  assert.deepEqual(diagonal.unseparated, ['1 / 0'])
})

test('検査器は両端が離れたまま薄板を横切る移動と回転を検出する', () => {
  function probe(code, step, x, y, z) {
    const p = new Group()
    p.name = code
    p.userData = { step, code, center: new Vector3(x, y, z) }
    p.add(new Mesh(new BoxGeometry(0.07, 0.07, 0.07).translate(x, y, z)))
    return p
  }
  const rim = probe('D7', 5, 0, 0, 65.36)
  assert.equal(audit([probe('TR', 5, 0, 0, 0), rim], [5]).collisions.length, 1)
  const engine = probe('C1', 1, 0, 409, 0)
  const theta = -0.235
  const brace = probe('B17', 3, -153 + 153 * Math.cos(theta) - 77, 409 + 153 * Math.sin(theta) - 143.5, 0)
  assert.equal(audit([engine, brace], [4]).collisions.length, 1)
})

test('レンズとリフレクターはカウル面の内側に収まる', () => {
  for (const p of parts.filter((p) => ['F6', 'E12'].includes(p.userData.code))) {
    const v = new Vector3()
    let depth = Infinity
    for (const mesh of p.children) {
      const a = mesh.geometry.attributes.position
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i)
        depth = Math.min(depth, v.x - face(v.y, v.z)[0])
      }
    }
    assert.ok(depth / mm > 0.38, p.name + ' ' + depth / mm)
    if (p.userData.code === 'F6') {
      const { y, z } = p.userData.size
      assert.ok(Math.abs(y / mm - 9.82) < 0.1 && Math.abs(z / mm - 23.31) < 0.1)
    }
  }
})

test('タミヤ公称の全長・全幅・全高と、説明書の配管の切り出し寸法', () => {
  const bounds = new Box3()
  for (const p of parts) for (const m of p.children) bounds.union(m.geometry.boundingBox)
  const size = bounds.getSize(new Vector3()).divideScalar(mm)
  assert.ok(size.distanceTo(new Vector3(180, 112, 60)) < 0.1)
  assert.ok(bounds.min.y >= 0)
  const pipes = parts.filter((p) => p.userData.code.startsWith('V'))
  assert.deepEqual(pipes.map((p) => p.userData.code).sort(), ['V45', 'V45', 'V45', 'V45', 'V55', 'V65'])
  for (const p of pipes) {
    const length = p.userData.centerline / mm
    assert.ok(Math.abs(length - Number(p.userData.code.slice(1))) < 0.1, p.name + ' ' + length + ' mm')
  }
})

test('全パーツの近接と、左右のステップ・ペダルから排気系までの隙間', () => {
  const distance = distances(parts)
  const joint = 0.3 * mm
  const linked = new Set([parts.find((p) => p.userData.code === 'B17')])
  for (const p of linked) for (const q of parts) if (!linked.has(q) && distance(p, q, joint) <= joint) linked.add(q)
  assert.deepEqual(
    parts.filter((p) => !linked.has(p)).map((p) => p.name),
    []
  )
  const exhaust = parts.filter((p) => ['B18', 'C7', 'C8', 'C9', 'C10', 'C11', 'E1'].includes(p.userData.code))
  const clearance = { D1: 2.2, D14: 3.3, D5: 4.2 }
  for (const p of parts.filter((p) => clearance[p.userData.code])) {
    const gap = Math.min(...exhaust.map((q) => distance(p, q))) / mm
    assert.ok(Number.isFinite(gap) && gap >= clearance[p.userData.code], p.name + ' ' + gap + ' mm')
  }
})

test('シリンダーヘッドの部組み位置を引き継ぎ、回り込みのある取付経路を保つ', () => {
  const engine = plan(parts, 1)
  const lower = plan(parts, 2)[0]
  for (const p of lower.parts) {
    const move = engine.find((move) => move.parts.includes(p))
    assert.deepEqual(move.points.at(-1), lower.points[0])
  }
  for (const [n, code] of [
    [4, 'C1'],
    [7, 'D9'],
    [9, 'C7'],
    [9, 'C9'],
    [11, 'B8'],
    [11, 'A7'],
    [13, 'A4'],
    [14, 'CW'],
    [14, 'C6'],
    [15, 'E3'],
    [15, 'E4'],
    [16, 'D17'],
  ]) {
    const path = plan(parts, n).find((move) => move.parts.some((p) => p.userData.code === code))
    assert.ok(path.points.length > 2 && path.points.some((pose) => Math.abs(pose[3]) > 0.05), code)
  }
})
