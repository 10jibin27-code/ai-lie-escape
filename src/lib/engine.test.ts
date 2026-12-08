import { describe, expect, it } from 'vitest'
import {
  accuse,
  allLies,
  ask,
  canAsk,
  canCatch,
  catchContradiction,
  createGame,
  detectionRate,
  gradeFor,
  hiddenOpen,
  openAccusation,
  probeWithEvidence,
  stepBpm,
  turnsLeft,
} from './engine'
import { CASES, case1, case2, case3 } from './cases'
import { CASE_COPY, HERO } from './constants'

const findReplyClaim = (data: typeof case1, topicId: string, style: 'press' | 'empathy') => {
  const topic = data.topics.find((item) => item.id === topicId)!
  return style === 'press' ? topic.press.claimId : topic.empathy.claimId
}

describe('사건 데이터 무결성', () => {
  it.each(CASES)('$title — 참조·해금·증거가 모두 유효하다', (data) => {
    const claimIds = new Set(data.claims.map((claim) => claim.id))
    const topicIds = new Set(data.topics.map((topic) => topic.id))
    const evidenceIds = new Set(data.evidence.map((evidence) => evidence.id))
    const accusationIds = new Set(data.accusations.map((item) => item.id))

    expect(topicIds.size).toBe(data.topics.length)
    expect(claimIds.size).toBe(data.claims.length)
    expect(evidenceIds.size).toBe(data.evidence.length)

    data.topics.forEach((topic) => {
      ;(['press', 'empathy'] as const).forEach((style) => {
        const reply = topic[style]
        expect(claimIds.has(reply.claimId)).toBe(true)
        expect(reply.lines.length).toBeGreaterThanOrEqual(2)
        expect(Number.isInteger(reply.bpm)).toBe(true)
        if (reply.unlock) expect(topicIds.has(reply.unlock)).toBe(true)
      })
      if (topic.requiresTrust !== undefined) {
        expect(topic.requiresTrust).toBeGreaterThanOrEqual(0)
        expect(topic.requiresTrust).toBeLessThanOrEqual(100)
      }
    })

    data.claims.forEach((claim) => {
      expect(topicIds.has(claim.topicId)).toBe(true)
      expect(claim.chip.length).toBeGreaterThan(4)
      if (claim.lie) {
        expect(claim.evidenceIds?.length).toBeGreaterThan(0)
        claim.evidenceIds?.forEach((id) => expect(evidenceIds.has(id)).toBe(true))
        expect(claim.breakLines.length).toBeGreaterThanOrEqual(2)
      }
      if (claim.unlockClaim) expect(claimIds.has(claim.unlockClaim)).toBe(true)
    })

    const lies = allLies(data)
    expect(lies.length).toBeGreaterThanOrEqual(3)
    expect(data.requiredCatches).toBeGreaterThanOrEqual(2)
    expect(data.requiredCatches).toBeLessThanOrEqual(lies.length)

    expect(data.turnLimit).toBeGreaterThanOrEqual(data.requiredCatches + 2)
    expect(data.bpmStart).toBeGreaterThan(55)
    expect(data.trustStart).toBeGreaterThan(10)

    expect(accusationIds.has(data.hidden.optionId)).toBe(true)
    if (data.hidden.extraCatch) expect(claimIds.has(data.hidden.extraCatch)).toBe(true)
    if (data.hidden.probeClaimId) expect(claimIds.has(data.hidden.probeClaimId)).toBe(true)
    if (data.hidden.probeEvidenceId) expect(evidenceIds.has(data.hidden.probeEvidenceId)).toBe(true)
    expect(data.endings.hidden.title.length).toBeGreaterThan(0)
  })

  it('모든 사건의 최소 클리어 경로가 턴 제한 안에 들어온다', () => {
    CASES.forEach((data) => {
      const claims = data.claims.filter((claim) => claim.lie).slice(0, data.requiredCatches)
      const topics = new Set(claims.map((claim) => claim.topicId))
      const minTurns = topics.size + data.requiredCatches
      expect(minTurns).toBeLessThanOrEqual(data.turnLimit)
    })
  })
})

describe('BPM 엔진', () => {
  it('기준선으로 되돌아가며 변화량을 반영한다', () => {
    expect(stepBpm(72, 72, 20)).toBe(92)
    expect(stepBpm(120, 72, 0)).toBe(111)
    expect(stepBpm(72, 72, -100)).toBe(52)
    expect(stepBpm(72, 72, 300)).toBeLessThanOrEqual(172)
  })

  it('사건 3은 압박형 거짓보다 회유형 거짓에서 더 크게 튄다 (역반응)', () => {
    const t1 = case3.topics.find((topic) => topic.id === 'T1')!
    expect(t1.empathy.bpm).toBeGreaterThan(t1.press.bpm + 8)
  })

  it('사건 1은 입문답게 압박에서 크게 반응한다', () => {
    const t1 = case1.topics.find((topic) => topic.id === 'T1')!
    expect(t1.press.bpm).toBeGreaterThan(t1.empathy.bpm)
  })
})

describe('심문 진행', () => {
  it('질문은 턴 1을 쓰고 진술을 얻는다', () => {
    const state = createGame(case1)
    const next = ask(state, case1, 'T1', 'press')
    expect(next.turn).toBe(1)
    expect(next.claimIds).toContain('S1')
    expect(next.bpm).toBeGreaterThan(case1.bpmStart)
    expect(next.trust).toBeLessThan(case1.trustStart)
    expect(next.log.some((entry) => entry.kind === 'answer')).toBe(true)
  })

  it('같은 주제·같은 스타일을 두 번 물을 수 없다', () => {
    const state = ask(createGame(case1), case1, 'T1', 'press')
    expect(canAsk(state, case1, 'T1', 'press')).toBe(false)
    expect(canAsk(state, case1, 'T1', 'empathy')).toBe(true)
    expect(ask(state, case1, 'T1', 'press')).toBe(state)
  })

  it('신뢰도가 낮으면 잠긴 주제는 물을 수 없다', () => {
    const state = { ...createGame(case2), trust: 10 }
    const topic = case2.topics.find((item) => item.id === 'T5')!
    expect(topic.requiresTrust).toBe(25)
    expect(canAsk(state, case2, 'T5', 'press')).toBe(false)
    const opened = { ...state, trust: 30 }
    expect(canAsk(opened, case2, 'T5', 'press')).toBe(true)
  })

  it('모순 간파는 턴 1, 간파 수, 새 진술을 만든다', () => {
    let state = createGame(case1)
    state = ask(state, case1, 'T2', 'press')
    const before = state.turn
    const next = catchContradiction(state, case1, 'S2', 'E3')
    expect(next.turn).toBe(before + 1)
    expect(next.caughtIds).toContain('S2')
    expect(next.claimIds).toContain('S2b')
    expect(next.mistakes).toBe(0)
    expect(detectionRate(next, case1)).toBeGreaterThan(0)
  })

  it('틀린 조합은 턴 2와 오판 1을 남기고 같은 조합은 다시 못 쓴다', () => {
    let state = ask(createGame(case1), case1, 'T1', 'press')
    const next = catchContradiction(state, case1, 'S1', 'E4')
    expect(next.turn).toBe(3)
    expect(next.mistakes).toBe(1)
    expect(next.trust).toBe(case1.trustStart - 10 - 5)
    expect(canCatch(next, case1, 'S1', 'E4')).toBe(false)
    expect(catchContradiction(next, case1, 'S1', 'E4')).toBe(next)
  })

  it('증거 제시 질문은 간파 없이 반응 힌트와 1턴을 쓴다', () => {
    let state = ask(createGame(case1), case1, 'T5', 'press')
    const next = probeWithEvidence(state, case1, 'T5', 'E4')
    expect(next.turn).toBe(2)
    expect(next.caughtIds).toHaveLength(0)
    expect(next.hintClaimId).toBe('S5')
    expect(next.tried).toContain('S5|E4')
  })

  it('턴이 끝났는데 필수 간파를 못 채우면 실패한다', () => {
    let state = { ...createGame(case1), turn: case1.turnLimit - 1 }
    state = ask(state, case1, 'T3', 'press')
    expect(state.phase).toBe('done')
    expect(state.result?.kind).toBe('failTurns')
  })

  it('턴이 끝났지만 필수 간파를 채웠으면 최종 지목으로 넘어간다', () => {
    let state = { ...createGame(case1), turn: case1.turnLimit - 1 }
    state = { ...state, caughtIds: ['S1', 'S2'] }
    state = ask(state, case1, 'T3', 'press')
    expect(state.phase).toBe('accuse')
  })

  it('신뢰도 0이면 심문이 중단된다', () => {
    let state = { ...createGame(case1), trust: 5 }
    state = ask(state, case1, 'T5', 'press')
    expect(state.phase).toBe('done')
    expect(state.result?.kind).toBe('failTrust')
  })
})

describe('등급과 엔딩', () => {
  it('등급 컷', () => {
    expect(gradeFor(3, 3, 0, 5, 2)).toBe('S')
    expect(gradeFor(2, 3, 0, 5, 2)).toBe('A')
    expect(gradeFor(2, 3, 2, 1, 2)).toBe('B')
    expect(gradeFor(2, 3, 4, 0, 2)).toBe('C')
    expect(gradeFor(1, 3, 0, 3, 2)).toBe('D')
  })

  it('정답 지목은 성공 엔딩', () => {
    let state: ReturnType<typeof createGame> = {
      ...createGame(case1),
      caughtIds: ['S1', 'S2'],
    }
    state = openAccusation(state, case1)
    const done = accuse(state, case1, 'park')
    expect(done.result?.kind).toBe('success')
    expect(done.result?.grade).toBeDefined()
  })

  it('오답 지목은 실패', () => {
    let state = { ...createGame(case1), caughtIds: ['S1', 'S2'] }
    state = openAccusation(state, case1)
    const done = accuse(state, case1, '1207')
    expect(done.result?.kind).toBe('wrong')
    expect(done.result?.grade).toBeUndefined()
  })

  it('히든 조건을 모두 채우면 히든 엔딩', () => {
    let state = {
      ...createGame(case3),
      caughtIds: ['S1', 'S2', 'S4'],
      claimIds: ['S1', 'S2', 'S4', 'S6'],
      tried: ['S6|E6'],
      mistakes: 0,
      turn: 4,
      trust: 40,
    }
    expect(hiddenOpen(state, case3, 'yoon')).toBe(true)
    state = openAccusation(state, case3)
    const done = accuse(state, case3, 'yoon')
    expect(done.result?.kind).toBe('hidden')
    expect(done.result?.grade).toBe('S')
  })

  it('히든 조건이 하나라도 빠지면 일반 성공', () => {
    let state = {
      ...createGame(case2),
      caughtIds: ['S1', 'S3', 'S5'],
      mistakes: 1,
      turn: 4,
      trust: 70,
    }
    expect(hiddenOpen(state, case2, 'manager')).toBe(false)
    state = openAccusation(state, case2)
    const done = accuse(state, case2, 'seoyun')
    expect(done.result?.kind).toBe('success')
  })

  it('사건 2의 히든은 점장을 지목해야 한다', () => {
    let state = {
      ...createGame(case2),
      caughtIds: ['S1', 'S3', 'S5'],
      mistakes: 0,
      turn: 5,
      trust: 70,
    }
    state = openAccusation(state, case2)
    const done = accuse(state, case2, 'manager')
    expect(done.result?.kind).toBe('hidden')
  })

  it('필수 간파 전에는 최종 지목이 열리지 않는다', () => {
    const state = { ...createGame(case1), caughtIds: ['S1'] }
    expect(openAccusation(state, case1)).toBe(state)
  })
})

describe('카피', () => {
  it('홈 훅과 사건 카피가 채워져 있다', () => {
    expect(HERO.title.length).toBeGreaterThan(5)
    CASES.forEach((data) => {
      expect(CASE_COPY[data.id]).toBeDefined()
      expect(data.share.hashtags.length).toBe(3)
      expect(data.accusations.length).toBe(3)
    })
  })

  it('간파율은 거짓 진술 대비 간파 수로 계산된다', () => {
    const state = { ...createGame(case1), caughtIds: ['S1', 'S2'] }
    expect(detectionRate(state, case1)).toBe(67)
    const all = { ...state, caughtIds: ['S1', 'S2', 'S5'] }
    expect(detectionRate(all, case1)).toBe(100)
  })

  it('남은 턴은 0 아래로 내려가지 않는다', () => {
    const state = { ...createGame(case1), turn: 99 }
    expect(turnsLeft(state, case1)).toBe(0)
  })
})

describe('카드용 기록', () => {
  it('간파 기록이 남아 결과 카드에 쓸 수 있다', () => {
    let state = createGame(case1)
    state = ask(state, case1, 'T1', 'press')
    state = catchContradiction(state, case1, 'S1', 'E1')
    const breakLog = state.log.find((entry) => entry.kind === 'break')
    expect(breakLog).toBeDefined()
    expect(state.log.some((entry) => entry.claimId === 'S1')).toBe(true)
    expect(findReplyClaim(case1, 'T1', 'press')).toBe('S1')
  })
})
