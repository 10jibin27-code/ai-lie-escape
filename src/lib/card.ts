import type { CaseData, GameResult } from './types'
import { CASE_COPY, GRADE_COLOR, SITE_URL } from './constants'

export type CardRatio = 'story' | 'square'

const W = 1080
const H: Record<CardRatio, number> = { story: 1920, square: 1080 }

let fontsPromise: Promise<void> | null = null

export function ensureCardFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve()
  if (fontsPromise) return fontsPromise
  fontsPromise = (async () => {
    try {
      await Promise.all(
        ['400 40px Pretendard', '700 40px Pretendard', '900 40px Pretendard'].map((font) =>
          document.fonts.load(font).catch(() => [] as FontFace[]),
        ),
      )
      await document.fonts.ready
    } catch {
      /* 시스템 폰트로 계속 */
    }
  })()
  return fontsPromise
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  weight = 900,
): number {
  let size = startSize
  do {
    ctx.font = `${weight} ${size}px Pretendard, sans-serif`
    if (ctx.measureText(text).width <= maxWidth) break
    size -= 2
  } while (size > 28)
  return size
}

function background(ctx: CanvasRenderingContext2D, ratio: CardRatio, accent: string) {
  const h = H[ratio]
  const base = ctx.createLinearGradient(0, 0, W, h)
  base.addColorStop(0, '#07070c')
  base.addColorStop(0.55, '#0c0a12')
  base.addColorStop(1, '#050509')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, h)

  const glow = (x: number, y: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, h)
    ctx.globalAlpha = 1
  }
  glow(850, 210, 620, accent, 0.24)
  glow(120, h - 280, 560, '#3d2bff', 0.1)

  ctx.strokeStyle = 'rgba(255,255,255,0.045)'
  ctx.lineWidth = 1
  for (let x = 0; x <= W; x += 60) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y <= h; y += 60) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.14)'
  ctx.lineWidth = 2
  roundRect(ctx, 46, 46, W - 92, h - 92, 34)
  ctx.stroke()
}

function waveform(
  ctx: CanvasRenderingContext2D,
  trace: number[],
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
) {
  const samples = trace.length > 2 ? trace.slice(-32) : [72, 78, 74, 90, 82, 100, 88, 72]
  const min = Math.min(...samples) - 6
  const max = Math.max(...samples) + 6
  const step = w / Math.max(1, samples.length - 1)
  ctx.strokeStyle = accent
  ctx.lineWidth = 4
  ctx.lineJoin = 'round'
  ctx.beginPath()
  samples.forEach((value, index) => {
    const px = x + index * step
    const py = y + h - ((value - min) / Math.max(1, max - min)) * h
    if (index === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.stroke()

  ctx.globalAlpha = 0.18
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  ctx.fillStyle = accent
  ctx.fill()
  ctx.globalAlpha = 1
}

export function drawResultCard(
  data: CaseData,
  result: GameResult,
  caught: { chip: string; evidence: string }[],
  trace: number[],
  ratio: CardRatio,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H[ratio]
  const ctx = canvas.getContext('2d')!
  const copy = CASE_COPY[data.id]
  const accent = copy?.accent ?? '#ffb65c'
  const square = ratio === 'square'
  const h = H[ratio]

  background(ctx, ratio, accent)

  const pad = 100
  const left = pad
  const contentW = W - pad * 2
  let y = square ? 96 : 122

  // 헤더
  ctx.fillStyle = accent
  ctx.font = '700 26px Pretendard, sans-serif'
  ctx.fillText('NOA // VERDICT ROOM', left, y)
  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(255,255,255,0.44)'
  ctx.fillText(`CASE ${String(data.no).padStart(2, '0')}`, W - pad, y)
  ctx.textAlign = 'left'
  y += 46
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.beginPath()
  ctx.moveTo(left, y)
  ctx.lineTo(W - pad, y)
  ctx.stroke()
  y += square ? 62 : 82

  // 사건명
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.font = '700 27px Pretendard, sans-serif'
  ctx.fillText(data.difficultyLabel, left, y)
  y += 26

  const titleSize = fitText(ctx, data.title, contentW - 30, square ? 64 : 80)
  ctx.fillStyle = '#f6f2ea'
  ctx.font = `900 ${titleSize}px Pretendard, sans-serif`
  const titleLines = wrap(ctx, data.title, contentW - 30)
  titleLines.forEach((line, index) => {
    if (index === 0) y += titleSize * 0.8
    ctx.fillText(line, left, y)
    y += titleSize * 1.12
  })

  y += square ? 12 : 22

  // 등급
  const grade = result.grade
  const gradeText = grade ?? '—'
  const color = result.kind === 'hidden' ? '#ffd76a' : grade ? GRADE_COLOR[grade] : '#ff6a7a'
  const badge = result.kind === 'hidden' ? 'HIDDEN ENDING' : result.kind === 'success' ? 'ESCAPED' : 'LOCKED'

  if (square) {
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = 42
    ctx.fillStyle = color
    ctx.font = '900 178px Pretendard, sans-serif'
    ctx.fillText(gradeText, left - 4, y + 158)
    ctx.restore()

    ctx.font = '700 24px Pretendard, sans-serif'
    const badgeW = ctx.measureText(badge).width + 40
    ctx.strokeStyle = color
    ctx.globalAlpha = 0.8
    roundRect(ctx, left + 232, y + 30, badgeW, 46, 23)
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = color
    ctx.fillText(badge, left + 252, y + 62)

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '700 26px Pretendard, sans-serif'
    ctx.fillText(result.kicker, left + 232, y + 118)
    y += 246
  } else {
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = 48
    ctx.fillStyle = color
    ctx.font = '900 300px Pretendard, sans-serif'
    ctx.fillText(gradeText, left - 6, y + 250)
    ctx.restore()

    ctx.font = '700 26px Pretendard, sans-serif'
    const badgeW = ctx.measureText(badge).width + 44
    const badgeY = y + 96
    ctx.strokeStyle = color
    ctx.globalAlpha = 0.8
    roundRect(ctx, left + 300, badgeY, badgeW, 52, 26)
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = color
    ctx.fillText(badge, left + 300, badgeY + 35)

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '700 28px Pretendard, sans-serif'
    ctx.fillText(result.kicker, left + 300, badgeY + 100)
    y += 300
  }

  // 통계
  const stats = [
    { label: '소요 턴', value: `${result.turnsUsed} / ${data.turnLimit}` },
    { label: '간파율', value: `${result.detectionRate}%` },
    { label: '최고 BPM', value: `${result.peakBpm}` },
  ]
  const cellW = contentW / 3
  stats.forEach((stat, index) => {
    const cx = left + cellW * index
    ctx.fillStyle = 'rgba(255,255,255,0.38)'
    ctx.font = '700 21px Pretendard, sans-serif'
    ctx.fillText(stat.label, cx, y)
    ctx.fillStyle = '#f6f2ea'
    ctx.font = '900 44px Pretendard, sans-serif'
    ctx.fillText(stat.value, cx, y + 54)
  })
  y += square ? 96 : 118

  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.beginPath()
  ctx.moveTo(left, y)
  ctx.lineTo(W - pad, y)
  ctx.stroke()
  y += square ? 40 : 52

  // 결정적 모순
  ctx.fillStyle = accent
  ctx.font = '700 23px Pretendard, sans-serif'
  ctx.fillText('결정적 모순', left, y)
  y += square ? 40 : 50

  const rows = caught.slice(0, square ? 2 : 3)
  if (rows.length === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.42)'
    ctx.font = '400 24px Pretendard, sans-serif'
    ctx.fillText('간파한 모순이 없습니다.', left, y + 10)
    y += 46
  } else {
    rows.forEach((row) => {
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      if (square) {
        const size = fitText(ctx, row.chip, contentW - 10, 25, 700)
        ctx.font = `700 ${size}px Pretendard, sans-serif`
        ctx.fillText(row.chip, left, y)
        y += 30
        ctx.fillStyle = 'rgba(255,255,255,0.38)'
        ctx.font = '400 20px Pretendard, sans-serif'
        ctx.fillText(`↳ ${row.evidence}`, left + 12, y)
        y += 26
      } else {
        ctx.font = '700 27px Pretendard, sans-serif'
        const chipLines = wrap(ctx, row.chip, contentW - 40)
        chipLines.slice(0, 2).forEach((line) => {
          ctx.fillText(line, left, y)
          y += 36
        })
        ctx.fillStyle = 'rgba(255,255,255,0.4)'
        ctx.font = '400 22px Pretendard, sans-serif'
        ctx.fillText(`↳ ${row.evidence}`, left + 14, y)
        y += 50
      }
    })
  }

  // 파형
  if (!square) {
    y = Math.max(y + 14, h - 650)
    ctx.fillStyle = 'rgba(255,255,255,0.34)'
    ctx.font = '700 22px Pretendard, sans-serif'
    ctx.fillText('HEART RATE TRACE', left, y)
    waveform(ctx, trace, left, y + 24, contentW, 128, accent)
    y += 188
  } else {
    y = Math.max(y + 10, h - 300)
  }

  // 훅 + 푸터
  const hook =
    result.kind === 'hidden'
      ? `BPM ${result.peakBpm}에서 무너졌다. 히든 엔딩.`
      : result.kind === 'success'
        ? `BPM ${result.peakBpm}에서 무너졌다. 내가 무너뜨렸다.`
        : `BPM ${result.peakBpm}에서 문이 잠겼다.`
  ctx.fillStyle = '#f6f2ea'
  ctx.font = '900 34px Pretendard, sans-serif'
  const hookLines = wrap(ctx, hook, contentW)
  hookLines.slice(0, square ? 1 : 2).forEach((line) => {
    ctx.fillText(line, left, y)
    y += 44
  })

  if (!square) {
    y += 18
    ctx.strokeStyle = 'rgba(255,255,255,0.09)'
    ctx.beginPath()
    ctx.moveTo(left, y)
    ctx.lineTo(W - pad, y)
    ctx.stroke()
    y += 34
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.font = '400 24px Pretendard, sans-serif'
    const endingLines = wrap(ctx, result.lines[0] ?? data.logline, contentW)
    endingLines.slice(0, 2).forEach((line) => {
      ctx.fillText(line, left, y)
      y += 34
    })
  }

  ctx.fillStyle = 'rgba(255,255,255,0.34)'
  ctx.font = '400 24px Pretendard, sans-serif'
  ctx.fillText('나보다 잘 봤으면 링크 들고 와라.', left, h - 132)
  ctx.fillStyle = accent
  ctx.font = '700 24px Pretendard, sans-serif'
  ctx.fillText(SITE_URL.replace('https://', ''), left, h - 96)
  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(255,255,255,0.34)'
  ctx.fillText(data.share.hashtags.join('  '), W - pad, h - 96)
  ctx.textAlign = 'left'

  return canvas
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}
