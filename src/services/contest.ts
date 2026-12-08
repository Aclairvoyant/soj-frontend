import { OpenAPI } from '../../generated/core/OpenAPI'
import { request } from '../../generated/core/request'
import type { ContestRankingVO } from '../../generated'

export type RevealState = { status: number; isFrozen: boolean; revealedUserIds: string[]; freezeTime: string }
export const getRevealState = (contestId: string) => request<{code:number;message?:string;data?:RevealState}>(OpenAPI, {
  method: 'GET', url: '/api/contest/ranking/reveal/{contestId}', path: { contestId }
})
export const advanceReveal = (contestId: string, action: 'start'|'next'|'finish') => request<{code:number;message?:string;data?:RevealState}>(OpenAPI, {
  method: 'POST', url: '/api/contest/ranking/reveal/{contestId}/{action}', path: { contestId, action }
})
export const getContestManagementStats = () => request<{code:number;data?:{totalContests:number;runningContests:number;upcomingContests:number;totalParticipants:number}}>(OpenAPI, {
  method: 'GET', url: '/api/contest/stats/all'
})
export const getMyContestRanking = (contestId: string, participationType?:number) => request<{code:number;data?:ContestRankingVO}>(OpenAPI, {
  method: 'GET', url: '/api/contest/ranking/{contestId}/my',path:{contestId},query:{participationType}
})
