<template>
  <div class="metric-chart" :style="{ height: `${height}px` }">
    <div v-if="empty" class="metric-empty" role="status">
      <icon-bar-chart aria-hidden="true" />
      <span>{{ emptyText }}</span>
    </div>
    <div v-else ref="element" class="metric-canvas" role="img" :aria-label="label" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import * as echarts from "echarts";
import { useThemeStore } from "@/stores/theme";
import { applyChartTheme } from "@/utils/distributedCharts";

const props = withDefaults(defineProps<{
  option: echarts.EChartsOption;
  height?: number;
  label?: string;
  empty?: boolean;
  emptyText?: string;
}>(), {
  height: 280,
  label: "统计图表",
  empty: false,
  emptyText: "暂无图表数据",
});

const theme = useThemeStore();
const element = ref<HTMLDivElement>();
let chart: echarts.ECharts | undefined;
let observer: ResizeObserver | undefined;

function resize() {
  chart?.resize();
}

function dispose() {
  observer?.disconnect();
  chart?.dispose();
  chart = undefined;
}

function render() {
  const target = element.value;
  if (!target || props.empty) {
    dispose();
    return;
  }
  if (!chart || chart.getDom() !== target) {
    dispose();
    chart = echarts.init(target);
    observer = new ResizeObserver(resize);
    observer.observe(target);
  }
  chart.setOption(applyChartTheme(props.option, theme.isDark), true);
}

onMounted(() => {
  render();
  window.addEventListener("resize", resize);
});
watch([element, () => props.option, () => props.empty, () => theme.isDark], render, { deep: true, flush: "post" });
onUnmounted(() => {
  window.removeEventListener("resize", resize);
  dispose();
});
</script>

<style scoped>
.metric-chart { min-width: 0; }
.metric-canvas { width: 100%; height: 100%; }
.metric-empty {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  height: 100%;
  color: var(--soj-ink-muted);
  font-size: 13px;
}
.metric-empty .arco-icon { font-size: 20px; }
</style>
