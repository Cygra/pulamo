import test from 'node:test'
import assert from 'node:assert/strict'
import { kits } from '../src/collection.js'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { steps, visibleAt } from '../src/steps.js'
import { steps as truckSteps } from '../src/kotetsu/guide.js'

test('部組みと本体への取り付け順', () => {
  assert.equal(steps.length, 16)
  for (const [first, installed] of [
    [1, 4],
    [5, 7],
    [8, 9],
    [10, 11],
    [12, 14],
    [15, 16],
  ]) {
    const part = { step: first, code: first === 12 ? 'CW' : '' }
    assert.ok(visibleAt(part, first))
    assert.ok(visibleAt(part, installed))
    if (first > 1) assert.ok(!visibleAt(part, first - 1))
  }
  assert.equal(visibleAt({ step: 12, code: 'A5' }, 13), true)
  assert.equal(visibleAt({ step: 12, code: 'CW' }, 13), false)
})

async function openPage(t, query = '', deviceScaleFactor = 0.5) {
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
  await server.listen()
  t.after(() => server.close())
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
    args: ['--enable-unsafe-swiftshader'],
  })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor })
  page.setDefaultTimeout(75000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(server.resolvedUrls.local[0] + query)
  return { page, errors }
}

async function stopRotation(page) {
  await page.waitForSelector('#loading[hidden]', { state: 'attached' })
  await page.locator('#spin').evaluate((b) => b.click())
}

test('図鑑の全モデル・箱絵の切り替えとモバイル表示', async (t) => {
  const { page, errors } = await openPage(t)
  const cards = page.locator('#cards a')
  assert.equal(await cards.count(), 8)
  assert.equal(await page.locator('canvas').count(), 0)
  assert.deepEqual(
    await cards.evaluateAll((links) => links.map((a) => a.search)),
    ['cx500', '06837', '14144', '66008', '20510', '40123', '14070', '21518'].map((id) => '?kit=' + id)
  )
  assert.match(await cards.first().textContent(), /CX500 TURBO/)
  assert.match(await cards.nth(1).textContent(), /虎鐵 KOTETSU/)
  assert.deepEqual(await cards.locator('.card-meta strong').allTextContents(), [
    String(steps.length),
    '104',
    String(truckSteps.length),
    '288',
    ...kits.slice(2).flatMap((k) => [String(k.steps), String(k.parts)]),
  ])
  const checkCovers = async (ext) => {
    const images = await cards.locator('img').evaluateAll(async (images) => {
      await Promise.all(images.map((img) => img.decode()))
      return images.map((img) => img.currentSrc)
    })
    assert.equal(images.length, 8)
    assert.ok(images.every((url) => url.endsWith(ext)))
  }
  await checkCovers('.webp')
  const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name))
  assert.ok(!resources.some((url) => /\/(three|studio\.js|main\.js)|\.jpg$/.test(url)))
  const first = await cards.first().boundingBox()
  assert.equal(first.y, (await cards.nth(1).boundingBox()).y)
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    assert.ok((await cards.last().boundingBox()).y > (await cards.first().boundingBox()).y)
  }
  await page.click('[data-cover=box]')
  await checkCovers('.jpg')
  await page.click('[data-cover=model]')
  await checkCovers('.webp')
  await page.click('#help')
  assert.ok(await page.isVisible('#guide'))
  await page.keyboard.press('Escape')
  assert.ok(await page.isHidden('#guide'))
  await page.goto(new URL('?kit=unknown', page.url()).href)
  assert.equal(await cards.count(), 8)
  assert.deepEqual(errors, [])
})

test('全パーツの形状と工程、ブラウザー操作', { timeout: 360000 }, async (t) => {
  // ソフトウェア描画時のピクセル数を抑える。操作位置は 1440 × 900 の CSS 座標で検証する。
  const { page, errors } = await openPage(t, '', 0.32)
  await page.click('#cards a[href="?kit=cx500"]')
  await stopRotation(page)
  assert.equal(await page.inputValue('#models'), 'cx500')
  await page.click('#reset')
  const data = await page.evaluate(async () => {
    const { motorcycle } = await import('/src/model/index.js')
    const root = motorcycle()
    return root.children.map((p) => {
      const ok =
        p.children.length > 0 &&
        p.children.every(({ geometry: g, material: m }) => {
          return ['position', 'normal', 'uv'].every((k) => g.attributes[k].array.every(Number.isFinite)) && m.name
        })
      return { ok, code: p.userData.code, name: p.name, step: p.userData.step }
    })
  })
  assert.equal(data.length, 104)
  assert.equal(new Set(data.map((p) => p.name)).size, data.length)
  for (const item of data) {
    assert.ok(item.ok, item.name)
    assert.ok(visibleAt(item, 16))
    assert.ok(visibleAt(item, item.step))
  }
  for (const [runner, size] of Object.entries({ A: 10, B: 19, C: 14, D: 23, E: 13, F: 7 })) {
    for (let i = 1; i <= size; i++) {
      const code = runner + i
      const copies = data.filter((p) => p.code === code).length
      assert.equal(copies, ['B9', 'B14', 'D1', 'E1'].includes(code) ? 2 : 1, code)
    }
  }
  for (let n = 1; n <= 16; n++) assert.ok(data.some((p) => p.step === n))
  const effect = (name) => page.locator(`[data-effect="${name}"]`)
  await effect('left').click()
  await effect('hazard').click()
  assert.equal(await effect('left').getAttribute('aria-pressed'), 'false')
  assert.equal(await effect('hazard').getAttribute('aria-pressed'), 'true')
  await page.waitForSelector('.stage.lights-on')
  await effect('hazard').click()
  await effect('headlight').click()
  await effect('smoke').click()
  await page.waitForFunction(() => document.querySelector('[data-effect=smoke]').ariaPressed === 'true')
  await effect('smoke').click()
  await page.mouse.move(660, 393)
  await page.waitForSelector('#hint:not([hidden])')
  assert.match(await page.textContent('#hint'), /カウル/)
  const part = await page.textContent('#hint')
  await page.mouse.click(660, 393, { button: 'right' })
  assert.ok(await page.isHidden('#inspect'))
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(840, 453)
  await page.mouse.up({ button: 'right' })
  await page.mouse.move(841, 453)
  await page.waitForSelector('#hint:not([hidden])')
  assert.equal(await page.textContent('#hint'), part)
  await page.click('#reset')
  await page.mouse.move(660, 393)
  await page.waitForSelector('#hint:not([hidden])')
  assert.equal(await page.textContent('#hint'), part)
  await page.mouse.click(660, 393)
  await page.waitForSelector('#inspect:not([hidden])')
  assert.ok(await page.isHidden('#effects'))
  await page.waitForSelector('.stage:not(.lights-on)')
  await page.click('#back')
  assert.equal(await effect('headlight').getAttribute('aria-pressed'), 'true')
  await page.waitForSelector('.stage.lights-on')
  await effect('headlight').click()
  await page.waitForSelector('.stage:not(.lights-on)')
  await page.click('#parts')
  await page.fill('#search input', 'CW')
  await page.click('#list button')
  assert.match(await page.textContent('#part-text'), /① ④ ⑫/)
  assert.match(await page.textContent('#part-text'), /TS-45/)
  await page.click('#back')
  await page.click('#parts')
  await page.fill('#search input', 'C13')
  assert.equal(await page.locator('#list button').count(), 1)
  await page.click('#list button')
  assert.match(await page.textContent('#part-text'), /クランクケース/)
  await page.click('#origin')
  assert.equal(await page.inputValue('#slider'), '1')
  await page.click('#next')
  assert.equal(await page.inputValue('#slider'), '2')
  await page.click('#prev')
  assert.equal(await page.inputValue('#slider'), '1')
  await page.click('#phases button:nth-child(2)')
  assert.equal(await page.textContent('#phases [aria-current]'), '塗装')
  await page.click('#phases button:nth-child(3)')
  assert.equal(await page.textContent('#phases [aria-current]'), '組み立て')
  await page.click('#stops button:nth-child(16)')
  await page.click('#play')
  await page.waitForSelector('nav [data-mode=show][aria-current]', { timeout: 65000 })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.click('#stops button:nth-child(12)')
  assert.equal(await page.inputValue('#slider'), '12')
  await page.click('nav [data-mode=info]')
  await page.click('#boxart')
  assert.ok(await page.locator('#image img').evaluate((i) => i.naturalWidth > 1000))
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  await page.click('a.logo')
  await page.waitForSelector('#home')
  assert.equal(new URL(page.url()).search, '')
  assert.deepEqual(errors, [])
})

test('虎鐵の工程・部品検索・連結から完成展示、モデル切替', { timeout: 240000 }, async (t) => {
  const { page, errors } = await openPage(t, '?kit=06837', 0.35)
  await stopRotation(page)
  assert.equal(await page.inputValue('#models'), '06837')
  assert.equal(await page.textContent('#kitCount'), '288')
  const click = (s) => page.locator(s).evaluate((b) => b.click())
  await click('#parts')
  assert.equal(await page.locator('#list button').count(), 288)
  await page.fill('#search input', 'CAB')
  assert.equal(await page.locator('#list button').count(), 1)
  await click('#list button')
  const info = await page.textContent('#part-text')
  assert.match(info, /H47 \/ C41/)
  assert.match(info, /H30 \/ C46/)
  assert.match(info, /D44 D45 D46 D47/)
  await click('#origin')
  assert.equal(await page.inputValue('#slider'), '6')
  const rows = await page.evaluate(() => {
    const q = (s) => document.querySelector(s)
    return [...document.querySelectorAll('#stops button')].map((b) => {
      b.click()
      const phases = [...document.querySelectorAll('#phases button')].map((btn) => {
        btn.click()
        return q('#phases [aria-current]').textContent
      })
      return { n: +q('#slider').value, title: q('#assembly h2').textContent, phases }
    })
  })
  assert.deepEqual(
    rows.map((r) => r.title),
    truckSteps.map(([title]) => title)
  )
  rows.forEach(({ n, phases }, i) => {
    assert.equal(n, i + 1)
    assert.deepEqual(phases, [
      'パーツ',
      { 10: '塗装済み', 14: 'メッキ', 17: '加工', 20: '加工', 29: '塗装済み' }[n] || '塗装',
      '組み立て',
    ])
  })
  await click('#step-parts')
  assert.equal(await page.locator('#list button').count(), 105)
  await click('#drawer .close')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('#stops button:nth-child(29)')
  await click('#play')
  await page.waitForSelector('nav [data-mode=show][aria-current]', { timeout: 70000 })
  await click('[data-effect=headlight]')
  await page.waitForSelector('.stage.lights-on')
  await click('nav [data-mode=info]')
  assert.ok(await page.locator('#boxart img').evaluate((i) => i.naturalWidth > 900 && i.src.endsWith('kotetsu.jpg')))
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  await page.selectOption('#models', 'cx500')
  await page.waitForURL((url) => url.searchParams.get('kit') === 'cx500')
  await page.waitForSelector('#loading[hidden]', { state: 'attached' })
  assert.equal(await page.locator('#stops button').count(), 16)
  assert.equal(await page.textContent('#kitCount'), '104')
  await page.selectOption('#models', '')
  await page.waitForSelector('#home')
  assert.equal(new URL(page.url()).search, '')
  assert.deepEqual(errors, [])
})

test('追加 6 キットの展示、塗装、単体表示、資料、スマートフォン幅', { timeout: 480000 }, async (t) => {
  const { page, errors } = await openPage(t, '', 0.32)
  page.setDefaultTimeout(85000)
  const click = (sel) =>
    page
      .locator(sel)
      .first()
      .evaluate((b) => b.click())
  for (const k of kits.slice(2)) {
    await page.goto(new URL('?kit=' + (k.id === '40123' ? 'HA' : '') + k.id, page.url()).href)
    await stopRotation(page)
    assert.equal(await page.inputValue('#models'), k.id)
    assert.equal(await page.textContent('#kitCount'), String(k.parts))
    assert.equal(await page.locator('#stops button').count(), k.steps)
    assert.equal(await page.locator('#effects button').count(), k.id === '40123' ? 3 : 7)
    await click('[data-effect=headlight]')
    await click('[data-effect=smoke]')
    await page.waitForSelector('.stage.lights-on')
    await click('#parts')
    assert.equal(await page.locator('#list button').count(), k.parts)
    await click('#list button')
    assert.ok(await page.isVisible('#inspect'))
    await click('#origin')
    assert.equal(await page.inputValue('#slider'), '1')
    const visits = await page.evaluate(() =>
      [...document.querySelectorAll('#stops button')].map((b) => {
        b.click()
        const heading = document.querySelector('#assembly h2').textContent
        const count = document.querySelector('#step-parts span').textContent
        const phases = [...document.querySelectorAll('#phases button')].map((btn) => {
          btn.click()
          return document.querySelector('#phases [aria-current]').textContent
        })
        return { heading, count, phases }
      })
    )
    const kit = await import('../src/kits/' + k.id + '/index.js')
    assert.deepEqual(
      visits.map((v) => v.heading),
      kit.steps.map(([title]) => title)
    )
    for (const v of visits) {
      assert.match(v.count, /（[1-9]\d*）/)
      assert.deepEqual(v.phases, ['パーツ', v.count.startsWith('使用') ? '塗装' : '塗装済み', '組み立て'])
    }
    await click('#phases button:nth-child(2)')
    await click('#phases button:nth-child(3)')
    await page.setViewportSize({ width: 375, height: 812 })
    await click('#stops button:last-child')
    assert.equal(await page.inputValue('#slider'), String(k.steps))
    await click('#next')
    assert.equal(await page.locator('[data-effect=smoke]').getAttribute('aria-pressed'), 'true')
    await click('nav [data-mode=info]')
    assert.ok((await page.locator('#kit footer a[target="_blank"]').count()) >= 2)
    assert.ok(
      await page.locator('#boxart img').evaluate(async (i) => {
        await i.decode()
        return i.naturalWidth >= 650
      })
    )
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375, k.id)
    await page.setViewportSize({ width: 1240, height: 850 })
    assert.deepEqual(errors, [], k.id)
  }
})
