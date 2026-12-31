// node scripts/covers.js 14144 66008 … で指定した模型のカードだけを更新。
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { writeFile } from 'node:fs/promises'
import { kits } from '../src/collection.js'

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const id of process.argv.slice(2)) {
    const item = kits.find((k) => k.id === id)
    const page = await browser.newPage()
    page.on('pageerror', (e) => console.error(e.message))
    const url = server.resolvedUrls.local[0]
    await page.route(url, (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<body style="margin:0"><canvas style="width:1440px;height:810px"></canvas></body>',
      })
    )
    await page.goto(url)
    const data = await page.evaluate(async (id) => {
      const { Studio } = await import('/src/studio.js')
      const kit = await import('/src/kits/' + id + '/index.js')
      const canvas = document.querySelector('canvas')
      const s = new Studio(canvas, kit, { fullLighting: true })
      s.resize()
      s.renderer.shadowMap.enabled = true
      s.display({ mode: 'show', number: kit.steps.length, paint: 2, spread: 0 })
      s.shadow.visible = false
      for (const mesh of s.table.children) if (!mesh.material.map) mesh.visible = false
      const light = s.scene.children.find((o) => o.isDirectionalLight && o.castShadow)
      light.position.set(-1080, 2420, 1260)
      light.shadow.mapSize.set(2048, 2048)
      light.shadow.radius = 4
      const [yaw, pitch, span, dx, dy] = {
        14144: [2.64, 0.16, 1070, -0.016, 0.053],
        66008: [2.58, 0.235, 868, -0.019, 0.02],
        20510: [2.57, 0.15, 1000, -0.005, 0.04],
        40123: [0.61, 0.239, 864, 0.027, 0.041],
        14070: [0.57, 0.154, 965, 0.012, 0.044],
        21518: [2.67, 0.16, 1120, -0.016, 0.05],
      }[id]
      Object.assign(s, { yaw, pitch, span, minWidth: 0, offsetY: dy })
      s.pan.x = dx
      s.render()
      return canvas.toDataURL('image/webp', 0.93).split(',')[1]
    }, id)
    await writeFile('public/models/' + item.slug + '.webp', Buffer.from(data, 'base64'))
    console.log('完成モデル', id, item.slug)
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
