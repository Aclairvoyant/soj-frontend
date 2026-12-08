<template>
  <div class="soj-page">
    <div class="soj-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-main">
          <div class="title-row">
            <h1 class="page-title">提交记录</h1>
            <span class="total-badge tabular-nums">共 {{ total }} 条</span>
          </div>
          <p class="page-subtitle">实时查看全站与个人代码评测状态、耗时与内存指标</p>
        </div>

        <div class="header-metrics">
          <div class="metric-chip tabular-nums">
            <span class="chip-label">本页通过</span>
            <span class="chip-value ac">{{ pageAcceptedCount }} / {{ dataList.length }}</span>
          </div>
          <div class="auto-refresh-toggle">
            <a-switch v-model="autoRefresh" size="small" @change="togglePolling" />
            <span class="toggle-label">自动刷新</span>
          </div>
        </div>
      </div>

      <!-- Filter + Table Unified Surface -->
      <a-alert v-if="submissionLinkError" type="warning">{{ submissionLinkError }}</a-alert>
      <div class="soj-surface table-shell">
        <div class="filter-toolbar">
          <a-input
            v-model="searchParams.title"
            placeholder="搜索题目名称..."
            allow-clear
            class="search-input"
            @press-enter="doSubmit"
            @clear="doSubmit"
          >
            <template #prefix><icon-search /></template>
          </a-input>

          <a-select
            v-model="searchParams.language"
            placeholder="全部语言"
            allow-clear
            class="lang-select"
            @change="doSubmit"
          >
            <a-option value="java">Java</a-option>
            <a-option value="cpp">C++</a-option>
            <a-option value="c">C</a-option>
            <a-option value="python">Python</a-option>
            <a-option value="go">Go</a-option>
          </a-select>

          <div class="toolbar-actions">
            <a-button type="primary" @click="doSubmit">
              <template #icon><icon-search /></template>
              搜索
            </a-button>
            <a-button @click="resetSearch">
              <template #icon><icon-refresh /></template>
              重置
            </a-button>
          </div>
        </div>

        <a-table
          :columns="columns"
          :data="dataList"
          :loading="loading"
          :bordered="false"
          :scroll="{ x: 960 }"
          :pagination="{
            showTotal: true,
            pageSize: searchParams.pageSize,
            current: searchParams.current,
            total,
            showJumper: true,
            showPageSize: true,
          }"
          @page-change="onPageChange"
          @page-size-change="onPageSizeChange"
        >
          <!-- #ID -->
          <template #id="{ record }">
            <span class="id-cell font-mono tabular-nums">#{{ record.id }}</span>
          </template>

          <!-- Problem Title -->
          <template #questionTitle="{ record }">
            <button
              v-if="record.questionVO?.id"
              type="button"
              class="question-link"
              @click="toQuestionPage(record.questionVO)"
            >
              {{ record.questionVO?.title || `题目 #${record.questionId}` }}
            </button>
            <span v-else class="muted-text">
              {{ record.questionVO?.title || `题目 #${record.questionId || "-"}` }}
            </span>
          </template>

          <!-- Verdict -->
          <template #judgeInfo="{ record }">
            <span
              class="soj-verdict-pill"
              :class="getVerdictMeta(record).className"
            >
              {{ getVerdictMeta(record).label }}
            </span>
          </template>

          <!-- Status -->
          <template #status="{ record }">
            <span
              class="status-pill"
              :class="getStatusMeta(record.status).className"
            >
              {{ getStatusMeta(record.status).label }}
            </span>
          </template>

          <!-- Language -->
          <template #language="{ record }">
            <span class="lang-chip font-mono">
              {{ formatLanguage(record.language) }}
            </span>
          </template>

          <!-- Execution Time -->
          <template #time="{ record }">
            <span class="metric-cell font-mono tabular-nums">
              {{ formatTime(record.judgeInfo?.time) }}
            </span>
          </template>

          <!-- Memory -->
          <template #memory="{ record }">
            <span class="metric-cell font-mono tabular-nums">
              {{ formatMemory(record.judgeInfo?.memory) }}
            </span>
          </template>

          <!-- User -->
          <template #user="{ record }">
            <span class="user-cell">
              {{ record.userVO?.userName || `用户 #${record.userId ?? "-"}` }}
            </span>
          </template>

          <!-- Submit Time -->
          <template #createTime="{ record }">
            <span class="time-cell tabular-nums">
              {{ record.createTime ? dayjs(record.createTime).format("YYYY-MM-DD HH:mm:ss") : "-" }}
            </span>
          </template>

          <!-- Preview Action -->
          <template #optional="{ record }">
            <a-button
              type="text"
              size="mini"
              @click="openPreview(record)"
            >
              详情
            </a-button>
          </template>
        </a-table>
      </div>
    </div>

    <!-- Submission Detail Modal -->
    <a-modal
      v-model:visible="previewVisible"
      title="提交详情"
      :width="680"
      :footer="false"
      unmount-on-close
    >
      <RecordDetail
        v-if="selectedRecord"
        :record-content="selectedRecord"
        :close-record="() => (previewVisible = false)"
      />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import message from "@arco-design/web-vue/es/message";
import { IconRefresh, IconSearch } from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import RecordDetail from "@/components/RecordDetail.vue";
import { useSubmissionLink } from "@/hooks/useSubmissionLink";
import {
  Service,
  type QuestionSubmitVO,
  type QuestionVO,
} from "../../../generated";

const router = useRouter();
const dataList = ref<QuestionSubmitVO[]>([]);
const total = ref(0);
const loading = ref(false);
const autoRefresh = ref(true);
const previewVisible = ref(false);
const selectedRecord = ref<QuestionSubmitVO | null>(null);

let intervalId: ReturnType<typeof setInterval> | null = null;
const refreshIntervalMs = 10000;

const searchParams = ref({
  title: "",
  language: "",
  pageSize: 20,
  current: 1,
});

const columns = [
  { title: "提交号", slotName: "id", width: 96 },
  { title: "题目", slotName: "questionTitle", minWidth: 180 },
  { title: "评测结果", slotName: "judgeInfo", width: 140 },
  { title: "判题状态", slotName: "status", width: 100 },
  { title: "语言", slotName: "language", width: 88 },
  { title: "耗时", slotName: "time", width: 92 },
  { title: "内存", slotName: "memory", width: 96 },
  { title: "提交者", slotName: "user", width: 118 },
  { title: "提交时间", slotName: "createTime", width: 162 },
  { title: "操作", slotName: "optional", width: 70, align: "right" as const },
];

const pageAcceptedCount = computed(() => {
  return dataList.value.filter(
    (item) => item.judgeInfo?.message === "Accepted"
  ).length;
});

const loadData = async (silent = false) => {
  if (!silent) loading.value = true;
  try {
    const res = await Service.listQuestionSubmitByPageUsingPost({
      questionTitle: searchParams.value.title.trim() || undefined,
      language: searchParams.value.language || undefined,
      pageSize: searchParams.value.pageSize,
      current: searchParams.value.current,
      sortField: "createTime",
      sortOrder: "descend",
    });
    if (res.code === 200) {
      dataList.value = res.data?.records ?? [];
      total.value = Number(res.data?.total ?? 0);
    } else if (!silent) {
      message.error("加载失败：" + (res.message || ""));
    }
  } catch {
    if (!silent) {
      message.error("加载提交记录失败，请稍后重试");
    }
  } finally {
    if (!silent) loading.value = false;
  }
};

const startPolling = () => {
  stopPolling();
  intervalId = setInterval(() => {
    loadData(true);
  }, refreshIntervalMs);
};

const stopPolling = () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
};

const togglePolling = () => {
  if (autoRefresh.value) {
    startPolling();
  } else {
    stopPolling();
  }
};

const doSubmit = () => {
  searchParams.value.current = 1;
  loadData();
};

const resetSearch = () => {
  searchParams.value = {
    title: "",
    language: "",
    pageSize: 20,
    current: 1,
  };
  loadData();
};

const onPageChange = (page: number) => {
  searchParams.value.current = page;
  loadData();
};

const onPageSizeChange = (size: number) => {
  searchParams.value.pageSize = size;
  searchParams.value.current = 1;
  loadData();
};

const toQuestionPage = (question?: QuestionVO) => {
  if (!question?.id) return;
  router.push({ path: `/view/question/${question.id}` });
};

const openPreview = (record: QuestionSubmitVO) => {
  selectedRecord.value = record;
  previewVisible.value = true;
};

const submissionLinkError = useSubmissionLink<QuestionSubmitVO>(async (id, owner) => {
  const res = await Service.listQuestionSubmitByPageUsingPost({ id, userId: owner, current: 1, pageSize: 1 });
  return res.code === 200 ? res.data?.records?.find((row: QuestionSubmitVO) => String(row.id) === id) : undefined;
}, openPreview, () => { previewVisible.value = false; selectedRecord.value = null; });

const getStatusMeta = (status?: number) => {
  if (status === 0) {
    return { label: "等待判题", className: "soj-verdict-pending" };
  }
  if (status === 1) {
    return { label: "判题中", className: "soj-verdict-ce" };
  }
  if (status === 2) {
    return { label: "已完成", className: "soj-verdict-ac" };
  }
  if (status === 3) {
    return { label: "判题失败", className: "soj-verdict-wa" };
  }
  return { label: "未知", className: "soj-verdict-pending" };
};

const getVerdictMeta = (record: QuestionSubmitVO) => {
  const status = record.status;
  const msg = String(record.judgeInfo?.message || "").trim();

  if (status === 0 || msg === "Pending" || msg === "Waiting") {
    return { label: "等待判题", className: "soj-verdict-pending" };
  }
  if (status === 1 || msg === "Running" || msg === "Judging") {
    return { label: "判题中", className: "soj-verdict-ce" };
  }
  if (msg === "Accepted" || msg === "AC") {
    return { label: "通过 (AC)", className: "soj-verdict-ac" };
  }
  if (msg === "Wrong Answer" || msg === "WA") {
    return { label: "答案错误 (WA)", className: "soj-verdict-wa" };
  }
  if (msg === "Time Limit Exceeded" || msg === "TLE") {
    return { label: "超时 (TLE)", className: "soj-verdict-tle" };
  }
  if (msg === "Memory Limit Exceeded" || msg === "MLE") {
    return { label: "超内存 (MLE)", className: "soj-verdict-mle" };
  }
  if (msg === "Compile Error" || msg === "CE") {
    return { label: "编译错误 (CE)", className: "soj-verdict-ce" };
  }
  if (msg === "Runtime Error" || msg === "RE") {
    return { label: "运行错误 (RE)", className: "soj-verdict-re" };
  }
  if (msg === "Output Limit Exceeded") {
    return { label: "输出超限 (OLE)", className: "soj-verdict-re" };
  }
  if (msg === "Dangerous Operation") {
    return { label: "危险操作", className: "soj-verdict-wa" };
  }
  if (status === 3 || msg === "System Error") {
    return { label: "系统错误", className: "soj-verdict-wa" };
  }
  return { label: msg || "待判定", className: "soj-verdict-pending" };
};

const formatLanguage = (lang?: string) => {
  const map: Record<string, string> = {
    java: "Java",
    cpp: "C++",
    c: "C",
    python: "Python",
    go: "Go",
  };
  return map[(lang || "").toLowerCase()] || lang || "-";
};

const formatTime = (t?: number | string) => {
  if (t === undefined || t === null || t === "") return "-";
  return `${t} ms`;
};

const formatMemory = (m?: number | string) => {
  if (m === undefined || m === null || m === "") return "-";
  return `${m} KB`;
};

onMounted(() => {
  loadData();
  if (autoRefresh.value) {
    startPolling();
  }
});

onUnmounted(() => {
  stopPolling();
});
</script>

<style lang="less" scoped>
.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 18px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--soj-ink-primary);
  letter-spacing: -0.02em;
}

.total-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  background-color: var(--soj-accent-soft);
  color: var(--soj-accent);
}

.page-subtitle {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--soj-ink-muted);
}

.header-metrics {
  display: flex;
  align-items: center;
  gap: 14px;
}

.metric-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--soj-radius-sm);
  background-color: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  font-size: 13px;
}

.chip-label {
  color: var(--soj-ink-muted);
}

.chip-value.ac {
  font-weight: 700;
  color: var(--soj-ac);
}

.auto-refresh-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--soj-ink-secondary);
}

.table-shell {
  overflow: hidden;
}

.filter-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--soj-border);
}

.search-input {
  width: 240px;
}

.lang-select {
  width: 150px;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.id-cell {
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-muted);
}

.question-link {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--soj-ink-primary);
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover {
    color: var(--soj-accent);
  }
}

.muted-text {
  color: var(--soj-ink-muted);
  font-size: 13px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.lang-chip {
  font-size: 12px;
  color: var(--soj-ink-secondary);
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  padding: 2px 7px;
  border-radius: 4px;
}

.metric-cell {
  font-size: 12px;
  color: var(--soj-ink-secondary);
}

.user-cell {
  font-size: 13px;
  color: var(--soj-ink-primary);
}

.time-cell {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

@media (max-width: 768px) {
  .search-input,
  .lang-select {
    width: 100%;
  }

  .toolbar-actions {
    margin-left: 0;
    width: 100%;
  }
}
</style>
