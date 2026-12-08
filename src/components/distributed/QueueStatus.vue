<template>
  <div>
    <dl class="queue-metrics">
      <div class="dist-subtle">
        <dt>队列状态</dt>
        <dd><span class="dist-pill" :class="`dist-tone-${runStatus?.tone ?? 'muted'}`">{{ runStatus?.label ?? queueStats.status ?? '未知' }}</span></dd>
      </div>
      <div v-for="metric in metrics" :key="metric.label" class="dist-subtle">
        <dt>{{ metric.label }}</dt>
        <dd class="tabular-nums">{{ metric.value == null ? '—' : metricFormatter.format(number(metric.value)) }} <span class="dist-muted">{{ metric.unit }}</span></dd>
      </div>
    </dl>
    <div class="queue-trend">
      <h3 class="dist-subheading">实时变化趋势（打开本页后累计）</h3>
      <MetricChart :option="option" :height="210" :empty="samples.length === 0" empty-text="等待首次采样…" label="队列实时变化趋势" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import dayjs from "dayjs";
import type { TaskQueueStats } from "../../../generated";
import MetricChart from "./MetricChart.vue";
import { useThemeStore } from "@/stores/theme";
import { lines } from "@/utils/distributedCharts";
import { number, queueRunStatusMeta } from "@/utils/distributed";

const props = defineProps<{ queueStats: TaskQueueStats; refresh?: number }>();
const theme = useThemeStore();
const runStatus = computed(() => queueRunStatusMeta[props.queueStats.status ?? ""]);
const metricFormatter = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
const samples = ref<{ time: string; pending: number; running: number }[]>([]);

const metrics = computed(() => [
  { label: "处理吞吐", value: props.queueStats.throughput, unit: "任务/分" },
  { label: "平均等待", value: props.queueStats.avgWaitTime, unit: "秒" },
  { label: "平均处理", value: props.queueStats.avgProcessTime, unit: "秒" },
]);

watch(() => props.refresh, () => {
  if (props.queueStats.pendingCount == null && props.queueStats.runningCount == null) return;
  samples.value.push({
    time: dayjs().format("HH:mm:ss"),
    pending: number(props.queueStats.pendingCount),
    running: number(props.queueStats.runningCount),
  });
  if (samples.value.length > 30) samples.value.shift();
});

const option = computed(() => lines(samples.value.map((sample) => sample.time), {
  排队: samples.value.map((sample) => sample.pending),
  执行中: samples.value.map((sample) => sample.running),
}, { isDark: theme.isDark }));
</script>

<style scoped>
.queue-metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 0; }
.queue-metrics dt { font-size: 12px; color: var(--soj-ink-muted); }
.queue-metrics dd { margin: 5px 0 0; font-weight: 600; }
.queue-metrics dd .dist-muted { font-size: 11px; font-weight: 400; }
.queue-trend { margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--soj-border); }
</style>
