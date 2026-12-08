<template>
  <CatalogListPage
    class="problem-sets-view"
    title="题单训练"
    :count-label="`共 ${setTotal} 个题单`"
    :loading="loading"
    :empty="!problemSets.length"
    empty-label="暂无可用题单"
    :error="listError"
    @retry="fetchProblemSets(requestedPage)"
  >
    <ul class="catalog-rows">
      <li v-for="set in problemSets" :key="set.id">
        <button type="button" class="catalog-row set-row" :aria-label="`查看题单：${set.name}`" @click="openDetail(set)">
          <span class="catalog-main">
            <span class="catalog-heading">
              <span class="catalog-title set-title">{{ set.name }}</span>
              <span class="catalog-type" :class="{ official: set.isOfficial === 1 }">
                {{ set.isOfficial === 1 ? '官方' : '用户' }}
              </span>
            </span>
            <span v-if="set.description" class="catalog-description">{{ set.description }}</span>
            <span class="catalog-meta">
              <span><icon-file />{{ set.questionVOList?.length || 0 }} 题</span>
              <span><icon-user />{{ set.userVO?.userName || '未知' }}</span>
            </span>
          </span>
          <span class="set-progress">
            <span class="progress-label">完成进度 <b class="tabular-nums">{{ progressText(set) }}</b></span>
            <a-progress :percent="progressFraction(set)" :show-text="false" size="small" :color="progressColor(set)" />
          </span>
          <span class="catalog-link">查看题单 <icon-arrow-right /></span>
        </button>
      </li>
    </ul>
    <template v-if="setTotal > setPageSize" #pagination>
      <a-pagination :current="setPage" :page-size="setPageSize" :total="setTotal" :buffer-size="1" @change="fetchProblemSets" />
    </template>
  </CatalogListPage>

  <a-modal v-model:visible="showDetail" :title="selectedSet?.name" width="min(600px, calc(100% - 32px))"
    :hide-cancel="true" ok-text="关闭" @close="selectedSet = null">
    <template v-if="selectedSet">
      <div class="detail-meta">
        <a-tag size="small">{{ selectedSet.isOfficial === 1 ? '官方题单' : '用户题单' }}</a-tag>
        <span>{{ selectedSet.questionVOList?.length || 0 }} 题</span>
      </div>
      <p v-if="selectedSet.description" class="detail-description">{{ selectedSet.description }}</p>
      <div class="detail-heading">
        <h2>题目列表</h2>
        <span>完成进度 <b class="tabular-nums">{{ progressText(selectedSet) }}</b></span>
      </div>
      <a-progress :percent="progressFraction(selectedSet)" :show-text="false" size="small" :color="progressColor(selectedSet)" />
      <ul v-if="selectedSet.questionVOList?.length" class="detail-questions">
        <li v-for="q in selectedSet.questionVOList" :key="q.id">
          <div class="question-info">
            <strong>{{ q.title }}</strong>
            <div class="detail-meta">
              <span class="font-mono">#{{ q.id }}</span>
              <a-tag size="small" :color="difficulty(q.tags).color">{{ difficulty(q.tags).label }}</a-tag>
              <span :class="{ solved: isSolved(q) }">{{ isSolved(q) ? '已完成' : '未完成' }}</span>
            </div>
          </div>
          <a-button size="small" :type="isSolved(q) ? 'secondary' : 'primary'" @click="router.push(`/view/question/${q.id}`)">
            <template #icon><icon-redo v-if="isSolved(q)" /><icon-play-arrow v-else /></template>
            {{ isSolved(q) ? '重做' : '开始训练' }}
          </a-button>
        </li>
      </ul>
      <a-empty v-else description="暂无题目" />
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Message } from '@arco-design/web-vue'
import { Service, type ProblemSetVO, type QuestionVO } from '../../../generated'
import CatalogListPage from '@/components/CatalogListPage.vue'
import { useUserStore } from '@/stores'

const router = useRouter()
const userStore = useUserStore()
const problemSets = ref<ProblemSetVO[]>([])
const setPage = ref(1)
const setTotal = ref(0)
const setPageSize = 20
const requestedPage = ref(1)
const loading = ref(true)
const listError = ref('')
let listVersion = 0
const showDetail = ref(false)
const selectedSet = ref<ProblemSetVO | null>(null)
const solvedIds = ref(new Set<string>())
const progress = ref(new Map<string, { completed: number; total: number }>())

async function fetchProblemSets(page = 1) {
  const version = ++listVersion
  requestedPage.value = page
  loading.value = true
  listError.value = ''
  try {
    const res = await Service.listProblemSetVoByPageUsingPost({ current: page, pageSize: setPageSize })
    if (version !== listVersion) return
    if (res.code !== 200 || !res.data) throw new Error()
    setPage.value = page
    setTotal.value = Number(res.data.total || 0)
    problemSets.value = res.data.records || []
    problemSets.value.forEach(fetchProgress)
  } catch {
    if (version === listVersion) listError.value = '题单加载失败'
  } finally {
    if (version === listVersion) loading.value = false
  }
}

async function fetchProgress(set: ProblemSetVO) {
  if (set.id == null) return
  try {
    const res = await Service.getUserProgressStatUsingGet(set.id)
    if (res.code === 200 && res.data) {
      progress.value.set(String(set.id), { completed: res.data.completed || 0, total: res.data.total || 0 })
    }
  } catch {
    // Use the solved-question list when a per-set statistic is unavailable.
  }
}

function isSolved(q: QuestionVO) {
  return solvedIds.value.has(String(q.id))
}

function getProgress(set: ProblemSetVO) {
  const questions = set.questionVOList || []
  return progress.value.get(String(set.id)) ?? { completed: questions.filter(isSolved).length, total: questions.length }
}

function progressText(set: ProblemSetVO) {
  const { completed, total } = getProgress(set)
  return `${completed}/${total}`
}

function progressFraction(set: ProblemSetVO) {
  const { completed, total } = getProgress(set)
  return total ? completed / total : 0
}

function progressColor(set: ProblemSetVO) {
  return progressFraction(set) === 1 ? 'var(--soj-ac)' : 'var(--soj-accent)'
}

async function fetchSolvedQuestions() {
  if (!userStore.loginUser?.id) return
  try {
    const res = await Service.getQuestionSolveUsingGet()
    if (res.code === 200 && res.data) solvedIds.value = new Set(res.data.map(row => String(row.questionId)))
  } catch (error) {
    console.error('获取用户已解决题目失败:', error)
  }
}

let detailVersion = 0
async function openDetail(set: ProblemSetVO) {
  if (set.id == null) return
  const version = ++detailVersion
  try {
    const res = await Service.getProblemSetVoUsingGet(set.id)
    if (version !== detailVersion) return
    if (res.code !== 200 || !res.data) throw new Error()
    selectedSet.value = res.data
    showDetail.value = true
    void fetchProgress(res.data)
  } catch {
    if (version === detailVersion) Message.error('题单详情加载失败，请重试')
  }
}

function difficulty(tags: string[] = []) {
  if (tags.includes('困难')) return { label: '困难', color: 'red' }
  if (tags.includes('中等')) return { label: '中等', color: 'orange' }
  return { label: '简单', color: 'green' }
}

onMounted(() => {
  void fetchProblemSets()
  void fetchSolvedQuestions()
})
</script>

<style scoped lang="less">
.set-row {
  --detail-width: 172px;
  width: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  font: inherit;
  cursor: pointer;

  &:hover .set-title { color: var(--soj-accent); }
}
.official { background: var(--soj-accent-soft); color: var(--soj-accent); }
.set-progress {
  display: grid;
  gap: 5px;
  width: min(100%, 172px);
}
.progress-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  color: var(--soj-ink-secondary);
  font-size: 12px;

  b { color: var(--soj-ink-primary); font-weight: 600; }
}
.detail-description, .question-info { overflow-wrap: anywhere; }
.detail-description { margin: 10px 0 0; color: var(--soj-ink-secondary); line-height: 1.6; }
.detail-meta, .detail-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  color: var(--soj-ink-secondary);
  font-size: 13px;
}
.detail-heading {
  justify-content: space-between;
  margin: 20px 0 4px;
  h2 { margin: 0; font-size: 16px; color: var(--soj-ink-primary); }
}
.detail-questions {
  padding: 0;
  margin: 8px 0 0;
  list-style: none;
  li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
  }
  li + li { border-top: 1px solid var(--soj-border); }
  .detail-meta { margin-top: 5px; }
  .solved { color: var(--soj-ac); }
  .arco-btn { flex-shrink: 0; }
}
</style>
