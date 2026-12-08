import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import Face from '../components/Face'
import Gauge from '../components/Gauge'
import HeartMonitor from '../components/HeartMonitor'
import { CASE_COPY, GRADE_COLOR, HIDDEN_LABEL, SITE_URL } from '../lib/constants'
import { getCase } from '../lib/cases'
import { drawResultCard, downloadCanvas, ensureCardFonts, type CardRatio } from '../lib/card'
import {
  accuse,
  accusationsOpen,
  allLies,
  ask,
  canAsk,
  catchContradiction,
  createGame,
  findClaim,
  openAccusation,
  probeWithEvidence,
  TELL_ICON,
  TELL_LABEL,
  topicOpen,
  turnsLeft,
} from '../lib/engine'
import { recordResult } from '../lib/storage'
import type { CaseData, Claim, GameResult, GameState, Style, Topic } from '../lib/types'
import NotFound from './NotFound'

type Tab = 'ask' | 'claims' | 'evidence' | 'accuse'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'ask', label: '질문', icon: '⌁' },
  { id: 'claims', label: '진술', icon: '❝' },
  { id: 'evidence', label: '증거', icon: '🗂' },
  { id: 'accuse', label: '지목', icon: '⚖' },
]

function Sheet({
  open,
  onClose,
  children,
  title,
}: {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  title: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" aria-label="닫기" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 max-h-[86dvh] w-full overflow-y-auto rounded-t-2xl border border-white/12 bg-[#0e0e17] px-4 pb-6 pt-4 shadow-[0_30px_90px_rgba(0,0,0,0.85)] sm:max-w-[560px] sm:rounded-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15 sm:hidden" />
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-black text-cream">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-lg border border-white/10 px-2.5 py-1 text-[12px] text-cream/50">
            닫기
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  )
}

function Transcript({ state, data, accent }: { state: GameState; data: CaseData; accent: string }) {
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = endRef.current?.parentElement
    if (node) node.scrollTop = node.scrollHeight
  }, [state.log.length])

  return (
    <div className="panel h-[clamp(150px,23dvh,240px)] overflow-y-auto px-3 py-3 lg:h-[clamp(260px,42dvh,430px)]">
      <div className="space-y-2">
        {state.log.map((entry) => {
          if (entry.kind === 'system') {
            return (
              <p key={entry.id} className="mono rounded-md border-l-2 px-2 py-1 text-[9.5px] leading-relaxed text-cream/35" style={{ borderColor: accent }}>
                {entry.text}
              </p>
            )
          }
          if (entry.kind === 'meta') {
            return (
              <div key={entry.id} className="rounded-lg border border-ice/20 bg-ice/[0.06] px-2.5 py-2">
                <p className="mono text-[8.5px] tracking-[0.14em] text-ice/70">NOA</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-cream/60">{entry.text}</p>
              </div>
            )
          }
          if (entry.kind === 'question') {
            return (
              <div key={entry.id} className="flex justify-end">
                <p className="max-w-[86%] rounded-xl rounded-br-sm border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11px] leading-relaxed text-cream/80">
                  {entry.text}
                </p>
              </div>
            )
          }
          if (entry.kind === 'analysis') {
            return (
              <p key={entry.id} className="mono flex items-center gap-1.5 text-[9px] text-cream/35">
                <span style={{ color: accent }}>◈</span> {entry.text}
              </p>
            )
          }
          if (entry.kind === 'hint') {
            return (
              <p key={entry.id} className="rounded-md bg-amber/[0.08] px-2 py-1 text-[9.5px] text-amber/80">
                ▸ {entry.text}
              </p>
            )
          }
          const isBreak = entry.kind === 'break'
          return (
            <div key={entry.id} className="flex gap-1.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[8px]" style={{ borderColor: isBreak ? '#ff5f72' : 'rgba(255,255,255,0.12)', color: isBreak ? '#ff5f72' : 'rgba(255,255,255,0.5)' }}>
                {isBreak ? '!' : '·'}
              </span>
              <div className="min-w-0">
                <p className="mono text-[8px] tracking-wide" style={{ color: isBreak ? '#ff8a96' : 'rgba(255,255,255,0.35)' }}>
                  {entry.speaker ?? data.suspect.name}
                </p>
                <p className={`mt-0.5 text-[11.5px] leading-relaxed ${isBreak ? 'text-[#ffc7cd]' : 'text-cream/80'}`}>
                  {entry.text}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>
    </div>
  )
}

function TopicRow({
  topic,
  state,
  data,
  onOpen,
}: {
  topic: Topic
  state: GameState
  data: CaseData
  onOpen: (topic: Topic) => void
}) {
  const asked = state.asked[topic.id] ?? []
  const locked = !topicOpen(state, data, topic)
  const pressLeft = !asked.includes('press')
  const empathyLeft = !asked.includes('empathy')
  const done = !pressLeft && !empathyLeft

  return (
    <button
      type="button"
      onClick={() => onOpen(topic)}
      className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 text-left transition hover:border-white/15 hover:bg-white/[0.05] disabled:opacity-50"
      disabled={locked || done}
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-[14px]">{topic.icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[12.5px] font-bold text-cream/90">{topic.label}</span>
          {done && <span className="mono shrink-0 text-[8px] text-cream/25">완료</span>}
          {locked && <span className="mono shrink-0 text-[8px] text-hazard/70">신뢰 {topic.requiresTrust}+</span>}
        </span>
        <span className="mt-0.5 block truncate text-[10px] text-cream/35">{topic.desc}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1">
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${pressLeft ? 'bg-hazard/70' : 'bg-white/15'}`} />
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${empathyLeft ? 'bg-mint/70' : 'bg-white/15'}`} />
      </span>
      <span className="shrink-0 text-[10px] text-cream/25">{locked ? '🔒' : '→'}</span>
    </button>
  )
}

function ResultView({
  data,
  state,
  onRetry,
}: {
  data: CaseData
  state: GameState
  onRetry: () => void
}) {
  const result = state.result!
  const navigate = useNavigate()
  const [cardRatio, setCardRatio] = useState<CardRatio | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const grade = result.grade
  const color = result.kind === 'hidden' ? '#ffd76a' : grade ? GRADE_COLOR[grade] : '#ff5f72'
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const caught = state.catches.map((entry) => {
    const claim = findClaim(data, entry.claimId)
    const evidence = data.evidence.find((item) => item.id === entry.evidenceId)
    return { chip: claim?.chip ?? entry.claimId, evidence: evidence?.name ?? entry.evidenceId }
  })

  const nextCaseNo = data.no < 3 ? data.no + 1 : null
  const nextCase = nextCaseNo ? ['b12', 'nightmart', 'noah'][nextCaseNo - 1] : null

  useEffect(() => {
    if (!cardRatio) {
      setPreview(null)
      return
    }
    let cancelled = false
    ;(async () => {
      await ensureCardFonts()
      if (cancelled) return
      const canvas = drawResultCard(data, result, caught, state.bpmTrace, cardRatio)
      setPreview(canvas.toDataURL('image/png'))
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardRatio, data, result])

  const download = async () => {
    if (!cardRatio) return
    await ensureCardFonts()
    const canvas = drawResultCard(data, result, caught, state.bpmTrace, cardRatio)
    downloadCanvas(canvas, `lie-escape-${data.id}-${cardRatio}.png`)
  }

  const share = async () => {
    const text = `나 [${data.title}] ${result.kind === 'hidden' ? '히든 엔딩' : `${grade}등급`}으로 탈출함. ${result.turnsUsed}턴. 너는 몇 턴? ${SITE_URL}/case/${data.id}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-6 sm:px-6">
      <div className="panel relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl" style={{ background: `${color}22` }} />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mono text-[9.5px] tracking-[0.22em]" style={{ color }}>
              NOA // {result.kind === 'hidden' ? HIDDEN_LABEL : result.kind === 'success' ? 'ESCAPED' : 'LOCKED'}
            </p>
            <h1 className="mt-2 text-[24px] font-black leading-tight tracking-tight text-cream sm:text-[30px]">{result.title}</h1>
            <p className="mt-1 text-[12px] text-cream/45">{result.kicker}</p>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-[86px] font-black leading-none" style={{ color, textShadow: `0 0 44px ${color}66` }}>
              {grade ?? '—'}
            </span>
          </div>
        </div>

        <div className="relative mt-5 space-y-1.5 border-y border-white/[0.07] py-4">
          {result.lines.map((line) => (
            <p key={line} className="text-[12.5px] leading-relaxed text-cream/65">{line}</p>
          ))}
        </div>

        <dl className="relative mt-4 grid grid-cols-4 gap-2">
          {[
            { label: '소요 턴', value: `${result.turnsUsed}/${data.turnLimit}` },
            { label: '간파율', value: `${result.detectionRate}%` },
            { label: '최고 BPM', value: `${result.peakBpm}` },
            { label: '오판', value: `${result.mistakes}` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2 py-2">
              <dt className="text-[9px] text-cream/35">{stat.label}</dt>
              <dd className="mono mt-0.5 text-[15px] font-bold text-cream">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="relative mt-4">
          <p className="mono text-[9px] tracking-[0.18em] text-cream/30">결정적 모순</p>
          {caught.length === 0 ? (
            <p className="mt-1.5 text-[11.5px] text-cream/35">간파한 모순이 없습니다. 다음 판에서는 BPM의 두 번째 산을 보세요.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {caught.map((item) => (
                <li key={item.chip} className="flex items-start gap-2 text-[11.5px] leading-relaxed">
                  <span className="mt-0.5 shrink-0" style={{ color }}>✓</span>
                  <span className="min-w-0 text-cream/70">
                    {item.chip}
                    <span className="ml-1.5 text-cream/30">↳ {item.evidence}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {result.kind === 'hidden' && (
          <p className="relative mt-4 rounded-lg border border-[#ffd76a]/25 bg-[#ffd76a]/[0.07] px-3 py-2 text-[11px] text-[#ffe6a3]">
            히든 엔딩 · 전 거짓 간파 + 무오판 + 잔여 턴까지. 이 결말은 공략 없이는 거의 나오지 않습니다.
          </p>
        )}

        <div className="relative mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => setCardRatio('story')} className="btn-primary px-4 py-2.5 text-[12px]">
            결과 카드 9:16
          </button>
          <button type="button" onClick={() => setCardRatio('square')} className="btn-ghost px-4 py-2.5 text-[12px]">
            결과 카드 1:1
          </button>
          <button type="button" onClick={share} className="btn-ghost px-4 py-2.5 text-[12px]">
            {copied ? '복사됨 ✓' : '도전장 복사'}
          </button>
        </div>

        <div className="relative mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onRetry} className="btn-ghost px-4 py-2.5 text-[12px]">
            같은 사건 다시
          </button>
          {nextCase && (
            <button type="button" onClick={() => navigate(`/case/${nextCase}`)} className="btn-ghost border-amber/25 px-4 py-2.5 text-[12px] text-amber">
              다음 사건 → {nextCaseNo}
            </button>
          )}
          <Link to="/" className="btn-ghost px-4 py-2.5 text-[12px]">사건 목록</Link>
        </div>
      </div>

      <div className="mt-3">
        <AdSlot />
      </div>

      <Sheet open={cardRatio !== null} onClose={() => setCardRatio(null)} title="결과 카드 저장">
        <div className="rounded-xl border border-white/[0.08] bg-black/30 p-2">
          {preview ? (
            <img src={preview} alt="결과 카드 미리보기" className="mx-auto max-h-[52dvh] w-auto rounded-lg" />
          ) : (
            <div className="grid h-56 place-items-center text-[11px] text-cream/35">카드를 그리는 중…</div>
          )}
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={download} disabled={!preview} className="btn-primary flex-1 py-2.5 text-[12px]">
            PNG 저장
          </button>
          <button
            type="button"
            onClick={() => setCardRatio(cardRatio === 'story' ? 'square' : 'story')}
            className="btn-ghost px-4 py-2.5 text-[12px]"
          >
            {cardRatio === 'story' ? '1:1로' : '9:16으로'}
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] text-cream/30">파일은 이 기기에만 저장됩니다 · 워터마크 없음</p>
      </Sheet>
    </div>
  )
}

export default function Case() {
  const { id = '' } = useParams()
  const data = getCase(id)
  const accent = data ? CASE_COPY[data.id].accent : '#ffb65c'
  const [state, setState] = useState<GameState | null>(data ? createGame(data) : null)
  const [tab, setTab] = useState<Tab>('ask')
  const [sheetTopic, setSheetTopic] = useState<Topic | null>(null)
  const [sheetMode, setSheetMode] = useState<'style' | 'evidence'>('style')
  const [selectedClaim, setSelectedClaim] = useState<string | null>(null)
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null)
  const [confirmCatch, setConfirmCatch] = useState(false)
  const [confirmAccuse, setConfirmAccuse] = useState<string | null>(null)
  const [lastDelta, setLastDelta] = useState(0)
  const [flash, setFlash] = useState<'none' | 'hit' | 'miss'>('none')
  const recorded = useRef<GameResult | null>(null)

  useEffect(() => {
    if (!data) return
    setState(createGame(data))
    setTab('ask')
    recorded.current = null
  }, [data])

  useEffect(() => {
    if (!state?.result || !state.result || recorded.current === state.result) return
    if (!data) return
    recorded.current = state.result
    recordResult(data.id, state.result)
  }, [state, data])

  useEffect(() => {
    if (!state || state.log.length === 0) return
    const last = state.log[state.log.length - 1]
    if (last.bpm !== undefined) {
      setLastDelta(last.bpm - (state.bpmTrace[state.bpmTrace.length - 2] ?? last.bpm))
    }
    if (last.kind === 'break') {
      setFlash('hit')
      const timer = window.setTimeout(() => setFlash('none'), 700)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [state?.log])

  const lies = useMemo(() => (data ? allLies(data) : []), [data])

  if (!data || !state) return <NotFound />

  const copy = CASE_COPY[data.id]
  const left = turnsLeft(state, data)
  const open = accusationsOpen(state, data)
  const claimList = state.claimIds.map((claimId) => findClaim(data, claimId)).filter(Boolean) as Claim[]
  const canFinish = state.phase === 'accuse' || open
  const sheetClaim = sheetTopic
    ? ([...state.claimIds].reverse().map((claimId) => findClaim(data, claimId)).find((claim) => claim?.topicId === sheetTopic.id) ?? null)
    : null
  const probeReady =
    sheetClaim !== null &&
    data.evidence.some((evidence) => !state.tried.includes(`${sheetClaim.id}|${evidence.id}`))
  const worksheet: Topic | null = sheetTopic

  const doAsk = (style: Style) => {
    if (!worksheet) return
    setState(ask(state, data, worksheet.id, style))
    setSheetTopic(null)
  }

  const doProbe = (evidenceId: string) => {
    if (!worksheet) return
    setState(probeWithEvidence(state, data, worksheet.id, evidenceId))
    setSheetTopic(null)
  }

  const doCatch = () => {
    if (!selectedClaim || !selectedEvidence) return
    const next = catchContradiction(state, data, selectedClaim, selectedEvidence)
    setState(next)
    setConfirmCatch(false)
    setSelectedEvidence(null)
    if (next.mistakes > state.mistakes) {
      setFlash('miss')
      window.setTimeout(() => setFlash('none'), 600)
    }
    setSelectedClaim(null)
  }

  const doAccuse = () => {
    if (!confirmAccuse) return
    let next = state
    if (next.phase === 'playing') next = openAccusation(next, data)
    setState(accuse(next, data, confirmAccuse))
    setConfirmAccuse(null)
  }

  if (state.phase === 'done' && state.result) {
    return (
      <ResultView
        data={data}
        state={state}
        onRetry={() => {
          setState(createGame(data))
          setTab('ask')
          setSelectedClaim(null)
          setSelectedEvidence(null)
          recorded.current = null
        }}
      />
    )
  }

  return (
    <div className={`mx-auto w-full max-w-[1120px] px-3 pb-6 pt-4 sm:px-6 ${flash === 'hit' ? 'shake' : ''}`}>
      {/* 사건 헤더 */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Link to="/" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-[12px] text-cream/50 hover:text-cream">
            ←
          </Link>
          <div className="min-w-0">
            <p className="mono text-[8.5px] tracking-[0.16em] text-cream/30">
              CASE {String(data.no).padStart(2, '0')} · {copy.room}
            </p>
            <h1 className="truncate text-[15px] font-black tracking-tight text-cream sm:text-[17px]">{data.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="chip" style={{ borderColor: `${accent}33`, background: copy.soft, color: accent }}>
            간파 {state.caughtIds.length}/{data.requiredCatches}
          </span>
          <span className={`mono rounded-full border px-2.5 py-1 text-[10px] ${left <= 2 ? 'border-hazard/40 bg-hazard/10 text-hazard' : 'border-white/10 bg-white/[0.04] text-cream/60'}`}>
            TURN {state.turn}/{data.turnLimit}
          </span>
        </div>
      </div>

      <div className="grid min-w-0 gap-3 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* 좌: 얼굴 + 모니터 */}
        <div className="min-w-0 lg:sticky lg:top-[74px] lg:self-start">
          <div className="grid grid-cols-[1.05fr_1fr] items-stretch gap-2 lg:grid-cols-1">
            <Face
              look={data.suspect.look}
              bpm={state.bpm}
              mood={state.mood}
              tell={state.lastTell ?? 'none'}
              accent={accent}
              name={data.suspect.name}
            />
            <div className="flex min-w-0 flex-col gap-2">
              <HeartMonitor bpm={state.bpm} trace={state.bpmTrace} accent={accent} compact />
              <div className="panel-tight min-w-0 space-y-2 px-3 py-2.5">
                <Gauge label="신뢰도" value={state.trust} accent={accent} danger hint={state.trust < 25 ? '낮음 — 잠긴 주제 있음' : '회유로 올릴 수 있음'} />
                <Gauge label="동요" value={state.agitation} accent={accent} hint={state.agitation >= 80 ? '붕괴 직전 — 지금 추궁하세요' : undefined} />
              </div>
            </div>
          </div>

          <div className="panel-tight mt-2 flex items-center gap-2 px-3 py-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 text-[11px]">{data.suspect.name.slice(0, 1)}</span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-cream/80">
                {data.suspect.name} <span className="font-normal text-cream/35">· {data.suspect.age}세 · {data.suspect.job}</span>
              </p>
              <p className="mono truncate text-[8.5px] text-cream/30">
                LAST {state.lastTell ? `${TELL_ICON[state.lastTell]} ${TELL_LABEL[state.lastTell]}` : '관찰 중'} · {lastDelta >= 0 ? '+' : ''}{lastDelta}
              </p>
            </div>
          </div>

          <div className="panel-tight mt-2 hidden px-3 py-2 lg:block">
            <p className="mono text-[8px] tracking-[0.14em] text-cream/25">YOUR POSITION</p>
            <p className="mt-1 text-[10px] leading-relaxed text-cream/45">{data.role}</p>
          </div>
        </div>

        {/* 우: 기록 + 조작 */}
        <div className="min-w-0">
          <Transcript state={state} data={data} accent={accent} />

          <div className="mt-2 flex gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
            {TABS.map((item) => {
              const badge = item.id === 'claims' ? claimList.length : item.id === 'accuse' ? (open ? '!' : null) : null
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-bold transition ${
                    tab === item.id ? 'bg-white/[0.09] text-cream' : 'text-cream/40 hover:text-cream/70'
                  }`}
                >
                  <span className="text-[12px]">{item.icon}</span>
                  {item.label}
                  {badge !== null && badge !== 0 && (
                    <span className="mono rounded-full bg-amber/20 px-1.5 py-0.5 text-[8px] text-amber">{badge}</span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="panel mt-2 min-h-[232px] px-3 py-3">
            {tab === 'ask' && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="mono text-[8.5px] tracking-[0.16em] text-cream/30">QUESTION LIST</p>
                  <p className="text-[9px] text-cream/25">질문 1턴 · 증거 제시 1턴 · 추궁 성공 1턴 / 실패 2턴</p>
                </div>
                <div className="space-y-1.5">
                  {data.topics.map((topic) => (
                    <TopicRow
                      key={topic.id}
                      topic={topic}
                      state={state}
                      data={data}
                      onOpen={(next) => {
                        setSheetTopic(next)
                        setSheetMode('style')
                      }}
                    />
                  ))}
                </div>
                <p className="mt-2.5 text-[9.5px] leading-relaxed text-cream/25">
                  {data.reaction === 'inverse'
                    ? '이 대상은 압박에 차분해집니다. 너무 고요한 파형과 회유의 스파이크를 함께 보세요.'
                    : '거짓 답변은 파형에 0.4초 늦은 2차 피크를 남깁니다. BPM이 튄 주제의 진술을 의심하세요.'}
                </p>
              </div>
            )}

            {tab === 'claims' && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="mono text-[8.5px] tracking-[0.16em] text-cream/30">STATEMENTS</p>
                  <p className="text-[9px] text-cream/25">진술을 고르고 증거를 붙이세요</p>
                </div>
                {claimList.length === 0 ? (
                  <p className="py-8 text-center text-[11.5px] text-cream/35">아직 확보한 진술이 없습니다. 질문 탭에서 심문을 시작하세요.</p>
                ) : (
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {claimList.map((claim) => {
                      const caught = state.caughtIds.includes(claim.id)
                      const active = selectedClaim === claim.id
                      return (
                        <button
                          key={claim.id}
                          type="button"
                          onClick={() => {
                            setSelectedClaim(active ? null : claim.id)
                            setSelectedEvidence(null)
                          }}
                          disabled={caught}
                          className={`rounded-xl border px-2.5 py-2 text-left transition ${
                            caught
                              ? 'border-mint/25 bg-mint/[0.06] opacity-70'
                              : active
                                ? 'border-amber/50 bg-amber/[0.08]'
                                : 'border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="mono text-[8px] px-1.5 py-0.5 rounded" style={{ background: `${accent}1a`, color: accent }}>{claim.tag}</span>
                            <span className="mono text-[8px] text-cream/25">{caught ? '간파 완료' : '제시 가능'}</span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-cream/70">
                            {caught && <span className="mr-1 text-mint">✓</span>}
                            {claim.chip}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                )}

                {selectedClaim && (
                  <div className="mt-2.5 rounded-xl border border-white/[0.08] bg-black/25 p-2.5">
                    <p className="text-[10.5px] leading-relaxed text-cream/60">
                      “{findClaim(data, selectedClaim)?.text}”
                    </p>
                    <p className="mono mt-2 text-[8.5px] tracking-[0.12em] text-cream/30">증거 선택</p>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {data.evidence.map((evidence) => (
                        <button
                          key={evidence.id}
                          type="button"
                          onClick={() => setSelectedEvidence(evidence.id)}
                          className={`rounded-lg border px-2 py-1.5 text-left text-[9.5px] transition ${
                            selectedEvidence === evidence.id
                              ? 'border-amber/50 bg-amber/[0.1] text-cream'
                              : 'border-white/[0.07] bg-white/[0.02] text-cream/55 hover:bg-white/[0.05]'
                          }`}
                        >
                          <span className="mr-1">{evidence.icon}</span>
                          {evidence.name}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmCatch(true)}
                      disabled={!selectedEvidence}
                      className="btn-primary mt-2 w-full py-2 text-[11.5px]"
                    >
                      모순 추궁 <span className="text-[9px] font-bold opacity-70">성공 -1턴 / 실패 -2턴</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === 'evidence' && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="mono text-[8.5px] tracking-[0.16em] text-cream/30">EVIDENCE LOCKER</p>
                  <p className="text-[9px] text-cream/25">{data.evidence.length}건</p>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {data.evidence.map((evidence) => (
                    <div key={evidence.id} className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-2.5 py-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px]">{evidence.icon}</span>
                        <p className="text-[11px] font-bold text-cream/80">{evidence.name}</p>
                        <span className="mono ml-auto text-[8px] text-cream/25">{evidence.id}</span>
                      </div>
                      <p className="mt-1 text-[9.5px] leading-snug text-cream/40">{evidence.desc}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[9.5px] leading-relaxed text-cream/25">증거는 진술 탭에서 진술과 조합해 추궁하거나, 질문 탭의 '증거 제시'로 반응을 볼 수 있습니다.</p>
              </div>
            )}

            {tab === 'accuse' && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <p className="mono text-[8.5px] tracking-[0.16em] text-cream/30">FINAL VERDICT</p>
                  <p className="text-[9px] text-cream/25">간파 {state.caughtIds.length}/{data.requiredCatches}</p>
                </div>
                <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                  <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (state.caughtIds.length / data.requiredCatches) * 100)}%`, background: accent }} />
                </div>
                <p className="mb-2 text-[10px] leading-relaxed text-cream/35">
                  {open ? data.accusationPrompt : `필수 모순 ${data.requiredCatches}개를 간파해야 최종 지목이 열립니다. 지금 ${state.caughtIds.length}개.`}
                </p>
                <div className="space-y-1.5">
                  {data.accusations.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!open}
                      onClick={() => setConfirmAccuse(item.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5 text-left transition enabled:hover:border-amber/40 enabled:hover:bg-amber/[0.06] disabled:opacity-40"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-bold text-cream/85">{item.label}</span>
                        <span className="block truncate text-[9.5px] text-cream/35">{item.sub}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-cream/30">지목 →</span>
                    </button>
                  ))}
                </div>
                {canFinish && state.turn >= data.turnLimit && (
                  <p className="mt-2 text-[9.5px] text-amber/70">시간이 끝났습니다. 지금 지목하지 않으면 판정이 유지됩니다.</p>
                )}
              </div>
            )}
          </div>

          <div className="mt-2 hidden sm:block">
            <AdSlot />
          </div>
        </div>
      </div>

      {/* 질문 시트 */}
      <Sheet
        open={worksheet !== null}
        onClose={() => setSheetTopic(null)}
        title={worksheet ? `${worksheet.icon} ${worksheet.label}` : ''}
      >
        {worksheet && (
          <>
            <p className="text-[11.5px] leading-relaxed text-cream/50">{worksheet.desc}</p>
            {worksheet.requiresTrust !== undefined && state.trust < worksheet.requiresTrust && (
              <p className="mt-2 rounded-lg border border-hazard/25 bg-hazard/[0.08] px-2.5 py-2 text-[10.5px] text-hazard/90">
                신뢰도 {worksheet.requiresTrust} 이상 필요 · 회유로 신뢰를 올리세요. (현재 {state.trust})
              </p>
            )}
            {sheetMode === 'style' ? (
              <div className="mt-3 grid gap-2">
                <button
                  type="button"
                  disabled={!canAsk(state, data, worksheet.id, 'press')}
                  onClick={() => doAsk('press')}
                  className="flex items-center gap-3 rounded-xl border border-hazard/25 bg-hazard/[0.06] px-3 py-3 text-left transition enabled:hover:bg-hazard/[0.1] disabled:opacity-40"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-hazard/15 text-[14px] text-hazard">!</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-black text-cream">압박</span>
                    <span className="block text-[10px] text-cream/35">심박 ↑ · 신뢰 ↓ · 1턴</span>
                  </span>
                  <span className="shrink-0 text-[10px] text-cream/25">{(state.asked[worksheet.id] ?? []).includes('press') ? '완료' : '질문'}</span>
                </button>
                <button
                  type="button"
                  disabled={!canAsk(state, data, worksheet.id, 'empathy')}
                  onClick={() => doAsk('empathy')}
                  className="flex items-center gap-3 rounded-xl border border-mint/25 bg-mint/[0.05] px-3 py-3 text-left transition enabled:hover:bg-mint/[0.1] disabled:opacity-40"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-mint/15 text-[14px] text-mint">♡</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-black text-cream">회유</span>
                    <span className="block text-[10px] text-cream/35">신뢰 ↑ · 잠긴 주제 해금 · 1턴</span>
                  </span>
                  <span className="shrink-0 text-[10px] text-cream/25">{(state.asked[worksheet.id] ?? []).includes('empathy') ? '완료' : '질문'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSheetMode('evidence')}
                  disabled={!probeReady}
                  className="flex items-center gap-3 rounded-xl border border-ice/25 bg-ice/[0.05] px-3 py-3 text-left transition enabled:hover:bg-ice/[0.1] disabled:opacity-40"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ice/15 text-[14px] text-ice">🗂</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-black text-cream">증거 제시</span>
                    <span className="block text-[10px] text-cream/35">이 주제의 진술에 증거를 붙여 반응 확인 · 1턴</span>
                  </span>
                  <span className="shrink-0 text-[10px] text-cream/25">1턴</span>
                </button>
              </div>
            ) : (
              <div className="mt-3">
                <p className="mb-2 text-[10.5px] text-cream/40">어떤 증거를 보여줄까요? 맞는 증거라면 파형이 크게 튑니다. 간파는 되지 않습니다.</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {data.evidence.map((evidence) => (
                    <button
                      key={evidence.id}
                      type="button"
                      onClick={() => doProbe(evidence.id)}
                      className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-left transition hover:border-ice/40 hover:bg-ice/[0.06]"
                    >
                      <span className="text-[13px]">{evidence.icon}</span>
                      <span className="mt-1 block text-[10.5px] font-bold text-cream/80">{evidence.name}</span>
                      <span className="mt-0.5 block text-[9px] leading-snug text-cream/35">{evidence.desc}</span>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setSheetMode('style')} className="btn-ghost mt-2 w-full py-2 text-[11px]">
                  ← 질문 방식으로
                </button>
              </div>
            )}
          </>
        )}
      </Sheet>

      {/* 추궁 확인 */}
      <Sheet open={confirmCatch} onClose={() => setConfirmCatch(false)} title="모순 추궁">
        {selectedClaim && selectedEvidence && (
          <>
            <div className="rounded-xl border border-white/[0.08] bg-black/25 p-3">
              <p className="mono text-[8.5px] text-cream/30">제시 진술</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-cream/75">“{findClaim(data, selectedClaim)?.text}”</p>
              <p className="mono mt-2.5 text-[8.5px] text-cream/30">제시 증거</p>
              <p className="mt-1 text-[11.5px] font-bold text-cream/75">
                {data.evidence.find((item) => item.id === selectedEvidence)?.icon}{' '}
                {data.evidence.find((item) => item.id === selectedEvidence)?.name}
              </p>
            </div>
            <p className="mt-2 text-[10.5px] text-cream/35">맞으면 간파 · 남은 턴 {left} → {left - 1}. 틀리면 턴 2 소모, 신뢰 -5.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={doCatch} className="btn-primary flex-1 py-2.5 text-[12px]">추궁한다</button>
              <button type="button" onClick={() => setConfirmCatch(false)} className="btn-ghost px-4 py-2.5 text-[12px]">취소</button>
            </div>
          </>
        )}
      </Sheet>

      {/* 최종 지목 확인 */}
      <Sheet open={confirmAccuse !== null} onClose={() => setConfirmAccuse(null)} title="최종 지목">
        {confirmAccuse && (
          <>
            <p className="text-[12px] leading-relaxed text-cream/60">
              <span className="font-black text-cream">{data.accusations.find((item) => item.id === confirmAccuse)?.label}</span>
              을(를) 지목합니다. 지목은 되돌릴 수 없습니다.
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={doAccuse} className="btn-primary flex-1 py-2.5 text-[12px]">판정 받기</button>
              <button type="button" onClick={() => setConfirmAccuse(null)} className="btn-ghost px-4 py-2.5 text-[12px]">취소</button>
            </div>
          </>
        )}
      </Sheet>

      <div className="mt-3 sm:hidden">
        <AdSlot />
      </div>

      <p className="mt-4 text-center text-[9px] text-cream/20">
        {lies.length}개의 거짓 진술 · {SITE_URL.replace('https://', '')} · 이 게임은 픽션입니다
      </p>
    </div>
  )
}
