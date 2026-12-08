const fs = require('fs')
const path = require('path')
const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')

const BASE = process.argv[2] || 'http://127.0.0.1:4173'
const OUT = process.argv[3] || path.join(__dirname, '..', 'screenshots')
const EXEC = '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'
fs.mkdirSync(OUT, { recursive: true })

const report = { base: BASE, startedAt: new Date().toISOString(), desktop: {}, mobile: {}, pages: {}, consoleErrors: [], pageErrors: [] }

function attach(page, bucket) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      report.consoleErrors.push({ view: bucket, text: msg.text() })
    }
  })
  page.on('pageerror', (err) => report.pageErrors.push({ view: bucket, text: String(err) }))
}

async function overflow(page) {
  return page.evaluate(() => {
    const de = document.documentElement
    return { scrollW: de.scrollWidth, clientW: de.clientWidth, diff: de.scrollWidth - de.clientWidth }
  })
}

async function shot(page, name) {
  const file = path.join(OUT, name)
  await page.screenshot({ path: file, fullPage: false })
  return file
}

async function playCase(page, tag) {
  const steps = {}

  // 사건 입장
  await page.getByRole('link', { name: /1클릭 심문 시작/ }).first().click()
  await page.waitForURL(/\/case\/b12/, { timeout: 15000 })
  await page.waitForTimeout(900)
  steps.roomShot = await shot(page, `${tag}-02-interrogation.png`)
  steps.roomOverflow = await overflow(page)

  // 질문 1: 야간 근무 동선 -> 압박
  await page.locator('button', { hasText: '야간 근무 동선' }).first().click()
  await page.waitForTimeout(350)
  steps.sheetShot = tag === 'desktop' ? await shot(page, `${tag}-03-question-sheet.png`) : null
  await page.locator('div.fixed.inset-0').last().getByRole('button', { name: /압박/ }).click()
  await page.waitForTimeout(700)

  // 질문 2: 택배함 관리 -> 압박
  await page.locator('button', { hasText: '택배함 관리' }).first().click()
  await page.waitForTimeout(300)
  await page.locator('div.fixed.inset-0').last().getByRole('button', { name: /압박/ }).click()
  await page.waitForTimeout(700)

  // 진술 탭 -> S1 + E1 추궁
  await page.locator('button', { hasText: '진술' }).first().click()
  await page.waitForTimeout(350)
  await page.locator('button', { hasText: '관리실을 한 번도 비우지 않았다' }).first().click()
  await page.waitForTimeout(300)
  await page.locator('button', { hasText: '출입카드 로그' }).first().click()
  await page.getByRole('button', { name: /모순 추궁/ }).first().click()
  await page.waitForTimeout(350)
  await page.getByRole('button', { name: '추궁한다' }).click()
  await page.waitForTimeout(900)

  // 두 번째 간파: S2 + E3
  await page.locator('button', { hasText: '마스터 비번은 소장님만 안다' }).first().click()
  await page.waitForTimeout(300)
  await page.locator('button', { hasText: '관리실 화이트보드' }).first().click()
  await page.getByRole('button', { name: /모순 추궁/ }).first().click()
  await page.waitForTimeout(300)
  await page.getByRole('button', { name: '추궁한다' }).click()
  await page.waitForTimeout(900)
  steps.caughtShot = await shot(page, `${tag}-04-caught.png`)
  steps.caughtOverflow = await overflow(page)
  steps.caughtText = await page.locator('body').innerText().then((text) => ({
    hasS1: text.includes('S1') || text.includes('모순 간파'),
    hasTurn: /TURN \d+\/12/.test(text),
  }))

  // 최종 지목
  await page.locator('button', { hasText: '지목' }).first().click()
  await page.waitForTimeout(300)
  await page.locator('button', { hasText: '박정호' }).first().click()
  await page.waitForTimeout(300)
  await page.getByRole('button', { name: '판정 받기' }).click()
  await page.waitForTimeout(1100)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  steps.resultShot = await shot(page, `${tag}-05-result.png`)
  steps.resultOverflow = await overflow(page)
  steps.resultText = (await page.locator('body').innerText()).slice(0, 400)

  // 결과 카드 1:1 다운로드
  await page.getByRole('button', { name: /결과 카드 1:1/ }).click()
  await page.waitForSelector('img[alt="결과 카드 미리보기"]', { timeout: 20000 })
  await page.waitForTimeout(500)
  steps.cardShot = await shot(page, `${tag}-06-card-square.png`)
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.getByRole('button', { name: 'PNG 저장' }).click(),
  ])
  const saved = path.join(OUT, `${tag}-card-square-download.png`)
  await download.saveAs(saved)
  steps.download = { name: download.suggestedFilename(), size: fs.statSync(saved).size, path: saved }

  // 9:16 카드도 확인
  await page.getByRole('button', { name: '9:16으로' }).click()
  await page.waitForTimeout(900)
  steps.cardStory = await page.evaluate(() => {
    const img = document.querySelector('img[alt="결과 카드 미리보기"]')
    return img ? { w: img.naturalWidth, h: img.naturalHeight } : null
  })
  await page.keyboard.press('Escape')

  return steps
}

async function checkPages(page) {
  const out = {}
  for (const [name, expect] of [
    ['about', '심문실 탈출'],
    ['privacy', '개인정보처리방침'],
    ['terms', '이용약관'],
  ]) {
    await page.goto(`${BASE}/${name}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    out[name] = {
      hasTitle: (await page.locator('h1').first().innerText()).includes(expect),
      overflow: await overflow(page),
      shot: await shot(page, `desktop-07-${name}.png`),
    }
  }
  await page.goto(`${BASE}/no-such-room`, { waitUntil: 'networkidle' })
  out.notFound = { text: await page.locator('h1').first().innerText() }
  return out
}

;(async () => {
  const browser = await chromium.launch({
    executablePath: EXEC,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=ko-KR'],
  })

  // 데스크톱
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, acceptDownloads: true, locale: 'ko-KR' })
  const dPage = await desktop.newPage()
  attach(dPage, 'desktop')
  const homeResp = await dPage.goto(BASE, { waitUntil: 'networkidle' })
  report.desktop.status = homeResp && homeResp.status()
  await dPage.evaluate(() => document.fonts.ready)
  await dPage.waitForTimeout(700)
  report.desktop.title = await dPage.title()
  report.desktop.fonts = await dPage.evaluate(() => document.fonts.check('16px Pretendard'))
  report.desktop.homeOverflow = await overflow(dPage)
  report.desktop.homeShot = await shot(dPage, 'desktop-01-home.png')
  report.desktop.cases = await dPage.locator('#cases a[href^="/case/"]').count()
  report.desktop.play = await playCase(dPage, 'desktop')
  report.desktop.cardPage = await checkPages(dPage)
  await desktop.close()

  // 모바일
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true, locale: 'ko-KR' })
  const mPage = await mobile.newPage()
  attach(mPage, 'mobile')
  await mPage.goto(BASE, { waitUntil: 'networkidle' })
  await mPage.evaluate(() => document.fonts.ready)
  await mPage.waitForTimeout(700)
  report.mobile.homeOverflow = await overflow(mPage)
  report.mobile.homeShot = await shot(mPage, 'mobile-01-home.png')
  report.mobile.play = await playCase(mPage, 'mobile')
  await mPage.goto(`${BASE}/case/nightmart`, { waitUntil: 'networkidle' })
  await mPage.waitForTimeout(600)
  report.mobile.case2Overflow = await overflow(mPage)
  report.mobile.case2Shot = await shot(mPage, 'mobile-08-case2.png')
  await mobile.close()

  report.finishedAt = new Date().toISOString()
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify({
    desktop: {
      status: report.desktop.status,
      title: report.desktop.title,
      fonts: report.desktop.fonts,
      homeOverflow: report.desktop.homeOverflow,
      cases: report.desktop.cases,
      download: report.desktop.play.download,
      cardStory: report.desktop.play.cardStory,
      result: report.desktop.play.resultText.slice(0, 160),
      pages: report.desktop.cardPage,
    },
    mobile: {
      homeOverflow: report.mobile.homeOverflow,
      roomOverflow: report.mobile.play.roomOverflow,
      caughtOverflow: report.mobile.play.caughtOverflow,
      resultOverflow: report.mobile.play.resultOverflow,
      download: report.mobile.play.download,
      case2Overflow: report.mobile.case2Overflow,
    },
    consoleErrors: report.consoleErrors,
    pageErrors: report.pageErrors,
  }, null, 2))
  await browser.close()
})().catch(async (err) => {
  console.error('FATAL', err)
  fs.writeFileSync(path.join(OUT, 'report-error.json'), JSON.stringify({ error: String(err), report }, null, 2))
  process.exit(1)
})
