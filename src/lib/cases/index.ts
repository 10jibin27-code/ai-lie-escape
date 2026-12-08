import type { CaseData } from '../types'
import { case1 } from './case1'
import { case2 } from './case2'
import { case3 } from './case3'

export const CASES: CaseData[] = [case1, case2, case3]

export function getCase(id: string): CaseData | undefined {
  return CASES.find((item) => item.id === id || String(item.no) === id)
}

export { case1, case2, case3 }
