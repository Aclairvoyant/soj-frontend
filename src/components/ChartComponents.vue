<template>
  <VCharts
    v-if="renderChart"
    :option="resolvedOption"
    :autoresize="autoResize"
    :style="{ width, height }"
  />
</template>

<script lang="ts" setup>
import { computed, nextTick, ref } from "vue";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import {
  GraphicComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import VCharts from "vue-echarts";

use([
  CanvasRenderer,
  PieChart,
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  GraphicComponent,
]);

const props = defineProps({
  option: {
    type: Object,
    default: undefined,
  },
  options: {
    type: Object,
    default: undefined,
  },
  autoResize: {
    type: Boolean,
    default: true,
  },
  width: {
    type: String,
    default: "100%",
  },
  height: {
    type: String,
    default: "100%",
  },
});

const resolvedOption = computed(() => props.option ?? props.options ?? {});

const renderChart = ref(false);
nextTick(() => {
  renderChart.value = true;
});
</script>
