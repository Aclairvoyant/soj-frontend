import { computed } from "vue";
import type { EChartsOption } from "echarts/types/dist/shared";
import { useThemeStore } from "@/stores/theme";

interface OptionsFn {
  (isDark: boolean): EChartsOption;
}

export default function useChartOption(sourceOption: OptionsFn) {
  const themeStore = useThemeStore();

  const isDark = computed(() => themeStore.isDark);

  const chartOption = computed<EChartsOption>(() => {
    return sourceOption(isDark.value);
  });

  return {
    isDark,
    chartOption,
  };
}
