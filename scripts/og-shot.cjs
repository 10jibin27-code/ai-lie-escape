const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')
const path = require('path')

const BASE = process.argv[2] || 'http://127.0.0.1:4173'
const OUT = process.argv[3] || path.join(__dirname, '..', 'public', 'og-cover.png')
const EXEC = '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'

;(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox', '--lang=ko-KR'] })
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto(`${BASE}/og.html`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
  await page.screenshot({ path: OUT })
  console.log('saved', OUT)
  await browser.close()
})().catch((err) => {
  console.error(err)
  process.exit(1)
})
