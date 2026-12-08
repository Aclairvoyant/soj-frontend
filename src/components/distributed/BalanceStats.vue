<template>
  <div>
    <div class="dist-toolbar">
      <a-select v-model="selected" class="dist-control" placeholder="选择在线节点" @change="loadHistory">
        <a-option v-for="node in online" :key="node.nodeId" :value="node.nodeId || ''">
          {{ node.nodeName || node.nodeId }}
        </a-option>
      </a-select>
      <a-range-picker v-model="range" class="balance-range tabular-nums" show-time format="YYYY-MM-DD HH:mm:ss" @change="loadHistory" />
      <div class="dist-toolbar-actions">
        <a-button :loading="loading" @click="refresh"><template #icon><icon-refresh /></template>刷新</a-button>
      </div>
    </div>
    <a-alert v-if="error || historyError" type="error" show-icon>{{ error || historyError }}</a-alert>

    <div class="balance-charts dist-panel-body">
      <section class="dist-subtle">
        <h3 class="dist-subheading">节点响应时间趋势（ms）</h3>
        <MetricChart :option="responseChart" :empty="!history.length" :empty-text="selected ? '所选时段暂无响应数据' : '暂无在线节点'"
          :height="240" label="节点响应时间趋势" />
      </section>
      <section class="dist-subtle">
        <h3 class="dist-subheading tabular-nums">近 100 条调度策略分布</h3>
        <MetricChart :option="pie(strategyCounts, chartTheme)" :empty="!hasPieData(strategyCounts)" :height="240" label="调度策略分布" />
      </section>
    </div>

    <div class="dist-panel-header node-load-heading"><h3 class="dist-panel-title">节点负载明细</h3></div>
    <a-table :data="nodeRows" :pagination="false" :bordered="false" :scroll="{ x: 780 }" row-key="nodeId">
      <template #columns>
        <a-table-column title="节点 ID" data-index="nodeId" :width="175">
          <template #cell="{ record }"><span class="font-mono">{{ record.nodeId }}</span></template>
        </a-table-column>
        <a-table-column title="累计任务" :width="105">
          <template #cell="{ record }"><span class="tabular-nums">{{ record.totalTasks }}</span></template>
        </a-table-column>
        <a-table-column title="成功任务" :width="105">
          <template #cell="{ record }"><span class="tabular-nums">{{ record.successTasks }}</span></template>
        </a-table-column>
        <a-table-column title="成功率" :width="95">
          <template #cell="{ record }">
            <span class="tabular-nums">{{ record.totalTasks > 0 ? `${(record.successTasks / record.totalTasks * 100).toFixed(1)}%` : '—' }}</span>
          </template>
        </a-table-column>
        <a-table-column title="平均响应（ms）" :width="140">
          <template #cell="{ record }"><span class="tabular-nums">{{ record.avgResponseTime }}</span></template>
        </a-table-column>
        <a-table-column title="当前容量" :width="160">
          <template #cell="{ record }">
            <div class="dist-meter tabular-nums">
              <span>{{ record.activeTasks }} / {{ record.capacity }}</span>
              <div class="dist-meter-track">
                <div class="dist-meter-fill" :style="{ width: `${Math.min(1, record.activeTasks / Math.max(1, record.capacity)) * 100}%` }" />
              </div>
            </div>
          </template>
        </a-table-column>
      </template>
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import dayjs from "dayjs";
import type { DistributedNodeMonitor, DistributedJudgeTaskRecord } from "../../../generated";
import { Service } from "../../../generated/services/Service";
import MetricChart from "./MetricChart.vue";
import { useThemeStore } from "@/stores/theme";
import { useDistributedSnapshot } from "@/utils/distributedSnapshot";
import { data, number, dateTime, strategyLabel } from "@/utils/distributed";
import { hasPieData, lines, pie } from "@/utils/distributedCharts";

const { online, monitor, loading, error, refresh } = useDistributedSnapshot();
const theme = useThemeStore();
const chartTheme = computed(() => ({ isDark: theme.isDark }));
const selected = ref("");
const historyError = ref("");
const history = ref<DistributedNodeMonitor[]>([]);
const tasks = ref<DistributedJudgeTaskRecord[]>([]);
const range = ref<string[]>([
  dayjs().subtract(1, "day").format("YYYY-MM-DD HH:mm:ss"),
  dayjs().format("YYYY-MM-DD HH:mm:ss"),
]);

let historyRequest = 0;
async function loadHistory() {
  const request = ++historyRequest;
  const nodeId = selected.value;
  const [start, end] = range.value ?? [];
  try {
    const [samples, page] = await Promise.all([
      nodeId && start && end
        ? Service.getMonitorDataByTimeRangeUsingGet(dayjs(end).format("YYYY-MM-DD HH:mm:ss"), nodeId, dayjs(start).format("YYYY-MM-DD HH:mm:ss")).then(data)
        : Promise.resolve([]),
      Service.getTaskListUsingPost({ current: 1, size: 100 }).then(data),
    ]);
    if (request !== historyRequest) return;
    history.value = samples || [];
    tasks.value = (page as { records?: DistributedJudgeTaskRecord[] }).records || [];
    historyError.value = "";
  } catch (error) {
    if (request === historyRequest) historyError.value = String(error);
  }
}

watch(online, () => {
  if (!online.value.some((node) => node.nodeId === selected.value)) selected.value = online.value[0]?.nodeId || "";
  void loadHistory();
});

const nodeRows = computed(() => online.value.map((node) => {
  const metrics = monitor.value[node.nodeId || ""];
  return {
    nodeId: node.nodeId,
    capacity: number(node.maxConcurrentTasks),
    activeTasks: number(metrics?.activeTasks),
    totalTasks: number(metrics?.totalTasks),
    successTasks: number(metrics?.successTasks),
    avgResponseTime: number(metrics?.avgResponseTime),
  };
}));
const strategyCounts = computed(() => {
  const counts = new Map<string, number>();
  for (const task of tasks.value) {
    if (!task.balanceStrategy) continue;
    const name = strategyLabel(task.balanceStrategy);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return Object.fromEntries(counts);
});
const responseChart = computed(() => lines(
  history.value.map((sample) => dateTime(sample.createTime)),
  { 平均响应: history.value.map((sample) => number(sample.avgResponseTime)) },
  { ...chartTheme.value, unit: " ms" },
));
</script>

<style scoped>
.balance-range { max-width: 100%; }
.balance-charts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.node-load-heading { border-top: 1px solid var(--soj-border); }
@media (max-width: 960px) { .balance-charts { grid-template-columns: 1fr; } }
</style>
