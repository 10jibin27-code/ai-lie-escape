import type { GameResult } from './types'

export interface CaseRecord {
  grade?: string
  hidden: boolean
  turns: number
  detectionRate: number
  peakBpm: number
  at: string
}

export interface Profile {
  best: Record<string, CaseRecord>
  plays: number
}

const EMPTY: Profile = { best: {}, plays: 0 }

const RANK: Record<string, number> = { S: 5, A: 4, B: 3, C: 2, D: 1 }

export function loadProfile(): Profile {
  if (typeof window === 'undefined') return { ...EMPTY, best: {} }
  try {
    const raw = window.localStorage.getItem('lie-escape.v1')
    if (!raw) return { ...EMPTY, best: {} }
    const parsed = JSON.parse(raw) as Profile
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY, best: {} }
    return { best: parsed.best ?? {}, plays: parsed.plays ?? 0 }
  } catch {
    return { ...EMPTY, best: {} }
  }
}

export function saveProfile(profile: Profile): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem('lie-escape.v1', JSON.stringify(profile))
  } catch {
    /* 저장 차단(시크릿 모드) 시 조용히 넘어간다 */
  }
}

export function recordResult(caseId: string, result: GameResult): Profile {
  const profile = loadProfile()
  const previous = profile.best[caseId]
  const candidate: CaseRecord = {
    grade: result.grade,
    hidden: result.kind === 'hidden',
    turns: result.turnsUsed,
    detectionRate: result.detectionRate,
    peakBpm: result.peakBpm,
    at: new Date().toISOString(),
  }

  const better =
    !previous ||
    (candidate.hidden && !previous.hidden) ||
    (candidate.hidden === previous.hidden &&
      (RANK[candidate.grade ?? ''] ?? 0) > (RANK[previous.grade ?? ''] ?? 0)) ||
    (candidate.hidden === previous.hidden &&
      candidate.grade === previous.grade &&
      candidate.turns < previous.turns)

  const next: Profile = {
    plays: profile.plays + 1,
    best: { ...profile.best, [caseId]: better ? candidate : previous },
  }
  saveProfile(next)
  return next
}

export function clearProfile(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem('lie-escape.v1')
  } catch {
    /* noop */
  }
}
