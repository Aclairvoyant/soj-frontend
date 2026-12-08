<template>
  <div ref="screen" class="dist-page monitor">
    <header class="dist-page-header monitor-header">
      <div class="dist-header-main">
        <div class="dist-title-row">
          <h1 class="dist-page-title">分布式判题实时监控</h1>
          <span class="dist-pill tabular-nums" :class="error ? 'dist-tone-warning' : 'dist-tone-success'">
            <span class="dist-pill-dot" />{{ loading ? '同步中' : error ? '同步失败' : '每 5 秒同步' }}
          </span>
        </div>
        <p class="dist-page-subtitle tabular-nums">上次刷新 {{ lastSync }} · 已累计 {{ samples.length }} 个采样点</p>
      </div>
      <div class="dist-header-actions">
        <a-button :loading="loading" @click="refresh"><template #icon><icon-refresh /></template>立即刷新</a-button>
        <a-button type="primary" @click="toggleFullscreen">
          <template #icon><icon-fullscreen-exit v-if="fullscreen" /><icon-fullscreen v-else /></template>
          {{ fullscreen ? '退出全屏' : '全屏' }}
        </a-button>
        <a-button @click="router.push('/distributed/dashboard')">返回总览</a-button>
      </div>
    </header>
    <a-alert v-if="error" type="error" show-icon>{{ error }}</a-alert>

    <div class="dist-kpi-grid">
      <article class="dist-kpi-card">
        <div class="dist-kpi-head">
          <span class="dist-kpi-label">在线节点</span>
          <icon-computer class="dist-kpi-icon" :class="nodes.length ? (online.length === nodes.length ? 'dist-tone-success' : 'dist-tone-warning') : ''" />
        </div>
        <div class="dist-kpi-value-row tabular-nums">
          <strong class="dist-kpi-value" :class="nodes.length ? (online.length === nodes.length ? 'dist-tone-success' : 'dist-tone-warning') : ''">{{ online.length }}</strong>
          <span class="dist-kpi-suffix">/ {{ nodes.length }}</span>
        </div>
        <span class="dist-kpi-meta tabular-nums">平均 CPU {{ number(stats.avgCpuUsage).toFixed(1) }}%</span>
      </article>
      <article class="dist-kpi-card">
        <div class="dist-kpi-head">
          <span class="dist-kpi-label">排队任务</span>
          <icon-ordered-list class="dist-kpi-icon" :class="{ 'dist-tone-warning': number(queue.pendingCount) > 50 }" />
        </div>
        <div class="dist-kpi-value-row tabular-nums">
          <strong class="dist-kpi-value" :class="{ 'dist-tone-warning': number(queue.pendingCount) > 50 }">{{ number(queue.pendingCount) }}</strong>
        </div>
        <span class="dist-kpi-meta tabular-nums">执行中 {{ number(queue.runningCount) }}</span>
      </article>
      <article class="dist-kpi-card">
        <div class="dist-kpi-head">
          <span class="dist-kpi-label">实时吞吐</span>
          <icon-thunderbolt class="dist-kpi-icon" />
        </div>
        <div class="dist-kpi-value-row tabular-nums">
          <strong class="dist-kpi-value">{{ number(queue.throughput) }}</strong>
          <span class="dist-kpi-suffix">任务/分</span>
        </div>
        <span class="dist-kpi-meta tabular-nums">平均处理 {{ formatMs(number(queue.avgProcessTime) * 1000) }}</span>
      </article>
      <article class="dist-kpi-card" :class="{ 'pending-alerts': number(alerts.totalPendingAlerts) > 0 }">
        <div class="dist-kpi-head">
          <span class="dist-kpi-label">未处理告警</span>
          <icon-exclamation-circle class="dist-kpi-icon" :class="{ 'dist-tone-danger': number(alerts.totalPendingAlerts) > 0 }" />
        </div>
        <div class="dist-kpi-value-row tabular-nums">
          <strong class="dist-kpi-value" :class="{ 'dist-tone-danger': number(alerts.totalPendingAlerts) > 0 }">{{ number(alerts.totalPendingAlerts) }}</strong>
        </div>
        <span class="dist-kpi-meta tabular-nums">今日新增 {{ number(alerts.todayCount) }}</span>
      </article>
    </div>

    <div class="monitor-charts">
      <section class="dist-panel resource-trend">
        <header class="dist-panel-header">
          <h2 class="dist-panel-title">集群资源使用率趋势（%）</h2>
          <div v-if="samples.length" class="dist-chips">
            <span v-for="(label, key) in resourceLabels" :key="key" class="dist-mono-chip tabular-nums">
              {{ label }} {{ number(stats[key]).toFixed(1) }}%
            </span>
          </div>
        </header>
        <div class="dist-panel-body">
          <MetricChart :option="resourceTrend" :height="280" :empty="!samples.length" empty-text="等待首次采样…" label="集群资源使用率趋势" />
        </div>
      </section>
      <section v-for="chart in charts" :key="chart.title" class="dist-panel">
        <header class="dist-panel-header"><h2 class="dist-panel-title">{{ chart.title }}</h2></header>
        <div class="dist-panel-body">
          <MetricChart :option="chart.option" :height="250" :label="chart.title" :empty="chart.empty" :empty-text="chart.emptyText" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import dayjs from "dayjs";
import MetricChart from "@/components/distributed/MetricChart.vue";
import { useThemeStore } from "@/stores/theme";
import { useDistributedSnapshot } from "@/utils/distributedSnapshot";
import { formatMs, number } from "@/utils/distributed";
import { bars, hasPieData, lines, pie } from "@/utils/distributedCharts";

const router = useRouter();
const theme = useThemeStore();
const screen = ref<HTMLElement>();
const fullscreen = ref(false);
const { nodes, online, monitor, stats, queue, alerts, samples, nodeCounts, taskCounts, loading, error, refresh } = useDistributedSnapshot(5000);
const lastSync = ref("—");
watch(samples, () => { lastSync.value = dayjs().format("HH:mm:ss"); }, { deep: true });

const chartTheme = computed(() => ({ isDark: theme.isDark }));
const resourceLabels = { avgCpuUsage: "CPU", avgMemoryUsage: "内存", avgDiskUsage: "磁盘" };
const resourceTrend = computed(() => lines(samples.value.map((sample) => sample.time), {
  CPU: samples.value.map((sample) => sample.cpu),
  内存: samples.value.map((sample) => sample.memory),
  磁盘: samples.value.map((sample) => sample.disk),
}, { ...chartTheme.value, unit: "%", yMax: 100 }));

const onlineLabels = computed(() => online.value.map((node) => node.nodeName || node.nodeId || ""));
const charts = computed(() => [
  { title: "任务状态分布", option: pie(taskCounts.value, chartTheme.value), empty: !hasPieData(taskCounts.value) },
  { title: "节点状态分布", option: pie(nodeCounts.value, chartTheme.value), empty: !hasPieData(nodeCounts.value) },
  {
    title: "在线节点执行中任务",
    option: bars(onlineLabels.value, { 执行中: online.value.map((node) => number(monitor.value[node.nodeId || ""]?.activeTasks)) }, chartTheme.value),
    empty: !online.value.length,
    emptyText: "暂无在线节点",
  },
  {
    title: "在线节点平均响应时间（ms）",
    option: bars(onlineLabels.value, { 平均响应时间: online.value.map((node) => number(monitor.value[node.nodeId || ""]?.avgResponseTime)) }, { ...chartTheme.value, unit: " ms" }),
    empty: !online.value.length,
    emptyText: "暂无在线节点",
  },
]);

function onFullscreen() {
  fullscreen.value = document.fullscreenElement === screen.value;
}
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await screen.value?.requestFullscreen();
  } catch (e) {
    Message.error(String(e));
  }
}
onMounted(() => document.addEventListener("fullscreenchange", onFullscreen));
onBeforeUnmount(() => {
  document.removeEventListener("fullscreenchange", onFullscreen);
  if (screen.value && document.fullscreenElement === screen.value) void document.exitFullscreen().catch(() => {});
});
</script>

<style scoped>
.monitor:fullscreen { box-sizing: border-box; padding: 24px 28px; min-height: 100vh; overflow: auto; background: var(--soj-bg-page); }
.monitor-charts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.resource-trend { grid-column: 1 / -1; }
.resource-trend .dist-panel-header { flex-wrap: wrap; }
.pending-alerts, .pending-alerts:hover { border-color: var(--soj-wa); }
@media (max-width: 960px) { .monitor-charts { grid-template-columns: 1fr; } }
</style>
