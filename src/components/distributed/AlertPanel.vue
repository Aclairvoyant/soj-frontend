<template>
  <div class="dist-stack">
    <div class="dist-kpi-grid dist-kpi-grid--5" :aria-busy="loading">
      <article v-for="field in fields" :key="field.key" class="dist-kpi-card">
        <span class="dist-kpi-label">{{ field.label }}</span>
        <strong class="dist-kpi-value tabular-nums" :class="field.tone">{{ stats[field.key] ?? '—' }}</strong>
      </article>
    </div>
    <div class="alert-charts">
      <section class="dist-panel">
        <header class="dist-panel-header"><h2 class="dist-panel-title">未处理告警级别分布</h2></header>
        <div class="dist-panel-body">
          <MetricChart :option="pie(levelCounts, chartTheme)" :empty="!hasPieData(levelCounts)" empty-text="暂无未处理告警" :height="240" label="未处理告警级别分布" />
        </div>
      </section>
      <section class="dist-panel">
        <header class="dist-panel-header trend-header">
          <h2 class="dist-panel-title">每日新增告警趋势</h2>
          <a-radio-group v-model="days" type="button" size="small" :disabled="trendLoading" @change="refresh">
            <a-radio :value="7">7 天</a-radio>
            <a-radio :value="30">30 天</a-radio>
          </a-radio-group>
        </header>
        <div class="dist-panel-body">
          <a-alert v-if="error" type="error" show-icon>{{ error }}</a-alert>
          <MetricChart :option="trendOption" :empty="!trend.length" :empty-text="trendLoading ? '正在加载告警趋势…' : '暂无趋势数据'" :height="240" label="每日新增告警趋势" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import dayjs from "dayjs";
import MetricChart from "./MetricChart.vue";
import { Service } from "../../../generated/services/Service";
import { useThemeStore } from "@/stores/theme";
import { alertLevel, data, number, useRefresh } from "@/utils/distributed";
import { pie, bars, hasPieData } from "@/utils/distributedCharts";

export interface AlertStats {
  total?: number | string;
  totalPendingAlerts?: number | string;
  handledCount?: number | string;
  ignoredCount?: number | string;
  todayCount?: number | string;
  levelStats?: Record<string, number | string>;
  [key: string]: unknown;
}

const props = defineProps<{ stats: AlertStats; loading?: boolean }>();
const theme = useThemeStore();
const chartTheme = computed(() => ({ isDark: theme.isDark }));
const days = ref(7);
const trend = ref<{ day: string; count: number }[]>([]);
const fields = computed(() => [
  { label: "告警总数", key: "total", tone: "" },
  { label: "未处理", key: "totalPendingAlerts", tone: number(props.stats.totalPendingAlerts) > 0 ? "dist-tone-danger" : "" },
  { label: "已处理", key: "handledCount", tone: "dist-tone-success" },
  { label: "已忽略", key: "ignoredCount", tone: "dist-tone-muted" },
  { label: "今日新增", key: "todayCount", tone: "dist-tone-info" },
] as const);
const levelCounts = computed(() => Object.fromEntries(
  Object.entries(alertLevel).map(([key, label]) => [label, props.stats.levelStats?.[key] ?? 0]),
));
const trendOption = computed(() => bars(trend.value.map((item) => item.day), {
  新增告警: trend.value.map((item) => item.count),
}, chartTheme.value));

const { error, loading: trendLoading, refresh } = useRefresh(async () => {
  const results: { day: string; count: number }[] = [];
  for (let offset = days.value - 1; offset >= 0; offset--) {
    const day = dayjs().subtract(offset, "day");
    const rows = data(await Service.getAlertStatsByTimeRangeUsingGet(
      day.endOf("day").format("YYYY-MM-DD HH:mm:ss"),
      day.startOf("day").format("YYYY-MM-DD HH:mm:ss"),
    )) as { count?: number | string }[];
    results.push({ day: day.format("MM-DD"), count: rows.reduce((sum, row) => sum + number(row.count), 0) });
  }
  trend.value = results;
}, 60000);
</script>

<style scoped>
.alert-charts { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr); gap: 16px; }
.trend-header { flex-wrap: wrap; }
@media (max-width: 960px) { .alert-charts { grid-template-columns: 1fr; } }
</style>
