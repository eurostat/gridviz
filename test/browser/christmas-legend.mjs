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
    await page.waitForFunction(() => document.documentElement.style.fontFamily.includes('Mountains of Christmas'))
    await page.evaluate(() => document.fonts.ready)
    const previews = await page.locator('#font option').evaluateAll((options) =>
        options.map((option) => ({
            name: option.value,
            family: getComputedStyle(option).fontFamily,
            loaded: [...document.fonts].some(
                (face) => face.family.replace(/["']/g, '') === option.value && face.status === 'loaded'
            ),
        }))
    )
    for (const preview of previews) {
        assert.ok(preview.family.includes(preview.name), `${preview.name} option uses its own font`)
        assert.ok(preview.loaded, `${preview.name} preview is loaded before selection`)
    }
    await page.waitForFunction(() => document.querySelectorAll('#legend-items > div').length > 0, null, {
        timeout: 60000,
    })
    const textSizes = await page.evaluate(() =>
        [
            '#panel p',
            '#panel label',
            '#font',
            '#font-status',
            '.source',
            '#legend-title',
            '#legend-items',
            '#gridviz-tooltip',
        ].map((selector) => ({
            selector,
            size: parseFloat(getComputedStyle(document.querySelector(selector)).fontSize),
        }))
    )
    for (const { selector, size } of textSizes) assert.ok(size >= 16, `${selector} is at least 16px`)
    const sources = page.locator('.source')
    assert.equal(await sources.evaluate((element) => getComputedStyle(element).fontStyle), 'italic')
    assert.equal(
        await sources.getByRole('link', { name: 'Copernicus land cover' }).getAttribute('href'),
        'https://land.copernicus.eu/en/products/corine-land-cover'
    )
    assert.equal(
        await sources.getByRole('link', { name: 'Euronym placenames' }).getAttribute('href'),
        'https://github.com/eurostat/euronym'
    )
    await page.waitForFunction(
        () => {
            const tile = backgroundLayer.get(6, 8, 7)
            return (
                tile instanceof HTMLImageElement &&
                tile.naturalWidth === 256 &&
                tile.currentSrc === 'https://ec.europa.eu/eurostat/cache/GISCO/mbkg/elevation/6/8/7.png'
            )
        },
        null,
        { timeout: 60000 }
    )
    const seaPoint = await page.evaluate(() => ({
        x: Math.round(map.geoCanvas.geoToPixX(4038000)),
        y: Math.round(map.geoCanvas.geoToPixY(2154000)),
    }))
    const seaPixel = async () => {
        const screenshot = await page.screenshot({ clip: { ...seaPoint, width: 1, height: 1 } })
        return page.evaluate(async (data) => {
            const image = new Image()
            image.src = `data:image/png;base64,${data}`
            await image.decode()
            const canvas = document.createElement('canvas')
            canvas.width = canvas.height = 1
            const context = canvas.getContext('2d')
            context.drawImage(image, 0, 0)
            return [...context.getImageData(0, 0, 1, 1).data]
        }, screenshot.toString('base64'))
    }
    assert.deepEqual(await seaPixel(), [255, 255, 255, 255], 'sea is white with the background map')
    await page.getByLabel('Background map', { exact: true }).uncheck()
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.deepEqual(await seaPixel(), [255, 255, 255, 255], 'sea is white without the background map')
    await page.getByLabel('Background map', { exact: true }).check()
    const findCell = async (category) =>
        page
            .waitForFunction(
                (category) => {
                    const dataset = landCoverGridLayer.getDataset(map.getZoom())
                    const canvas = map.geoCanvas.canvas
                    const rect = canvas.getBoundingClientRect()
                    const resolution = dataset.getResolution()
                    for (const cell of dataset.getViewCache()) {
                        if (+cell.clc !== category) continue
                        const x =
                            rect.left + map.geoCanvas.geoToPixX(+cell.x + resolution / 2) - map.tooltip.xMouseOffset
                        const y =
                            rect.top + map.geoCanvas.geoToPixY(+cell.y + resolution / 2) - map.tooltip.yMouseOffset
                        if (document.elementFromPoint(x, y) === canvas) return { x, y }
                    }
                },
                category,
                { timeout: 60000 }
            )
            .then((handle) => handle.jsonValue())
    const longCell = await findCell(21)
    await page.mouse.move(longCell.x, longCell.y)
    await page.waitForFunction(() =>
        document.querySelector('#gridviz-tooltip').textContent.includes('Land principally occupied by agriculture')
    )
    const tooltip = await page.locator('#gridviz-tooltip').evaluate((element) => ({
        width: element.clientWidth,
        height: element.clientHeight,
        scrollWidth: element.scrollWidth,
        scrollHeight: element.scrollHeight,
    }))
    assert.ok(tooltip.height > 32, 'long tooltip grows to fit wrapped text')
    assert.ok(tooltip.scrollWidth <= tooltip.width && tooltip.scrollHeight <= tooltip.height, 'tooltip text fits')
    const shortCell = await findCell(24)
    await page.mouse.move(shortCell.x, shortCell.y)
    await page.waitForFunction(() => document.querySelector('#gridviz-tooltip').textContent === 'Coniferous forest')
    assert.equal(await page.locator('#gridviz-tooltip').evaluate((element) => element.offsetHeight), 37)
    const legend = page.locator('#christmas-legend')
    const lights = page.locator('#legend-lights')
    await lights.waitFor({ state: 'visible' })
    await page.waitForFunction(() => {
        const image = document.querySelector('#legend-lights img')
        return image?.complete && image.naturalWidth > 0 && image.getAnimations().length > 0
    })
    const decoration = await lights.locator('img').evaluate((image) => {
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
    const exponent = page.locator('#exponent')
    assert.equal(await exponent.isVisible(), false, 'population exponent is hidden for land cover')
    await page.getByLabel('Population', { exact: true }).check()
    assert.equal(await exponent.isVisible(), true, 'population exponent is visible for population')
    await page.waitForFunction(
        () =>
            populationDataset.datasets.every((dataset) => dataset.infoLoadingStatus === 'loaded') &&
            populationGridLayer.getDataset(map.getZoom()).getViewCache().length > 0,
        null,
        { timeout: 60000 }
    )
    const populationPixels = page.locator('#pixels')
    const finestPopulation = await page.evaluate(() => {
        const dataset = populationGridLayer.getDataset(map.getZoom())
        const slider = document.getElementById('pixels')
        return {
            resolution: dataset.getResolution(),
            zoom: map.getZoom(),
            min: +slider.min,
            max: +slider.max,
            value: +slider.value,
            limit: populationDataset.maxCells,
        }
    })
    assert.equal(finestPopulation.limit, 50000, 'population retains the responsiveness limit')
    assert.equal(finestPopulation.min, Math.max(2, Math.floor(finestPopulation.resolution / finestPopulation.zoom)))
    assert.equal(finestPopulation.value, finestPopulation.min)
    const coarserPixels = Math.floor(finestPopulation.resolution / finestPopulation.zoom) + 1
    assert.ok(coarserPixels <= finestPopulation.max, 'the slider can reach another population resolution')
    await populationPixels.fill(String(coarserPixels))
    await page.waitForFunction(
        (resolution) => {
            const dataset = populationGridLayer.getDataset(map.getZoom())
            return dataset.getResolution() > resolution && dataset.getViewCache().length > 0
        },
        finestPopulation.resolution,
        { timeout: 60000 }
    )
    await exponent.fill('0.6')
    assert.equal(await page.evaluate(() => sizeScale.exponent()), 0.6)
    await legend.waitFor({ state: 'detached' })
    await page.getByLabel('Land cover', { exact: true }).check()
    assert.equal(await populationPixels.inputValue(), '10', 'land cover retains its slider value')
    assert.equal(await populationPixels.getAttribute('min'), '2')
    assert.equal(await populationPixels.getAttribute('max'), '20')
    const landCoverResolution = await page.evaluate(() => landCoverGridLayer.getDataset(map.getZoom()).getResolution())
    await populationPixels.fill('15')
    await page.waitForFunction(
        (resolution) => {
            const dataset = landCoverGridLayer.getDataset(map.getZoom())
            return dataset.getResolution() > resolution && dataset.getViewCache().length > 0
        },
        landCoverResolution,
        { timeout: 60000 }
    )
    await populationPixels.fill('10')
    assert.equal(await exponent.isVisible(), false, 'population exponent is hidden after switching back')
    await page.getByLabel('Population', { exact: true }).check()
    assert.equal(await populationPixels.inputValue(), String(coarserPixels), 'population retains its slider value')
    assert.equal(await exponent.inputValue(), '0.6', 'population exponent is retained between layers')
    assert.equal(await exponent.isVisible(), true)
    await page.getByLabel('Land cover', { exact: true }).check()
    await lights.waitFor({ state: 'visible' })
    assert.ok((await page.locator('#legend-items > div').count()) > 0, 'legend contains real land-cover categories')
    await page.waitForFunction(() => labelLayer.loadingStatus === 'loaded' && labelLayer.labels.length > 0, null, {
        timeout: 60000,
    })
    const labels = await page.evaluate(() => {
        const ctx = map.geoCanvas.offscreenCtx
        const originalRoundRect = ctx.roundRect
        const originalStrokeText = ctx.strokeText
        const originalFillText = ctx.fillText
        const rectangles = []
        const fonts = []
        let halos = 0
        ctx.roundRect = function (...args) {
            rectangles.push({ args, color: this.fillStyle })
            return originalRoundRect.apply(this, args)
        }
        ctx.strokeText = function (...args) {
            halos++
            return originalStrokeText.apply(this, args)
        }
        ctx.fillText = function (...args) {
            fonts.push(this.font)
            return originalFillText.apply(this, args)
        }
        try {
            labelLayer.draw(map.geoCanvas)
        } finally {
            ctx.roundRect = originalRoundRect
            ctx.strokeText = originalStrokeText
            ctx.fillText = originalFillText
        }
        return { rectangles, halos, fonts }
    })
    assert.ok(labels.rectangles.length > 0, 'real placenames have backgrounds')
    assert.ok(
        labels.rectangles.every(
            ({ args, color }) => args[2] > 0 && args[3] > 0 && args[4] === 3 && color.includes('0.85')
        ),
        'placename backgrounds are rounded and translucent'
    )
    assert.equal(labels.halos, 0, 'placenames do not draw halos')
    assert.ok(
        labels.fonts.length > 0 &&
            labels.fonts.every((font) => font.includes('Mountains of Christmas') && parseFloat(font) >= 25),
        'Christmas placenames draw at the larger size'
    )
    await page.getByLabel('Placenames', { exact: true }).uncheck()
    assert.equal(await page.evaluate(() => labelLayer.visible()), false)
    await page.getByLabel('Placenames', { exact: true }).check()
    const fontSelect = page.getByLabel('Font', { exact: true })
    const fonts = await fontSelect.locator('option').allTextContents()
    const widths = []
    for (const font of fonts) {
        await fontSelect.selectOption({ label: font })
        await page.waitForFunction(
            (family) => document.documentElement.style.fontFamily.split(',')[0].replace(/["']/g, '') === family,
            font
        )
        const result = await page.evaluate((family) => {
            const selectors = [
                '#panel h1',
                '#font',
                '#christmas-legend',
                '#legend-title',
                '#gridviz-tooltip',
                '.gridviz-zoom-button',
            ]
            const faces = [...document.fonts].filter(
                (face) => face.family.replace(/["']/g, '') === family && face.status === 'loaded'
            )
            const ctx = document.createElement('canvas').getContext('2d')
            ctx.font = `20px "${family}"`
            const rows = document.getElementById('legend-items')
            return {
                families: selectors.map((selector) => getComputedStyle(document.querySelector(selector)).fontFamily),
                faceCount: faces.length,
                labelStyle: labelLayer.style({ rs: 1e10, r1: 1e10 }, map.getZoom()),
                panelSize: parseFloat(getComputedStyle(document.getElementById('panel')).fontSize),
                tooltipSize: parseFloat(getComputedStyle(document.getElementById('gridviz-tooltip')).fontSize),
                legendSize: parseFloat(getComputedStyle(rows).fontSize),
                legendWidth: rows.clientWidth,
                legendScrollWidth: rows.scrollWidth,
                width: ctx.measureText('Gridviz Christmas').width,
            }
        }, font)
        assert.ok(result.faceCount > 0, `${font} loaded`)
        assert.ok(
            result.families.every((family) => family.includes(font)),
            `${font} applies to the whole page`
        )
        assert.ok(result.labelStyle.includes(font), `${font} applies to map labels`)
        if (font === 'Mountains of Christmas') {
            assert.ok(result.panelSize >= 20 && result.tooltipSize >= 20 && result.legendSize >= 22)
            assert.ok(parseFloat(result.labelStyle) >= 3.75, 'Christmas placenames are larger')
        } else {
            assert.equal(result.panelSize, 16, `${font} keeps its panel size`)
            assert.equal(result.tooltipSize, 16, `${font} keeps its tooltip size`)
            assert.equal(result.legendSize, 18, `${font} keeps its legend size`)
            assert.equal(parseFloat(result.labelStyle), 3, `${font} keeps its placename size`)
        }
        assert.ok(result.legendSize >= 18, `${font} legend text is legible`)
        assert.ok(result.legendScrollWidth <= result.legendWidth, `${font} legend text fits horizontally`)
        widths.push(result.width)
    }
    assert.ok(new Set(widths).size > 1, 'font choices produce different canvas text')

    await fontSelect.selectOption('Inter')
    await page.waitForFunction(
        () => document.documentElement.style.fontFamily.split(',')[0].replace(/["']/g, '') === 'Inter'
    )
    assert.equal(await page.evaluate(() => labelLayer.visible()), true)
    assert.equal(await page.evaluate(() => labelLayer.backgroundColor()), 'rgba(255, 255, 255, 0.85)')
    await page.waitForFunction(() => labelLayer.loadingStatus === 'loaded' && labelLayer.labels.length > 0, null, {
        timeout: 60000,
    })
    const drawnFonts = await page.evaluate(() => {
        const ctx = map.geoCanvas.offscreenCtx
        const fillText = ctx.fillText
        const fonts = []
        ctx.fillText = function (...args) {
            fonts.push(this.font)
            return fillText.apply(this, args)
        }
        try {
            labelLayer.draw(map.geoCanvas)
        } finally {
            ctx.fillText = fillText
        }
        return fonts
    })
    assert.ok(
        drawnFonts.length > 0 && drawnFonts.every((font) => font.includes('Inter')),
        'map draws the selected font'
    )

    await page.evaluate(() => {
        const load = document.fonts.load.bind(document.fonts)
        window.restoreFontLoad = () => (document.fonts.load = load)
        document.fonts.load = (font, text) => {
            if (!font.includes('"Lato"')) return load(font, text)
            return new Promise((resolve, reject) => {
                window.releaseFont = () => load(font, text).then(resolve, reject)
            })
        }
    })
    await fontSelect.selectOption('Lato')
    await page.getByLabel('Background map', { exact: true }).uncheck()
    await page.evaluate(() => window.releaseFont())
    await page.waitForFunction(() => document.documentElement.style.fontFamily.includes('Lato'))
    assert.equal(await fontSelect.inputValue(), 'Lato', 'other controls do not cancel a pending font')
    await page.getByLabel('Background map', { exact: true }).check()
    await fontSelect.selectOption('Inter')
    await page.waitForFunction(() => document.documentElement.style.fontFamily.includes('Inter'))
    await fontSelect.selectOption('Lato')
    await fontSelect.selectOption('Inter')
    await page.evaluate(() => window.releaseFont())
    assert.equal(await fontSelect.inputValue(), 'Inter', 'a delayed font cannot replace the latest selection')
    assert.ok(
        (await page.locator('#panel h1').evaluate((element) => getComputedStyle(element).fontFamily)).includes('Inter')
    )
    await page.evaluate(() => window.restoreFontLoad())

    await page.evaluate(() => {
        const load = document.fonts.load.bind(document.fonts)
        window.restoreFontLoad = () => (document.fonts.load = load)
        document.fonts.load = (font, text) =>
            font.includes('"Lato"') ? Promise.reject(new Error('Simulated font download failure')) : load(font, text)
    })
    await fontSelect.selectOption('Lato')
    await page.waitForFunction(() => document.querySelector('#font-status').textContent.includes('Could not load Lato'))
    assert.equal(await fontSelect.inputValue(), 'Inter', 'failed selection returns to the previous font')
    assert.ok(
        (await page.locator('#panel h1').evaluate((element) => getComputedStyle(element).fontFamily)).includes('Inter')
    )
    await page.evaluate(() => window.restoreFontLoad())
    await page.setViewportSize({ width: 375, height: 667 })
    await page.waitForFunction(
        () => {
            const rows = document.getElementById('legend-items')
            return rows && rows.scrollHeight > rows.clientHeight
        },
        null,
        { timeout: 60000 }
    )
    const mobileLayout = await page.evaluate(() => {
        const panel = document.getElementById('panel').getBoundingClientRect()
        const legend = document.getElementById('christmas-legend').getBoundingClientRect()
        const rows = document.getElementById('legend-items')
        return {
            panelBottom: panel.bottom,
            legendTop: legend.top,
            legendBottom: legend.bottom,
            fontSize: parseFloat(getComputedStyle(rows).fontSize),
            width: rows.clientWidth,
            scrollWidth: rows.scrollWidth,
        }
    })
    assert.ok(mobileLayout.panelBottom <= mobileLayout.legendTop, 'mobile panel does not cover the legend')
    assert.ok(mobileLayout.legendTop >= 0 && mobileLayout.legendBottom <= 667, 'mobile legend fits on screen')
    assert.ok(mobileLayout.fontSize >= 18, 'mobile legend remains legible')
    assert.ok(mobileLayout.scrollWidth <= mobileLayout.width, 'mobile legend text fits horizontally')
    for (const font of fonts) {
        await fontSelect.selectOption({ label: font })
        await page.waitForFunction(
            (family) => document.documentElement.style.fontFamily.split(',')[0].replace(/["']/g, '') === family,
            font
        )
        await page.waitForFunction(
            (family) => {
                const element = document.getElementById('legend-items')
                const panel = document.getElementById('panel')
                const legend = document.getElementById('christmas-legend')
                return (
                    element &&
                    parseFloat(getComputedStyle(element).fontSize) >= (family === 'Mountains of Christmas' ? 22 : 18) &&
                    element.clientWidth > 0 &&
                    element.scrollWidth <= element.clientWidth &&
                    panel.getBoundingClientRect().bottom <= legend.getBoundingClientRect().top
                )
            },
            font,
            { timeout: 60000 }
        )
    }
    const rows = page.getByRole('region', { name: 'Land cover categories' })
    await rows.focus()
    await rows.press('End')
    await page.waitForFunction(() => document.getElementById('legend-items').scrollTop > 0)
    const redrawState = await page.evaluate(() => {
        const rows = document.getElementById('legend-items')
        const scrollTop = rows.scrollTop
        map.redrawNow()
        const updated = document.getElementById('legend-items')
        return { before: scrollTop, after: updated.scrollTop, focused: document.activeElement === updated }
    })
    assert.equal(redrawState.after, redrawState.before, 'legend keeps its scroll position on redraw')
    assert.equal(redrawState.focused, true, 'legend keeps keyboard focus on redraw')
    const changedState = await page.evaluate(() => {
        const legend = document.getElementById('christmas-legend')
        const rows = document.getElementById('legend-items')
        rows.scrollTop = 20
        const scrollTop = rows.scrollTop
        drawLegend(JSON.parse(legend.dataset.items).slice(0, -1))
        const updated = document.getElementById('legend-items')
        return { before: scrollTop, after: updated.scrollTop, focused: document.activeElement === updated }
    })
    assert.ok(changedState.before > 0)
    assert.equal(changedState.after, changedState.before, 'legend keeps its scroll position when categories change')
    assert.equal(changedState.focused, true, 'legend keeps keyboard focus when categories change')
    await page.getByLabel('Legend', { exact: true }).uncheck()
    await page.waitForFunction(() => !document.body.classList.contains('has-christmas-legend'))
    assert.ok(
        (await page.locator('#panel').evaluate((element) => parseFloat(getComputedStyle(element).maxHeight))) >
            mobileLayout.panelBottom,
        'mobile panel expands when the legend is hidden'
    )
    await page.getByLabel('Legend', { exact: true }).check()
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.getByLabel('Population', { exact: true }).check()
    await page.evaluate(() => {
        map.setZoom(2000)
        map.redrawNow()
    })
    await page.waitForFunction(
        () => {
            const slider = document.getElementById('pixels')
            const finest = populationDataset.getDataset(map.getZoom(), 2)
            const resolution = populationDataset.resolutions[populationDataset.datasets.indexOf(finest)]
            return +slider.min === Math.max(2, Math.floor(resolution / map.getZoom()))
        },
        null,
        { timeout: 60000 }
    )
    const zoomedRange = await page.evaluate(() => {
        const finest = populationDataset.getDataset(map.getZoom(), 2)
        const resolution = populationDataset.resolutions[populationDataset.datasets.indexOf(finest)]
        return {
            min: +document.getElementById('pixels').min,
            max: +document.getElementById('pixels').max,
            next: Math.floor(resolution / map.getZoom()) + 1,
            resolution,
        }
    })
    assert.ok(zoomedRange.next <= zoomedRange.max, 'the zoomed slider can select a coarser resolution')
    await populationPixels.fill(String(zoomedRange.min))
    await page.waitForFunction(
        (resolution) => populationGridLayer.getDataset(map.getZoom()).getResolution() === resolution,
        zoomedRange.resolution
    )
    await populationPixels.fill(String(zoomedRange.next))
    await page.waitForFunction(
        (resolution) => populationGridLayer.getDataset(map.getZoom()).getResolution() > resolution,
        zoomedRange.resolution
    )
    await page.evaluate(() => {
        populationDataset.maxCells = 1
        map.redrawNow()
    })
    assert.equal(await populationPixels.isDisabled(), true, 'slider is disabled when only one resolution is safe')
    assert.match(await page.locator('#pixels-hint').textContent(), /Only one population resolution/)
    await page.evaluate(() => {
        populationDataset.maxCells = 50000
        map.redrawNow()
    })
    assert.equal(await populationPixels.isEnabled(), true, 'slider re-enables when more resolutions are safe')
    await page.getByLabel('Land cover', { exact: true }).check()
    await page.evaluate(() => {
        map.setZoom(10)
        map.redraw()
    })
    await page.waitForFunction(
        () => {
            const tile = backgroundLayer.get(12, 558, 488)
            return (
                tile instanceof HTMLImageElement &&
                tile.naturalWidth === 256 &&
                tile.currentSrc === 'https://ec.europa.eu/eurostat/cache/GISCO/mbkg/elevation/12/558/488.png'
            )
        },
        null,
        { timeout: 60000 }
    )
    console.log('Christmas legend, placenames, fonts and resolution controls passed')
} finally {
    if (browser) await browser.close()
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))
}
