// node test/browser/christmas-legend.mjs (Chrome and network required)
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const server = createServer((req, res) => {
    const file = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0]))
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile())
        return res.writeHead(404).end()
    const types = { '.html': 'text/html', '.js': 'application/javascript' }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(
        fs.readFileSync(file)
    )
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
let browser
try {
    browser = await chromium.launch({
        executablePath: process.env.CHROME_PATH || undefined,
        channel: process.env.CHROME_PATH ? undefined : 'chrome',
        headless: true,
    })
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    await page.goto(`http://127.0.0.1:${server.address().port}/examples/demos/christmas.html`, {
        waitUntil: 'load',
        timeout: 60000,
    })
    await page.waitForFunction(() => document.querySelectorAll('#legend-items > div').length > 0, null, {
        timeout: 60000,
    })
    const legend = page.locator('#christmas-legend')
    const lights = page.locator('#legend-lights')
    await lights.waitFor({ state: 'visible' })
    const decoration = await lights.locator('img').evaluate(async (image) => {
        await image.decode()
        const animation = image.getAnimations()[0]
        animation.pause()
        animation.currentTime = 0
        const firstFrame = getComputedStyle(image).transform
        animation.currentTime = 500
        const secondFrame = getComputedStyle(image).transform
        return { imageURL: image.src, width: image.naturalWidth, height: image.naturalHeight, firstFrame, secondFrame }
    })
    assert.equal(decoration.imageURL, 'https://i.imgur.com/BdGY6tH.png')
    assert.ok(decoration.width > 0 && decoration.height >= 69, 'original light sprite loads')
    assert.notEqual(decoration.firstFrame, decoration.secondFrame, 'lights blink between sprite frames')
    assert.equal(decoration.firstFrame, 'matrix(1, 0, 0, 1, 0, 0)')
    assert.equal(decoration.secondFrame, 'matrix(1, 0, 0, 1, 0, -69)')
    const hat = await page.locator('#legend-santa').evaluate(async (element) => {
        const url = getComputedStyle(element).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1]
        const image = new Image()
        image.src = url
        await image.decode()
        return { url, width: image.naturalWidth }
    })
    assert.match(hat.url, /^https:\/\/static\.observableusercontent\.com\/files\//)
    assert.ok(hat.width > 0, 'original Santa hat loads')

    await page.getByLabel('Legend', { exact: true }).uncheck()
    await legend.waitFor({ state: 'detached' })
    await page.getByLabel('Legend', { exact: true }).check()
    await lights.waitFor({ state: 'visible' })
    await page.getByLabel('Population', { exact: true }).check()
    await legend.waitFor({ state: 'detached' })
    await page.getByLabel('Land cover', { exact: true }).check()
    await lights.waitFor({ state: 'visible' })
    assert.ok((await page.locator('#legend-items > div').count()) > 0, 'legend contains real land-cover categories')
    console.log('Christmas legend decorations and controls passed')
} finally {
    if (browser) await browser.close()
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))
}
