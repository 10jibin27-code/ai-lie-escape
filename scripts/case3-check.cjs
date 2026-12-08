const fs = require('fs')
const path = require('path')
const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')

const BASE = process.argv[2] || 'http://127.0.0.1:4173'
const OUT = path.join(__dirname, '..', 'screenshots')
const EXEC = '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'

;(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox', '--lang=ko-KR'] })
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true, locale: 'ko-KR' })
  const page = await context.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))

  await page.goto(`${BASE}/case/noah`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)

  const sheet = () => page.locator('div.fixed.inset-0').last()
  const ask = async (topic, style) => {
    await page.locator('button', { hasText: topic }).first().click()
    await page.waitForTimeout(250)
    await sheet().getByRole('button', { name: new RegExp(style) }).click()
    await page.waitForTimeout(550)
  }

  // 역반응형: 회유에서 심박이 튄다
  await ask('일요일 새벽 행적', '회유')
  await ask('배포 권한 구조', '회유')
  await ask('월요일 감사', '회유')
  await ask('노아의 판정', '회유')
  const bpmAfterEmpathy = await page.evaluate(() => {
    const text = document.body.innerText
    const matches = [...text.matchAll(/BPM (\d{2,3})/g)].map((m) => Number(m[1]))
    return matches
  })

  const catchIt = async (chip, evidence) => {
    await page.locator('button', { hasText: '진술' }).first().click()
    await page.waitForTimeout(300)
    await page.locator('button', { hasText: chip }).first().click()
    await page.waitForTimeout(250)
    await page.locator('button', { hasText: evidence }).first().click()
    await page.waitForTimeout(200)
    await page.getByRole('button', { name: /모순 추궁/ }).first().click()
    await page.waitForTimeout(250)
    await page.getByRole('button', { name: '추궁한다' }).click()
    await page.waitForTimeout(650)
  }

  await catchIt('새벽엔 집에 있었다', '서버실 출입카드')
  await catchIt('배포는 토큰 소유자 본인만 가능하다', 'VPN 할당표')
  await catchIt('오탐 기록은 내 책임이 아니며', '감사 예정 메일')

  // 히든 열쇠: 노아 원본 로그를 '노아의 판정' 진술에 증거 제시
  await page.locator('button', { hasText: '질문' }).first().click()
  await page.waitForTimeout(250)
  await page.locator('button', { hasText: '노아의 판정' }).first().click()
  await page.waitForTimeout(250)
  await sheet().getByRole('button', { name: /증거 제시/ }).click()
  await page.waitForTimeout(250)
  await sheet().getByRole('button', { name: /노아 원본 로그/ }).click()
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(OUT, 'desktop-08-case3-probe.png') })

  await page.locator('button', { hasText: '지목' }).first().click()
  await page.waitForTimeout(250)
  await page.locator('button', { hasText: '윤태경' }).first().click()
  await page.waitForTimeout(250)
  await page.getByRole('button', { name: '판정 받기' }).click()
  await page.waitForTimeout(1200)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(OUT, 'desktop-09-case3-hidden-result.png') })
  const text = await page.locator('body').innerText()

  // 9:16 히든 카드
  await page.getByRole('button', { name: /결과 카드 9:16/ }).click()
  await page.waitForSelector('img[alt="결과 카드 미리보기"]', { timeout: 20000 })
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(OUT, 'desktop-10-case3-hidden-card.png') })
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.getByRole('button', { name: 'PNG 저장' }).click(),
  ])
  const saved = path.join(OUT, 'case3-hidden-story.png')
  await download.saveAs(saved)

  const summary = {
    hidden: text.includes('HIDDEN') || text.includes('히든'),
    gradeS: /NOA \/\/ HIDDEN[\s\S]{0,80}\bS\b/.test(text) || text.includes('노아의 증언'),
    detection: (text.match(/간파율\s*(\d+)%/) || [])[1],
    turns: (text.match(/소요 턴\s*(\d+)\/(\d+)/) || []).slice(1),
    hiddenCard: { size: fs.statSync(saved).size, name: download.suggestedFilename() },
    bpmAfterEmpathy,
    errors,
  }
  fs.writeFileSync(path.join(OUT, 'case3-report.json'), JSON.stringify({ summary, text: text.slice(0, 1200) }, null, 2))
  console.log(JSON.stringify(summary, null, 2))
  await browser.close()
})().catch((err) => {
  console.error('FATAL', err)
  process.exit(1)
})
