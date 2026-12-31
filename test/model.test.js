import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { steps, visibleAt } from '../src/steps.js'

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

test('全パーツの形状と工程、ブラウザー操作', { timeout: 210000 }, async (t) => {
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
  await server.listen()
  t.after(() => server.close())
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
    args: ['--enable-unsafe-swiftshader'],
  })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 0.5 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('#loading[hidden]', { state: 'attached' })
  await page.locator('#spin').evaluate((b) => b.click())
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
  assert.deepEqual(errors, [])
})
