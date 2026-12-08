import type {
  CaseData,
  Claim,
  GameResult,
  GameState,
  Grade,
  LogEntry,
  Mood,
  Style,
  Tell,
  Topic,
} from './types'

export const BPM_MIN = 52
export const BPM_MAX = 172
export const BPM_PULL = 0.18
export const TRUST_MIN = 0
export const TRUST_MAX = 100
export const CATCH_BPM = 30

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const TELL_LABEL: Record<Tell, string> = {
  pupil: '동공 흔들림',
  voice: '말끝 떨림',
  sweat: '땀 분비',
  breath: '호흡 불규칙',
  hand: '손 떨림',
  none: '안정',
}

export const TELL_ICON: Record<Tell, string> = {
  pupil: '◉',
  voice: '〰',
  sweat: '💧',
  breath: '≋',
  hand: '✋',
  none: '—',
}

export function allLies(data: CaseData): Claim[] {
  return data.claims.filter((claim) => claim.lie)
}

export function findClaim(data: CaseData, claimId: string): Claim | undefined {
  return data.claims.find((claim) => claim.id === claimId)
}

export function questionCount(state: GameState): number {
  return Object.values(state.asked).reduce((sum, list) => sum + list.length, 0)
}

export function turnsLeft(state: GameState, data: CaseData): number {
  return Math.max(0, data.turnLimit - state.turn)
}

export function detectionRate(state: GameState, data: CaseData): number {
  const lies = allLies(data)
  if (lies.length === 0) return 0
  const caught = lies.filter((lie) => state.caughtIds.includes(lie.id)).length
  return Math.round((caught / lies.length) * 100)
}

export function topicOpen(state: GameState, _data: CaseData, topic: Topic): boolean {
  if (topic.requiresTrust === undefined) return true
  return state.trust >= topic.requiresTrust || state.unlocked.includes(topic.id)
}

export function canAsk(
  state: GameState,
  data: CaseData,
  topicId: string,
  style: Style,
): boolean {
  if (state.phase !== 'playing') return false
  if (turnsLeft(state, data) <= 0) return false
  const topic = data.topics.find((item) => item.id === topicId)
  if (!topic) return false
  if (!topicOpen(state, data, topic)) return false
  return !(state.asked[topicId] ?? []).includes(style)
}

export function canCatch(
  state: GameState,
  data: CaseData,
  claimId: string,
  evidenceId: string,
): boolean {
  if (state.phase !== 'playing') return false
  if (turnsLeft(state, data) <= 0) return false
  if (!state.claimIds.includes(claimId)) return false
  if (state.caughtIds.includes(claimId)) return false
  if (!data.evidence.some((evidence) => evidence.id === evidenceId)) return false
  return !state.tried.includes(`${claimId}|${evidenceId}`)
}

export function latestClaimForTopic(state: GameState, data: CaseData, topicId: string): Claim | undefined {
  const ids = state.claimIds.filter((id) => findClaim(data, id)?.topicId === topicId)
  const id = ids[ids.length - 1]
  return id ? findClaim(data, id) : undefined
}

export function canProbe(
  state: GameState,
  data: CaseData,
  topicId: string,
  evidenceId: string,
): boolean {
  if (state.phase !== 'playing') return false
  if (turnsLeft(state, data) <= 0) return false
  const claim = latestClaimForTopic(state, data, topicId)
  if (!claim) return false
  if (!data.evidence.some((evidence) => evidence.id === evidenceId)) return false
  return !state.tried.includes(`${claim.id}|${evidenceId}`)
}

let logSeed = 1
const nextLogId = () => logSeed++

function pushLog(state: GameState, entry: Omit<LogEntry, 'id'>): GameState {
  const log = [...state.log, { ...entry, id: nextLogId() }]
  return { ...state, log: log.slice(-90) }
}

function moodFor(bpm: number, data: CaseData, caught: number): Mood {
  const delta = bpm - data.bpmStart
  if (caught >= data.requiredCatches) return 'breaking'
  if (delta >= 26) return 'rattled'
  if (delta >= 9) return 'guarded'
  return 'calm'
}

/** BPM은 기준선으로 매턴 18% 복귀한 뒤 변화량이 더해진다. */
export function stepBpm(current: number, base: number, delta: number): number {
  return Math.round(clamp(base + (current - base) * (1 - BPM_PULL) + delta, BPM_MIN, BPM_MAX))
}

/** 답변 하나가 만드는 6샘플 파형. 거짓 답변은 지연된 2차 피크가 생긴다. */
export function makeWave(prev: number, next: number, isLie: boolean, variance = 2): number[] {
  const diff = next - prev
  const out: number[] = []
  for (let i = 0; i < 6; i += 1) {
    let value = prev + diff * Math.min(1, (i + 1) / 2)
    if (isLie && (i === 3 || i === 4)) value += 7
    value += ((i * 37) % 5) - 2 * variance * 0.4
    out.push(Math.round(clamp(value, BPM_MIN, BPM_MAX)))
  }
  return out
}

export function createGame(data: CaseData): GameState {
  let state: GameState = {
    caseId: data.id,
    turn: 0,
    trust: data.trustStart,
    bpm: data.bpmStart,
    peakBpm: data.bpmStart,
    agitation: 6,
    mood: 'calm',
    asked: {},
    unlocked: [],
    claimIds: [],
    caughtIds: [],
    catches: [],
    tried: [],
    wrongEvidenceIds: [],
    mistakes: 0,
    log: [],
    bpmTrace: [data.bpmStart, data.bpmStart - 2, data.bpmStart + 1],
    phase: 'playing',
  }
  state = pushLog(state, { kind: 'system', text: `${data.place} · ${data.clock}` })
  state = pushLog(state, { kind: 'meta', text: data.rule })
  return pushLog(state, {
    kind: 'answer',
    speaker: data.suspect.name,
    text: data.suspect.line,
  })
}

function applyReply(
  state: GameState,
  data: CaseData,
  reply: ReplyLike,
  claim: Claim | undefined,
  options: { trustPenalty?: number } = {},
): GameState {
  const bpm = stepBpm(state.bpm, data.bpmStart, reply.bpm)
  const trust = clamp(state.trust + reply.trust - (options.trustPenalty ?? 0), TRUST_MIN, TRUST_MAX)
  const claimAdded = claim !== undefined && !state.claimIds.includes(claim.id)
  const claimIds = claimAdded ? [...state.claimIds, claim.id] : state.claimIds
  const agitation = clamp(
    state.agitation + Math.max(0, bpm - 100) * 0.6 + (claim?.lie ? 5 : 0) - (reply.trust > 0 ? 6 : 0),
    0,
    100,
  )
  const unlocked = reply.unlock && !state.unlocked.includes(reply.unlock)
    ? [...state.unlocked, reply.unlock]
    : state.unlocked

  return {
    ...state,
    bpm,
    peakBpm: Math.max(state.peakBpm, bpm),
    trust,
    agitation,
    mood: reply.mood ?? moodFor(bpm, data, state.caughtIds.length),
    claimIds,
    unlocked,
    bpmTrace: [...state.bpmTrace, ...makeWave(state.bpm, bpm, claim?.lie ?? false)].slice(-48),
    lastClaimId: reply.claimId || state.lastClaimId,
    lastTell: reply.tell,
  }
}

type ReplyLike = { lines: string[]; bpm: number; trust: number; claimId: string; tell: Tell; mood?: Mood; unlock?: string }

export function ask(
  state: GameState,
  data: CaseData,
  topicId: string,
  style: Style,
): GameState {
  if (!canAsk(state, data, topicId, style)) return state
  const topic = data.topics.find((item) => item.id === topicId)!
  const reply = style === 'press' ? topic.press : topic.empathy
  const claim = findClaim(data, reply.claimId)

  let next: GameState = {
    ...state,
    turn: state.turn + 1,
    asked: { ...state.asked, [topicId]: [...(state.asked[topicId] ?? []), style] },
  }
  next = applyReply(next, data, reply, claim)
  next = pushLog(next, {
    kind: 'question',
    speaker: '나',
    text: style === 'press' ? `압박 — ${topic.label}` : `회유 — ${topic.label}`,
  })
  reply.lines.forEach((line) => {
    next = pushLog(next, { kind: 'answer', speaker: data.suspect.name, text: line })
  })
  next = pushLog(next, {
    kind: 'analysis',
    text: `BPM ${next.bpm} ${reply.bpm >= 12 ? '▲' : reply.bpm <= 0 ? '▼' : '·'} ${TELL_LABEL[reply.tell]}`,
    bpm: next.bpm,
    tell: reply.tell,
  })
  if (claim) {
    next = pushLog(next, { kind: 'hint', text: `진술 확보 — "${claim.chip}"` })
  }
  if (next.unlocked.length > state.unlocked.length) {
    const opened = data.topics.find((item) => item.id === reply.unlock)
    if (opened) next = pushLog(next, { kind: 'system', text: `새 질문 해금 — ${opened.icon} ${opened.label}` })
  }
  return afterTurn(next, data)
}

export function catchContradiction(
  state: GameState,
  data: CaseData,
  claimId: string,
  evidenceId: string,
): GameState {
  if (!canCatch(state, data, claimId, evidenceId)) return state
  const claim = findClaim(data, claimId)!
  const evidence = data.evidence.find((item) => item.id === evidenceId)!
  const correct = claim.lie && (claim.evidenceIds ?? []).includes(evidenceId)
  const combo = `${claimId}|${evidenceId}`

  let next: GameState = { ...state, tried: [...state.tried, combo] }
  next = pushLog(next, {
    kind: 'question',
    speaker: '나',
    text: `증거 제시 — ${evidence.name} ↔ "${claim.chip}"`,
  })

  if (correct) {
    const caughtIds = [...state.caughtIds, claimId]
    const unlockClaim = claim.unlockClaim && !state.claimIds.includes(claim.unlockClaim)
      ? claim.unlockClaim
      : undefined
    const bpm = stepBpm(state.bpm, data.bpmStart, CATCH_BPM)
    next = {
      ...next,
      turn: state.turn + 1,
      caughtIds,
      catches: [...state.catches, { claimId, evidenceId }],
      claimIds: unlockClaim ? [...state.claimIds, unlockClaim] : state.claimIds,
      bpm,
      peakBpm: Math.max(state.peakBpm, bpm),
      agitation: clamp(state.agitation + 25, 0, 100),
      trust: clamp(state.trust - 4, TRUST_MIN, TRUST_MAX),
      mood: 'breaking',
      bpmTrace: [...state.bpmTrace, ...makeWave(state.bpm, bpm, false)].slice(-48),
      lastClaimId: unlockClaim ?? claimId,
      lastTell: 'sweat',
    }
    claim.breakLines.forEach((line) => {
      next = pushLog(next, { kind: 'break', speaker: data.suspect.name, text: line })
    })
    next = pushLog(next, {
      kind: 'analysis',
      text: `모순 간파 ${next.caughtIds.length}/${data.requiredCatches} · BPM ${bpm}`,
      bpm,
      tell: 'sweat',
      claimId,
    })
    if (unlockClaim) {
      const opened = findClaim(data, unlockClaim)
      if (opened) next = pushLog(next, { kind: 'hint', text: `새 진술 확보 — "${opened.chip}"` })
    }
  } else {
    const mistakes = state.mistakes + 1
    const bpm = stepBpm(state.bpm, data.bpmStart, -10)
    next = {
      ...next,
      turn: state.turn + 2,
      mistakes,
      wrongEvidenceIds: [...state.wrongEvidenceIds, evidenceId],
      trust: clamp(state.trust - 5, TRUST_MIN, TRUST_MAX),
      bpm,
      bpmTrace: [...state.bpmTrace, ...makeWave(state.bpm, bpm, false)].slice(-48),
      lastTell: 'none',
    }
    next = pushLog(next, {
      kind: 'analysis',
      text: `오판 — 근거 불일치. 턴 2 소모, 신뢰도 -5`,
      bpm,
      tell: 'none',
    })
  }
  return afterTurn(next, data)
}

/** 증거 제시 질문: 진술을 깨지는 않지만 반응으로 힌트를 준다(1턴). */
export function probeWithEvidence(
  state: GameState,
  data: CaseData,
  topicId: string,
  evidenceId: string,
): GameState {
  if (!canProbe(state, data, topicId, evidenceId)) return state
  const claim = latestClaimForTopic(state, data, topicId)!
  const evidence = data.evidence.find((item) => item.id === evidenceId)!
  const hit = claim.lie && (claim.evidenceIds ?? []).includes(evidenceId)
  const combo = `${claim.id}|${evidenceId}`
  const bpm = stepBpm(state.bpm, data.bpmStart, hit ? 24 : 1)
  const line = hit
    ? '…그게 왜 지금 나오죠? 그건 제가 말한 것과 별개잖아요.'
    : '그거랑 이게 무슨 상관인데요. 제 말은 그게 아닙니다.'

  let next: GameState = {
    ...state,
    turn: state.turn + 1,
    tried: [...state.tried, combo],
    bpm,
    peakBpm: Math.max(state.peakBpm, bpm),
    agitation: clamp(state.agitation + (hit ? 14 : 1), 0, 100),
    trust: clamp(state.trust - 3, TRUST_MIN, TRUST_MAX),
    bpmTrace: [...state.bpmTrace, ...makeWave(state.bpm, bpm, hit)].slice(-48),
    mood: moodFor(bpm, data, state.caughtIds.length),
    lastClaimId: claim.id,
    lastTell: hit ? 'pupil' : 'none',
    hintClaimId: hit ? claim.id : state.hintClaimId,
  }
  next = pushLog(next, {
    kind: 'question',
    speaker: '나',
    text: `증거 제시 질문 — ${evidence.name} ↔ ${claim.tag}`,
  })
  next = pushLog(next, { kind: 'answer', speaker: data.suspect.name, text: line })
  next = pushLog(next, {
    kind: 'analysis',
    text: hit ? `유의미한 반응 · BPM ${bpm} ▲ — 이 진술을 파고들어라` : `관련성 낮음 · BPM ${bpm}`,
    bpm,
    tell: hit ? 'pupil' : 'none',
  })
  return afterTurn(next, data)
}

function afterTurn(state: GameState, data: CaseData): GameState {
  let next = state
  if (next.agitation >= 100) {
    next = {
      ...next,
      agitation: 62,
      bpm: stepBpm(next.bpm, data.bpmStart, -12),
    }
    next = pushLog(next, { kind: 'system', text: '노아 — 대상자 통제력 저하. 지금이 기회입니다.' })
  }
  if (next.trust <= TRUST_MIN) return finish(next, data, 'failTrust')
  if (next.turn >= data.turnLimit) {
    if (next.caughtIds.length >= data.requiredCatches) {
      next = { ...next, phase: 'accuse' }
      return pushLog(next, { kind: 'system', text: '심문 시간 종료. 확보한 모순으로 최종 지목을 진행하세요.' })
    }
    return finish(next, data, 'failTurns')
  }
  return next
}

export function accusationsOpen(state: GameState, data: CaseData): boolean {
  return state.phase !== 'done' && state.caughtIds.length >= data.requiredCatches
}

export function openAccusation(state: GameState, data: CaseData): GameState {
  if (!accusationsOpen(state, data)) return state
  if (state.phase === 'accuse') return state
  const next: GameState = { ...state, phase: 'accuse' }
  return pushLog(next, { kind: 'system', text: '최종 지목 단계. 지금까지의 모순을 근거로 진범을 지정하세요.' })
}

export function gradeFor(
  caught: number,
  totalLies: number,
  mistakes: number,
  left: number,
  required: number,
): Grade {
  if (caught >= totalLies && mistakes === 0 && left >= 3) return 'S'
  if (caught >= required && mistakes <= 1 && left >= 2) return 'A'
  if (caught >= required && mistakes <= 2) return 'B'
  if (caught >= required) return 'C'
  return 'D'
}

function finish(state: GameState, data: CaseData, kind: 'failTurns' | 'failTrust'): GameState {
  const ending = kind === 'failTurns' ? data.endings.failTurns : data.endings.failTrust
  const result: GameResult = {
    kind,
    title: ending.title,
    kicker: ending.kicker,
    lines: ending.lines,
    caughtClaimIds: [...state.caughtIds],
    mistakes: state.mistakes,
    turnsUsed: state.turn,
    turnsLeft: turnsLeft(state, data),
    detectionRate: detectionRate(state, data),
    peakBpm: state.peakBpm,
  }
  const next: GameState = { ...state, phase: 'done', result }
  return pushLog(next, { kind: 'meta', text: `${ending.title} — ${ending.kicker}` })
}

export function hiddenOpen(state: GameState, data: CaseData, optionId: string): boolean {
  const rule = data.hidden
  const lies = allLies(data)
  const caught = lies.filter((lie) => state.caughtIds.includes(lie.id)).length
  return (
    rule.optionId === optionId &&
    caught >= lies.length &&
    (!rule.requireNoMistake || state.mistakes === 0) &&
    turnsLeft(state, data) >= rule.minTurnsLeft &&
    (!rule.extraCatch || state.caughtIds.includes(rule.extraCatch)) &&
    (!rule.probeClaimId ||
      !rule.probeEvidenceId ||
      state.tried.includes(`${rule.probeClaimId}|${rule.probeEvidenceId}`)) &&
    (rule.minTrust === undefined || state.trust >= rule.minTrust)
  )
}

export function accuse(state: GameState, data: CaseData, accusationId: string): GameState {
  if (state.phase !== 'accuse') return state
  const accusation = data.accusations.find((item) => item.id === accusationId)
  if (!accusation) return state

  const lies = allLies(data)
  const caught = lies.filter((lie) => state.caughtIds.includes(lie.id)).length
  const left = turnsLeft(state, data)
  const isHidden = hiddenOpen(state, data, accusation.id)

  let kind: GameResult['kind']
  let ending
  if (isHidden) {
    kind = 'hidden'
    ending = data.endings.hidden
  } else if (accusation.correct) {
    kind = 'success'
    ending = data.endings.success
  } else {
    kind = 'wrong'
    ending = data.endings.wrong
  }

  const grade = kind === 'wrong'
    ? undefined
    : kind === 'hidden'
      ? 'S'
      : gradeFor(caught, lies.length, state.mistakes, left, data.requiredCatches)

  const result: GameResult = {
    kind,
    grade,
    title: ending.title,
    kicker: ending.kicker,
    lines: ending.lines,
    caughtClaimIds: [...state.caughtIds],
    mistakes: state.mistakes,
    turnsUsed: state.turn,
    turnsLeft: left,
    detectionRate: detectionRate(state, data),
    peakBpm: state.peakBpm,
    accusationId,
  }

  let next: GameState = { ...state, phase: 'done', result }
  next = pushLog(next, { kind: 'question', speaker: '나', text: `최종 지목 — ${accusation.label}` })
  accusation.response.forEach((line) => {
    next = pushLog(next, {
      kind: kind === 'wrong' ? 'analysis' : 'break',
      speaker: kind === 'wrong' ? undefined : data.suspect.name,
      text: line,
    })
  })
  return pushLog(next, { kind: 'meta', text: `${ending.title} — ${ending.kicker}` })
}
