<template>
  <div>
    <a-alert v-if="snapshot?.error.value" type="error" show-icon>{{ snapshot.error.value }}</a-alert>
    <div class="resources dist-panel-body">
      <div v-for="(label, key) in resourceLabels" :key="key" class="dist-subtle dist-meter">
        <div class="dist-meter-head">
          <span>{{ label }}</span>
          <strong class="tabular-nums">{{ stats[key] == null ? '—' : `${number(stats[key]).toFixed(1)}%` }}</strong>
        </div>
        <div class="dist-meter-track">
          <div class="dist-meter-fill" :class="`dist-tone-${usageTone(number(stats[key]))}`"
            :style="{ width: `${percent(stats[key]) * 100}%` }" />
        </div>
      </div>
    </div>
    <div class="distribution dist-panel-body">
      <div>
        <h3 class="dist-subheading">节点状态分布</h3>
        <MetricChart :option="pie(nodeCounts, chartTheme)" :empty="!hasPieData(nodeCounts)" :height="220" label="节点状态分布" />
      </div>
      <div>
        <h3 class="dist-subheading">队列任务分布</h3>
        <MetricChart :option="pie(taskCounts, chartTheme)" :empty="!hasPieData(taskCounts)" :height="220" label="队列任务分布" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import MetricChart from "./MetricChart.vue";
import { useThemeStore } from "@/stores/theme";
import { useDistributedSnapshot } from "@/utils/distributedSnapshot";
import { number, percent, usageTone, type Metrics } from "@/utils/distributed";
import { hasPieData, pie } from "@/utils/distributedCharts";

const props = defineProps<{
  refresh?: number;
  onlineNodes?: number;
  totalNodes?: number;
  stats?: Metrics;
  nodeCounts?: Record<string, number>;
  taskCounts?: Record<string, number | undefined>;
}>();

const snapshot = props.stats === undefined ? useDistributedSnapshot(0) : undefined;
watch(() => props.refresh, () => void snapshot?.refresh());

const stats = computed(() => props.stats ?? snapshot?.stats.value ?? {});
const nodeCounts = computed(() => props.nodeCounts ?? snapshot?.nodeCounts.value ?? {});
const taskCounts = computed(() => props.taskCounts ?? snapshot?.taskCounts.value ?? {});
const theme = useThemeStore();
const chartTheme = computed(() => ({ isDark: theme.isDark }));
const resourceLabels = { avgCpuUsage: "平均 CPU", avgMemoryUsage: "平均内存", avgDiskUsage: "平均磁盘" };
</script>

<style scoped>
.resources, .distribution { display: grid; gap: 16px; }
.resources { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.distribution { grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid var(--soj-border); }
@media (max-width: 700px) { .distribution { grid-template-columns: 1fr; } }
@media (max-width: 640px) { .resources { grid-template-columns: 1fr; } }
</style>
