import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores'

/** Resolve a notification link independently of the current table page and filters. */
export function useSubmissionLink<T extends { id?: string | number; userId?: string | number }>(
  load: (id: string, owner: string) => Promise<T | undefined>,
  show: (row: T) => void,
  close: () => void,
) {
  const route = useRoute()
  const user = useUserStore()
  const error = ref('')
  watch(() => [route.query.submissionId, route.params.id, user.loginUser?.id] as const,
    async ([id, , owner], _, onCleanup) => {
      let current = true
      onCleanup(() => { current = false })
      close()
      error.value = ''
      if (id === undefined) return
      const unavailable = '这条提交不存在，或当前账号无权查看。'
      if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id) || !owner) {
        error.value = unavailable
        return
      }
      try {
        const row = await load(id, String(owner))
        if (!current) return
        if (row && String(row.id) === id && String(row.userId) === String(owner)) show(row)
        else error.value = unavailable
      } catch {
        if (current) error.value = '未能读取这条提交，请刷新重试。'
      }
    }, { immediate: true })
  return error
}
