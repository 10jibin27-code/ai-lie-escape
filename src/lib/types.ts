export type Style = 'press' | 'empathy'
export type Tell = 'pupil' | 'voice' | 'sweat' | 'breath' | 'hand' | 'none'
export type Mood = 'calm' | 'guarded' | 'rattled' | 'breaking'
export type Grade = 'S' | 'A' | 'B' | 'C' | 'D'

export interface Reply {
  /** NPC가 실제로 하는 말 (1~3문장) */
  lines: string[]
  /** 이 답변 직후의 심박 변화량. 거짓과 맞닿은 질문은 크게 튄다. */
  bpm: number
  /** 신뢰도 변화량 */
  trust: number
  /** 이 답변에서 새로 드러나는 진술 id */
  claimId: string
  /** 관찰되는 비언어 신호 */
  tell: Tell
  mood?: Mood
  /** 이 답변으로 열리는 질문 주제 id */
  unlock?: string
}

export interface Topic {
  id: string
  label: string
  icon: string
  desc: string
  /** 이 신뢰도 이상이어야 답한다 */
  requiresTrust?: number
  press: Reply
  empathy: Reply
}

export interface Claim {
  id: string
  topicId: string
  /** 화면에 쌓이는 짧은 진술 칩 */
  chip: string
  /** 전문 인용 */
  text: string
  lie: boolean
  /** 거짓일 때, 이 증거 중 하나와 조합하면 간파된다 */
  evidenceIds?: string[]
  /** 간파 당했을 때 NPC의 반응 */
  breakLines: string[]
  /** 간파 후 새로 열리는 진술 */
  unlockClaim?: string
  tag: string
}

export interface Evidence {
  id: string
  name: string
  icon: string
  desc: string
  detail: string
  decisive: boolean
}

export interface Accusation {
  id: string
  label: string
  sub: string
  correct: boolean
  /** 지목 직후 NPC/노아의 반응 */
  response: string[]
}

export interface EndingText {
  title: string
  kicker: string
  lines: string[]
}

export interface HiddenRule {
  /** 이 선택지를 골랐을 때, 아래 조건을 모두 채우면 히든 엔딩 */
  optionId: string
  minTurnsLeft: number
  requireNoMistake: boolean
  /** 추가로 간파해야 하는 히든 진술 */
  extraCatch?: string
  /** 특정 진술에 특정 증거를 "증거 제시 질문"으로 보여줘야 열린다 */
  probeClaimId?: string
  probeEvidenceId?: string
  minTrust?: number
}

export interface CaseData {
  id: string
  no: number
  title: string
  logline: string
  hook: string
  place: string
  clock: string
  difficulty: 1 | 2 | 3
  difficultyLabel: string
  suspect: {
    name: string
    age: number
    job: string
    trait: string
    line: string
    look: 'a' | 'b' | 'c'
  }
  /** 플레이어가 이 사건에서 처한 위치 */
  role: string
  /** 노아가 알려주는 이 사건의 특수 규칙 */
  rule: string
  /** 역반응형(사건 3)은 압박에 차분해진다 */
  reaction: 'normal' | 'inverse'
  turnLimit: number
  requiredCatches: number
  bpmStart: number
  trustStart: number
  evidence: Evidence[]
  topics: Topic[]
  claims: Claim[]
  accusationPrompt: string
  accusations: Accusation[]
  hidden: HiddenRule
  endings: {
    success: EndingText
    failTurns: EndingText
    failTrust: EndingText
    wrong: EndingText
    hidden: EndingText
  }
  share: {
    hook: string
    hashtags: string[]
  }
}

export type LogKind = 'system' | 'question' | 'answer' | 'analysis' | 'break' | 'meta' | 'hint'

export interface LogEntry {
  id: number
  kind: LogKind
  speaker?: string
  text: string
  bpm?: number
  tell?: Tell
  /** 간파 기록이면 어떤 진술이었는지 */
  claimId?: string
}

export type Phase = 'playing' | 'accuse' | 'done'

export interface GameResult {
  kind: 'success' | 'hidden' | 'failTurns' | 'failTrust' | 'wrong'
  grade?: Grade
  title: string
  kicker: string
  lines: string[]
  caughtClaimIds: string[]
  mistakes: number
  turnsUsed: number
  turnsLeft: number
  detectionRate: number
  peakBpm: number
  accusationId?: string
}

export interface GameState {
  caseId: string
  turn: number
  trust: number
  bpm: number
  peakBpm: number
  agitation: number
  mood: Mood
  asked: Record<string, Style[]>
  unlocked: string[]
  claimIds: string[]
  caughtIds: string[]
  /** 결과 카드의 "결정적 모순" 기록 */
  catches: { claimId: string; evidenceId: string }[]
  tried: string[]
  wrongEvidenceIds: string[]
  mistakes: number
  log: LogEntry[]
  bpmTrace: number[]
  phase: Phase
  result?: GameResult
  lastClaimId?: string
  lastTell?: Tell
  hintClaimId?: string
}
