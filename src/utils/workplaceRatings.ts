import dayjs from 'dayjs'
import type { UserRatingHistoryVO } from '../../generated'

export function historyRows(history: UserRatingHistoryVO[]) {
  return history.map(item => ({
    id: item.id, createTime: item.createTime, type: item.changeType || '积分变动',
    changePoints: Number(item.ratingChange ?? 0), reason: item.reason || item.contestTitle || '',
    totalPoints: Number(item.newRating ?? 0),
  }))
}
type Row = ReturnType<typeof historyRows>[number]
export function filterHistory(rows: Row[], type: string, range?: string[]) {
  return rows.filter(row => {
    const date = row.createTime ? dayjs(row.createTime).format('YYYY-MM-DD') : ''
    return (!type || type === row.type) && (!range?.[0] || date >= range[0]) && (!range?.[1] || date <= range[1])
  })
}
export function monthlyChange(history: UserRatingHistoryVO[], now = dayjs()) {
  return history.reduce((total, item) => total + (item.createTime && dayjs(item.createTime).isSame(now, 'month') ? Number(item.ratingChange || 0) : 0), 0)
}
export function historyCsv(rows: Row[]) {
  const quote = (v: string | number | undefined) => {
    let s = String(v ?? '')
    if (typeof v === 'string' && /^[\s]*[=+@-]/.test(s)) s = "'" + s
    return '"' + s.replace(/"/g,'""') + '"'
  }
  return '\uFEFF' + [['时间','类型','积分变化','原因','当时积分'], ...rows.map(row => [row.createTime,row.type,row.changePoints,row.reason,row.totalPoints])].map(row => row.map(quote).join(',')).join('\r\n')
}
