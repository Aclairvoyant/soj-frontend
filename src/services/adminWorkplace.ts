import { OpenAPI } from '../../generated/core/OpenAPI'
import { request } from '../../generated/core/request'

type Reply<T> = { code?: number, data?: T, message?: string }
export function payload<T>(reply: Reply<T>): T {
  if (reply.code !== 200 || reply.data == null) throw new Error(reply.message || '接口未返回数据')
  return reply.data
}
type Action = { moduleCode: string; actionCode: string; actionName: string; description?: string }
export async function writeAction(method: 'POST'|'PUT'|'DELETE', id?: number|string, body?: Action) {
  return payload(await request<Reply<boolean | string | number>>(OpenAPI, {
    method, url: id == null ? '/api/permission/action' : '/api/permission/action/{id}',
    path: {id}, body, mediaType: body ? 'application/json' : undefined,
  }))
}
export type RatingRow = { userId: string, userName: string, points: number, change: number, position: number }
export function fetchRatingPage(period: string, keyword: string, page: number, size: number) {
  return request<Reply<{ records: RatingRow[], total: number }>>(OpenAPI, {
    method: 'GET', url: '/api/rating/leaderboard/page', query: {period,keyword,page,size},
  }).then(payload)
}
