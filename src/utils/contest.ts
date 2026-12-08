import type { ContestSubmission, ContestQuestionVO } from '../../generated'

export function parseContestJson<T>(value: unknown, fallback: T): T {
  if (typeof value === 'string') {
    try { return JSON.parse(value) as T } catch { return fallback }
  }
  return (value ?? fallback) as T
}
export function normalizeContestQuestion(question: ContestQuestionVO) {
  const config = parseContestJson<{ timeLimit?: number; memoryLimit?: number }>(question.judgeConfig, {})
  return { ...question, timeLimit: config.timeLimit, memoryLimit: config.memoryLimit,
    judgeCase: parseContestJson<Array<{ input: string; output: string }>>(question.judgeCase, []) }
}
export function submissionVerdict(status?: number, judgeInfo?: string) {
  if (status === 0) return 'Pending'
  if (status === 1) return 'Judging'
  const message = parseContestJson<{ message?: string }>(judgeInfo, {}).message
  const names: Record<string, string> = {
    Accepted: 'AC', 'Wrong Answer': 'WA', 'Time Limit Exceeded': 'TLE', 'Memory Limit Exceeded': 'MLE',
    'Runtime Error': 'RE', 'Compile Error': 'CE', 'System Error': 'SE', 'Presentation Error': 'PE',
    'Dangerous Operation': '禁止操作'
  }
  return (message && (names[message] || message)) || (status === 2 ? 'AC' : '失败')
}
export function bestContestScore(submissions: ContestSubmission[]) {
  return Math.max(0, ...submissions.filter(s => (s.status ?? 0) >= 2).map(s => s.score || 0))
}
