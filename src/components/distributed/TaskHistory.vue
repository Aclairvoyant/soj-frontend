<template>
  <div>
    <div class="dist-toolbar">
      <a-range-picker v-model="range" class="history-range tabular-nums" show-time format="YYYY-MM-DD HH:mm:ss" @change="filter" />
      <a-select v-model="status" class="dist-control" allow-clear placeholder="任务状态" @change="filter">
        <a-option v-for="(text, key) in taskStatus" :key="key" :value="statusNames[Number(key)]">{{ text }}</a-option>
      </a-select>
      <div class="dist-toolbar-actions">
        <a-button @click="downloadJson(rows, 'task-history.json')">
          <template #icon><icon-download /></template>导出当前页
        </a-button>
      </div>
    </div>

    <a-alert v-if="error" type="error" show-icon>{{ error }}</a-alert>
    <div class="dist-grid-2 dist-panel-body">
      <section class="dist-subtle">
        <h3 class="dist-subheading">队列整体状态分布</h3>
        <MetricChart :option="pie(queueCounts, chartTheme)" :empty="!hasPieData(queueCounts)" :height="220" label="队列整体状态分布" />
      </section>
      <section class="dist-subtle">
        <h3 class="dist-subheading">当前页执行耗时分布</h3>
        <MetricChart :option="durationChart" :empty="!durations.length" :height="220" label="当前页执行耗时分布" />
      </section>
    </div>

    <a-table :data="rows" :columns="columns" :pagination="pagination" :loading="loading" :bordered="false"
      :scroll="{ x: 960 }" row-key="id" @page-change="changePage" @page-size-change="changePageSize">
      <template #taskId="{ record }"><span class="dist-id font-mono tabular-nums">{{ record.taskId }}</span></template>
      <template #language="{ record }"><span class="dist-mono-chip">{{ record.language || '—' }}</span></template>
      <template #node="{ record }"><span class="font-mono">{{ record.nodeId || '—' }}</span></template>
      <template #strategy="{ record }"><span :title="record.balanceStrategy">{{ strategyLabel(record.balanceStrategy) }}</span></template>
      <template #status="{ record }">
        <span class="dist-pill" :class="`dist-tone-${taskStatusTone(record.status)}`">{{ taskStatus[record.status] ?? '未知' }}</span>
      </template>
      <template #duration="{ record }"><span class="tabular-nums">{{ record.executeTime == null ? '—' : formatMs(record.executeTime) }}</span></template>
      <template #created="{ record }"><span class="tabular-nums">{{ dateTime(record.createTime) }}</span></template>
      <template #actions="{ record }">
        <a-space :size="4">
          <a-button type="text" size="small" @click="detail = record">详情</a-button>
          <a-button v-if="record.status === 3" type="text" size="small" :loading="record._retrying" @click="emit('retry-task', record)">重试</a-button>
        </a-space>
      </template>
    </a-table>

    <a-modal :visible="!!detail" title="任务详情" :width="760" :footer="false" modal-class="dist-modal" @cancel="detail = undefined">
      <div v-if="detail" class="dist-stack">
        <a-descriptions :column="2" bordered size="small">
          <a-descriptions-item label="任务ID"><span class="font-mono tabular-nums">{{ detail.id }}</span></a-descriptions-item>
          <a-descriptions-item label="提交ID"><span class="font-mono tabular-nums">{{ detail.taskId }}</span></a-descriptions-item>
          <a-descriptions-item label="任务类型"><span class="dist-mono-chip">{{ detail.language }}</span></a-descriptions-item>
          <a-descriptions-item label="分配节点"><span class="font-mono">{{ detail.nodeId || '未分配' }}</span></a-descriptions-item>
          <a-descriptions-item label="状态">
            <span class="dist-pill" :class="`dist-tone-${taskStatusTone(detail.status)}`">{{ taskStatus[detail.status ?? -1] ?? '未知' }}</span>
          </a-descriptions-item>
          <a-descriptions-item label="调度策略"><span :title="detail.balanceStrategy">{{ strategyLabel(detail.balanceStrategy) }}</span></a-descriptions-item>
          <a-descriptions-item label="创建时间"><span class="tabular-nums">{{ dateTime(detail.createTime) }}</span></a-descriptions-item>
          <a-descriptions-item label="执行时长"><span class="tabular-nums">{{ detail.executeTime == null ? '—' : formatMs(detail.executeTime) }}</span></a-descriptions-item>
        </a-descriptions>
        <a-alert v-if="detail.errorMessage" title="错误信息" type="error" show-icon>{{ detail.errorMessage }}</a-alert>
        <section>
          <h3 class="dist-subheading">完整任务记录</h3>
          <pre class="dist-code-block font-mono tabular-nums">{{ formatJsonPretty(detail) }}</pre>
        </section>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import dayjs from "dayjs";
import type { DistributedJudgeTaskRecord, TaskQueueStats } from "../../../generated";
import type { TableColumnData } from "@arco-design/web-vue";
import { Service } from "../../../generated/services/Service";
import MetricChart from "./MetricChart.vue";
import { useThemeStore } from "@/stores/theme";
import { data, dateTime, downloadJson, formatJsonPretty, formatMs, number, strategyLabel, taskStatus, taskStatusTone, useRefresh } from "@/utils/distributed";
import { bars, hasPieData, pie } from "@/utils/distributedCharts";

const props = defineProps<{ refresh?: number }>();
const emit = defineEmits<{ "retry-task": [task: DistributedJudgeTaskRecord] }>();
const theme = useThemeStore();
const chartTheme = computed(() => ({ isDark: theme.isDark }));
const rows = ref<DistributedJudgeTaskRecord[]>([]);
const detail = ref<DistributedJudgeTaskRecord>();
const stats = ref<TaskQueueStats>({});
const status = ref("");
const statusNames = ["PENDING", "RUNNING", "COMPLETED", "FAILED", "CANCELLED"];
const range = ref<string[]>([
  dayjs().subtract(7, "day").format("YYYY-MM-DD HH:mm:ss"),
  dayjs().format("YYYY-MM-DD HH:mm:ss"),
]);

const pagination = reactive({ current: 1, pageSize: 10, total: 0, showPageSize: true, showTotal: true });
const columns: TableColumnData[] = [
  { title: "提交 ID", slotName: "taskId", width: 190 },
  { title: "语言", slotName: "language", width: 75 },
  { title: "节点", slotName: "node", width: 125, ellipsis: true, tooltip: true },
  { title: "策略", slotName: "strategy", width: 105 },
  { title: "状态", slotName: "status", width: 85 },
  { title: "执行时长", slotName: "duration", width: 105 },
  { title: "创建时间", slotName: "created", width: 175 },
  { title: "操作", slotName: "actions", width: 110 },
];

const { loading, error, refresh } = useRefresh(async () => {
  const [page, queue] = await Promise.all([
    Service.getTaskListUsingPost({
      current: pagination.current,
      size: pagination.pageSize,
      status: status.value || undefined,
      startTime: range.value?.[0],
      endTime: range.value?.[1],
    }).then(data),
    Service.getTaskQueueStatsUsingGet().then(data),
  ]);
  const result = page as { records?: DistributedJudgeTaskRecord[]; total?: number | string };
  rows.value = result.records || [];
  pagination.total = number(result.total);
  stats.value = queue;
}, 0);

function changePage(page: number) {
  pagination.current = page;
  void refresh();
}
function changePageSize(size: number) {
  pagination.pageSize = size;
  filter();
}
function filter() { changePage(1); }
watch(() => props.refresh, () => void refresh());

const queueCounts = computed(() => ({
  排队: stats.value.pendingCount,
  执行中: stats.value.runningCount,
  已完成: stats.value.completedCount,
  失败: stats.value.failedCount,
}));
const durations = computed(() => rows.value.flatMap((row) => row.executeTime == null ? [] : [number(row.executeTime)]));
const durationChart = computed(() => {
  const counts = [0, 0, 0, 0];
  for (const ms of durations.value) counts[ms < 1000 ? 0 : ms < 5000 ? 1 : ms < 30000 ? 2 : 3]++;
  return bars(["<1秒", "1–5秒", "5–30秒", "≥30秒"], { 当前页任务数: counts }, chartTheme.value);
});
</script>

<style scoped>
.history-range { max-width: 100%; }
</style>
