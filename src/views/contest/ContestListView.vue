<template>
  <CatalogListPage
    class="contest-list-view"
    title="比赛列表"
    :count-label="`共 ${total} 场比赛`"
    :loading="loading"
    :empty="!contests.length"
    empty-label="暂无比赛数据"
    :error="listError"
    @retry="loadContests"
  >
    <template v-if="isAdmin" #actions>
      <a-button type="primary" @click="$router.push('/add/contest')">
        <template #icon><icon-plus /></template>创建比赛
      </a-button>
    </template>
    <template #tools>
      <div class="contest-tabs">
        <a-tabs :active-key="activeTab" @change="handleTabChange">
          <a-tab-pane key="all" title="全部比赛" />
          <a-tab-pane key="upcoming" title="即将开始" />
          <a-tab-pane key="running" title="进行中" />
          <a-tab-pane key="ended" title="已结束" />
          <a-tab-pane key="registered" title="我的报名" />
        </a-tabs>
      </div>
      <form class="contest-filters" aria-label="筛选比赛" @submit.prevent="handleSearch">
        <a-input v-model="searchParams.title" class="contest-search" aria-label="比赛名称" placeholder="搜索比赛名称" allow-clear>
          <template #prefix><icon-search /></template>
        </a-input>
        <a-select v-model="searchParams.type" aria-label="比赛类型" placeholder="比赛类型" allow-clear>
          <a-option :value="1">ACM</a-option><a-option :value="2">OI</a-option><a-option :value="3">IOI</a-option>
        </a-select>
        <a-select v-model="searchParams.status" aria-label="比赛状态" placeholder="比赛状态" allow-clear :disabled="tabStatus[activeTab] !== undefined">
          <a-option :value="0">未开始</a-option><a-option :value="1">进行中</a-option><a-option :value="2">已结束</a-option>
        </a-select>
        <div class="filter-actions">
          <a-button html-type="submit" type="primary">搜索</a-button>
          <a-button @click="handleReset"><template #icon><icon-refresh /></template>重置</a-button>
        </div>
      </form>
    </template>

    <ul class="catalog-rows">
      <li v-for="item in contests" :key="item.id" class="catalog-row contest-row">
        <div class="catalog-main">
          <div class="catalog-heading">
            <router-link :to="`/contest/${item.id}`" class="catalog-title">{{ item.title }}</router-link>
            <span class="catalog-type">{{ typeNames[item.contestType ?? -1] || '未知' }}</span>
            <span class="contest-status" :class="{ upcoming: item.status === 0, running: item.status === 1 }">
              {{ statusNames[item.status ?? -1] || '未知' }}
            </span>
          </div>
          <p v-if="item.description" class="catalog-description">{{ item.description }}</p>
          <div class="catalog-meta">
            <span><icon-user />参赛人数 {{ item.participantCount || 0 }} / {{ item.maxParticipants || '不限' }}</span>
            <span v-if="!item.isPublic"><icon-lock />私有</span>
          </div>
        </div>
        <dl class="contest-times">
          <dt>比赛时间</dt><dd>{{ timeRange(item.startTime, item.endTime) }}</dd>
          <template v-if="item.registerStartTime">
            <dt>报名时间</dt><dd>{{ timeRange(item.registerStartTime, item.registerEndTime) }}</dd>
          </template>
        </dl>
        <router-link :to="`/contest/${item.id}`" class="catalog-link">
          {{ item.status === 1 ? '进入比赛' : '查看详情' }} <icon-arrow-right />
        </router-link>
      </li>
    </ul>
    <template v-if="total > 0" #pagination>
      <a-pagination :current="currentPage" :page-size="pageSize" :total="total" :buffer-size="1" show-jumper show-page-size
        @change="handlePageChange" @page-size-change="handlePageSizeChange" />
    </template>
  </CatalogListPage>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import CatalogListPage from '@/components/CatalogListPage.vue'
import { Service } from '../../../generated'
import type { ContestVO, ContestQueryRequest } from '../../../generated'
import dayjs from '@/utils/dayjs'
import { usePermission } from '@/hooks/usePermission'

const { isAdmin } = usePermission()

// 数据状态
const contests = ref<ContestVO[]>([])
const loading = ref(true)
const listError = ref('')
let listVersion = 0
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const activeTab = ref('all')
const tabStatus: Record<string, number | undefined> = { upcoming: 0, running: 1, ended: 2 }

// 搜索参数
const searchParams = reactive<ContestQueryRequest>({
  title: '',
  type: undefined,
  status: undefined,
  isPublic: undefined,
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'desc'
})

// 获取比赛列表
const loadContests = async () => {
  const version = ++listVersion
  loading.value = true
  listError.value = ''
  try {
    const params = {
      ...searchParams,
      current: currentPage.value,
      pageSize: pageSize.value
    }

    const response = await Service.listContestByPageUsingPost({
      ...params,
      onlyRegistered: activeTab.value === 'registered',
      status: tabStatus[activeTab.value] ?? params.status
    })

    if (version !== listVersion) return
    if (response.code === 200) {
      if (response.data?.records) {
        contests.value = response.data.records
        total.value = response.data.total || 0
      } else {
        contests.value = response.data || []
        total.value = contests.value.length
      }
    } else {
      listError.value = response.message || '比赛加载失败'
    }
  } catch {
    if (version === listVersion) listError.value = '比赛加载失败'
  } finally {
    if (version === listVersion) loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadContests()
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchParams, {
    title: '',
    type: undefined,
    status: tabStatus[activeTab.value],
    isPublic: undefined
  })
  handleSearch()
}

// 标签页切换
const handleTabChange = (key: string | number) => {
  activeTab.value = String(key)
  currentPage.value = 1

  searchParams.status = tabStatus[activeTab.value]
  loadContests()
}

// 分页变化
const handlePageChange = (page: number) => {
  currentPage.value = page
  loadContests()
}

const handlePageSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadContests()
}

const typeNames: Record<number, string> = { 1: 'ACM', 2: 'OI', 3: 'IOI' }
const statusNames: Record<number, string> = { 0: '未开始', 1: '进行中', 2: '已结束' }

function timeRange(start?: string, end?: string) {
  if (!start) return '待定'
  const from = dayjs(start)
  const since = from.format('YYYY-MM-DD HH:mm')
  if (!end) return since
  const to = dayjs(end)
  return `${since} 至 ${to.format(from.isSame(to, 'day') ? 'HH:mm' : 'YYYY-MM-DD HH:mm')}`
}

// 页面加载
onMounted(() => {
  loadContests()
})
</script>

<style scoped lang="less">
.contest-tabs {
  padding: 0 20px;
  border-bottom: 1px solid var(--soj-border);
  :deep(.arco-tabs-nav) { margin: 0; }
  :deep(.arco-tabs-nav::before), :deep(.arco-tabs-content) { display: none; }
  :deep(.arco-tabs-tab:first-child) { margin-left: 0; }
}
.contest-filters {
  display: grid;
  grid-template-columns: minmax(180px, 320px) repeat(2, minmax(112px, 148px)) 1fr;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--soj-border);
}
.filter-actions { display: flex; justify-content: flex-end; gap: 8px; }
.contest-row { --detail-width: minmax(250px, 34%); }
.catalog-title:hover, .catalog-link:hover { color: var(--soj-accent-hover); text-decoration: underline; }
.contest-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--soj-ink-secondary);
  &::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
  &.upcoming { color: var(--soj-accent); }
  &.running { color: var(--soj-ac); }
}
.contest-times {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: baseline;
  gap: 4px 10px;
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--soj-ink-secondary);
  dt { white-space: nowrap; }
  dd { margin: 0; color: var(--soj-ink-primary); font-variant-numeric: tabular-nums; }
}
@media (max-width: 720px) {
  .contest-filters { grid-template-columns: 1fr 1fr; }
  .contest-search { grid-column: 1 / -1; }
  .filter-actions { grid-column: 1 / -1; }
}
@media (max-width: 600px) {
  .contest-tabs {
    padding: 0 14px;
    :deep(.arco-tabs-nav-type-line .arco-tabs-tab) { margin: 0 5px; padding: 10px 0; font-size: 13px; }
    :deep(.arco-tabs-nav-type-line .arco-tabs-tab:first-child) { margin-left: 0; }
  }
  .contest-filters { padding: 12px 14px; }
  .contest-times { grid-column: 1 / -1; }
  .contest-row .catalog-link { grid-column: 1 / -1; }
}
</style>
