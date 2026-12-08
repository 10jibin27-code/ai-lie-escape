const fs = require('fs')
const path = require('path')
const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')

const BASE = process.argv[2] || 'http://127.0.0.1:4173'
const OUT = path.join(__dirname, '..', 'screenshots')
const EXEC = '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'

;(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox', '--lang=ko-KR'] })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true, locale: 'ko-KR' })
  const page = await context.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(`${BASE}/case/nightmart`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const sheet = () => page.locator('div.fixed.inset-0').last()

  const ask = async (topic, style) => {
    await page.locator('button', { hasText: topic }).first().click()
    await page.waitForTimeout(250)
    await sheet().getByRole('button', { name: new RegExp(style) }).click()
    await page.waitForTimeout(500)
  }
  await ask('2시대 손님 흐름', '압박')
  await ask('담배 폐기', '압박')

  const catchIt = async (chip, evidence) => {
    await page.locator('button', { hasText: '진술' }).first().click()
    await page.waitForTimeout(300)
    await page.locator('button', { hasText: chip }).first().click()
    await page.waitForTimeout(200)
    await page.locator('button', { hasText: evidence }).first().click()
    await page.getByRole('button', { name: /모순 추궁/ }).first().click()
    await page.waitForTimeout(250)
    await page.getByRole('button', { name: '추궁한다' }).click()
    await page.waitForTimeout(600)
  }
  await catchIt('02~03시엔 계산을 거의 하지 않았다', 'POS 결제취소 로그')
  await catchIt('파손 담배는 후문 분리수거장에 버렸다', '후문 · 백룸 CCTV')

  await page.locator('button', { hasText: '지목' }).first().click()
  await page.waitForTimeout(250)
  await page.locator('button', { hasText: '한서윤' }).first().click()
  await page.waitForTimeout(250)
  await page.getByRole('button', { name: '판정 받기' }).click()
  await page.waitForTimeout(1000)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(OUT, 'mobile-09-case2-result.png') })

  await page.getByRole('button', { name: /결과 카드 1:1/ }).click()
  await page.waitForSelector('img[alt="결과 카드 미리보기"]', { timeout: 20000 })
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(OUT, 'mobile-10-case2-card.png') })
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.getByRole('button', { name: 'PNG 저장' }).click(),
  ])
  const saved = path.join(OUT, 'case2-square.png')
  await download.saveAs(saved)
  const text = await page.locator('body').innerText()
  console.log(JSON.stringify({
    grade: (text.match(/\n([SABCD])\n/) || [])[1],
    detection: (text.match(/간파율\s*(\d+)%/) || [])[1],
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    card: { size: fs.statSync(saved).size, name: download.suggestedFilename() },
    errors,
  }, null, 2))
  await browser.close()
})().catch((err) => {
  console.error('FATAL', err)
  process.exit(1)
})
