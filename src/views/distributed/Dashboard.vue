<template>
  <div class="dist-page">
    <header class="dist-page-header">
      <div class="dist-header-main">
        <div class="dist-title-row">
          <h1 class="dist-page-title">分布式判题总览</h1>
          <span class="dist-pill" :class="online.length ? 'dist-tone-success' : 'dist-tone-muted'">
            <span class="dist-pill-dot" />{{ online.length ? '集群运行中' : '暂无在线节点' }}
          </span>
        </div>
        <p class="dist-page-subtitle">集群节点健康、任务吞吐与告警状态一览</p>
      </div>
      <div class="dist-header-actions">
        <span class="dist-panel-subtitle tabular-nums">上次同步 {{ lastSync }}</span>
        <a-button :loading="loading" @click="refresh"><template #icon><icon-refresh /></template>刷新</a-button>
        <a-button type="primary" @click="router.push('/distributed/monitor-screen')">
          <template #icon><icon-bar-chart /></template>监控大屏
        </a-button>
      </div>
    </header>
    <a-alert v-if="error || recentError" type="error" show-icon>{{ error || recentError }}</a-alert>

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
        <span class="dist-kpi-meta tabular-nums">{{ nodes.length ? '在线率 ' + (online.length / nodes.length * 100).toFixed(1) + '%' : '暂无节点' }}</span>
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
          <span class="dist-kpi-label">系统吞吐量</span>
          <icon-thunderbolt class="dist-kpi-icon" />
        </div>
        <div class="dist-kpi-value-row tabular-nums">
          <strong class="dist-kpi-value">{{ number(queue.throughput) }}</strong>
          <span class="dist-kpi-suffix">任务/分</span>
        </div>
        <span class="dist-kpi-meta tabular-nums">平均处理 {{ formatMs(number(queue.avgProcessTime) * 1000) }}</span>
      </article>
      <router-link to="/distributed/alerts" class="dist-kpi-card alert-kpi">
        <div class="dist-kpi-head">
          <span class="dist-kpi-label">未处理告警</span>
          <icon-exclamation-circle class="dist-kpi-icon" :class="{ 'dist-tone-danger': number(alerts.totalPendingAlerts) > 0 }" />
        </div>
        <div class="dist-kpi-value-row tabular-nums">
          <strong class="dist-kpi-value" :class="{ 'dist-tone-danger': number(alerts.totalPendingAlerts) > 0 }">{{ number(alerts.totalPendingAlerts) }}</strong>
        </div>
        <span class="dist-kpi-meta tabular-nums">今日新增 {{ number(alerts.todayCount) }}</span>
      </router-link>
    </div>

    <div class="dashboard-grid">
      <div class="dist-stack">
        <section class="dist-panel">
          <header class="dist-panel-header"><h2 class="dist-panel-title">资源与状态分布</h2></header>
          <GlobalStats :stats="stats" :node-counts="nodeCounts" :task-counts="taskCounts" />
        </section>
        <section class="dist-panel">
          <header class="dist-panel-header">
            <h2 class="dist-panel-title">队列实时趋势</h2>
            <span class="dist-panel-subtitle tabular-nums">页面打开后每 15 秒采样</span>
          </header>
          <div class="dist-panel-body">
            <MetricChart :option="queueTrend" :empty="!samples.length" empty-text="正在采集趋势数据…" label="队列实时趋势" />
          </div>
        </section>
      </div>

      <div class="dist-stack">
        <section class="dist-panel">
          <header class="dist-panel-header"><h2 class="dist-panel-title">当前负载均衡策略</h2></header>
          <div class="dist-panel-body strategy-body">
            <div>
              <strong>{{ strategyLabel(strategy) }}</strong>
              <div v-if="strategy" class="dist-mono-chip font-mono">{{ strategy }}</div>
            </div>
            <router-link to="/distributed/load-balance" class="text-link">调整策略 <icon-arrow-right /></router-link>
          </div>
        </section>

        <section class="dist-panel">
          <header class="dist-panel-header">
            <h2 class="dist-panel-title">最新告警</h2>
            <router-link to="/distributed/alerts" class="text-link">查看全部</router-link>
          </header>
          <a-empty v-if="!recent.length" class="dist-empty" :description="recentError ? '告警加载失败' : '暂无告警'" />
          <router-link v-for="alert in recent" :key="alert.id" to="/distributed/alerts" class="entry">
            <div class="entry-title">
              <span class="dist-pill" :class="`dist-tone-${alertLevelTone(alert.alertLevel)}`">{{ alertLevel[alert.alertLevel ?? 0] ?? '未知' }}</span>
              <strong :title="alert.title">{{ alert.title }}</strong>
            </div>
            <small class="dist-panel-subtitle tabular-nums">
              {{ dateTime(alert.createTime) }} <span v-if="alert.nodeId" class="font-mono">· {{ alert.nodeId }}</span>
            </small>
          </router-link>
        </section>

        <section class="dist-panel">
          <header class="dist-panel-header"><h2 class="dist-panel-title">快捷运维入口</h2></header>
          <router-link v-for="item in links" :key="item.path" :to="item.path" class="entry shortcut">
            <component :is="item.icon" />
            <span><strong>{{ item.title }}</strong><small>{{ item.description }}</small></span>
            <icon-arrow-right class="shortcut-arrow" />
          </router-link>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import dayjs from "dayjs";
import { IconComputer, IconOrderedList, IconSettings } from "@arco-design/web-vue/es/icon";
import type { DistributedSystemAlert } from "../../../generated";
import { Service } from "../../../generated/services/Service";
import GlobalStats from "@/components/distributed/GlobalStats.vue";
import MetricChart from "@/components/distributed/MetricChart.vue";
import { useThemeStore } from "@/stores/theme";
import { useDistributedSnapshot } from "@/utils/distributedSnapshot";
import { alertLevel, alertLevelTone, data, dateTime, formatMs, number, strategyLabel } from "@/utils/distributed";
import { lines } from "@/utils/distributedCharts";

const router = useRouter();
const theme = useThemeStore();
const { nodes, online, queue, alerts, strategy, stats, nodeCounts, taskCounts, samples, loading, error, refresh } = useDistributedSnapshot();
const recent = ref<DistributedSystemAlert[]>([]);
const recentError = ref("");
const lastSync = ref("—");
watch(samples, async (_, __, onCleanup) => {
  lastSync.value = dayjs().format("HH:mm:ss");
  let active = true;
  onCleanup(() => { active = false; });
  try {
    const page = data(await Service.getAlertListUsingGet(undefined, undefined, 1, undefined, 5));
    if (active) {
      recent.value = page.records || [];
      recentError.value = "";
    }
  } catch (e) {
    if (active) recentError.value = String(e);
  }
}, { deep: true });

const queueTrend = computed(() => lines(
  samples.value.map((sample) => sample.time),
  { 排队: samples.value.map((sample) => sample.pending), 执行中: samples.value.map((sample) => sample.running) },
  { isDark: theme.isDark },
));

const links = [
  { title: "判题节点管理", description: "注册节点并检查运行健康", path: "/distributed/nodes", icon: IconComputer },
  { title: "任务队列管理", description: "查看积压、并发与执行历史", path: "/distributed/task-queue", icon: IconOrderedList },
  { title: "系统参数配置", description: "管理告警、队列与监控参数", path: "/distributed/system-config", icon: IconSettings },
];
</script>

<style scoped>
.dashboard-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); gap: 20px; }
.alert-kpi { text-decoration: none; }
.strategy-body { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
.strategy-body strong { display: block; font-size: 18px; margin-bottom: 6px; }
.text-link { color: var(--soj-accent); font-size: 13px; text-decoration: none; }
.text-link:hover { text-decoration: underline; }
.entry { display: block; padding: 12px 18px; color: var(--soj-ink-primary); text-decoration: none; }
.entry + .entry { border-top: 1px solid var(--soj-border); }
.entry:hover { background: var(--soj-bg-hover); }
.entry-title { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.entry-title strong { font-size: 13px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.shortcut { display: grid; grid-template-columns: 20px minmax(0, 1fr) auto; align-items: center; gap: 10px; }
.shortcut strong { font-size: 13px; }
.shortcut small { display: block; color: var(--soj-ink-muted); }
.shortcut .arco-icon { color: var(--soj-ink-muted); }
@media (max-width: 1080px) { .dashboard-grid { grid-template-columns: 1fr; } }
</style>
