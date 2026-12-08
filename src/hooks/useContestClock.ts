import { ref, onMounted, onUnmounted, type Ref } from 'vue'
import type { ContestVO } from '../../generated'

export function useContestClock(contest: Ref<ContestVO | undefined>, onBoundary?: () => Promise<unknown>) {
  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    timer = setInterval(() => {
      now.value = Date.now()
      const c = contest.value
      if (!c?.startTime || !c.endTime) return
      const status = now.value < new Date(c.startTime).getTime() ? 0 : now.value < new Date(c.endTime).getTime() ? 1 : 2
      if (c.status !== status) {
        c.status = status
        void onBoundary?.()
      }
    }, 1000)
  })
  onUnmounted(() => clearInterval(timer))
  return now
}
