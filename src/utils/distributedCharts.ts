import type { EChartsOption } from "echarts";
import type { SemanticTone } from "./distributed";
import { alertLevelMeta, nodeStatusMeta, number, queueRunStatusMeta, taskStatusMeta } from "./distributed";

export interface ChartThemeOptions {
  isDark?: boolean;
  unit?: string;
  yMax?: number;
  colors?: string[];
  horizontal?: boolean;
}

// Canvas cannot resolve CSS variables. These palettes mirror the SOJ tokens.
const light = {
  text: "#475569", muted: "#64748b", splitLine: "#e5e7eb",
  tooltipBg: "#ffffff", tooltipBorder: "#e5e7eb", tooltipText: "#0f172a", surface: "#ffffff",
  info: "#2563eb", success: "#16a34a", warning: "#d97706", danger: "#dc2626",
  purple: "#7c3aed", cyan: "#0284c7", orange: "#ea580c",
};
const dark: typeof light = {
  text: "#94a3b8", muted: "#94a3b8", splitLine: "#262c36",
  tooltipBg: "#1c2128", tooltipBorder: "#30363d", tooltipText: "#f1f5f9", surface: "#161b22",
  info: "#3b82f6", success: "#22c55e", warning: "#f59e0b", danger: "#ef4444",
  purple: "#a78bfa", cyan: "#38bdf8", orange: "#fb923c",
};

const chartTheme = (isDark = false) => isDark ? dark : light;
const toneByName = new Map<string, SemanticTone>(
  [nodeStatusMeta, taskStatusMeta, alertLevelMeta, queueRunStatusMeta]
    .flatMap((group) => Object.values(group).map(({ label, tone }) => [label, tone] as const)),
);
toneByName.set("可用槽位", "success");
toneByName.set("已用槽位", "info");
toneByName.set("运行中", "info");

export const toneChartColor = (tone: SemanticTone, isDark = false) => chartTheme(isDark)[tone];
export function semanticChartColor(name: string, isDark = false, index = 0) {
  const palette = chartTheme(isDark);
  const colors = [palette.info, palette.success, palette.warning, palette.danger, palette.purple, palette.cyan];
  const tone = toneByName.get(name);
  return tone ? palette[tone] : colors[index % colors.length];
}
export const hasPieData = (values: Record<string, unknown>) =>
  Object.values(values).some((value) => number(value) > 0);

export function applyChartTheme(option: EChartsOption, isDark: boolean): EChartsOption {
  const t = chartTheme(isDark);
  const mapOption = <T,>(value: T | T[] | undefined, apply: (item: T) => T) =>
    Array.isArray(value) ? value.map(apply) : value ? apply(value) : undefined;
  const styleAxis = <T extends { axisLabel?: { color?: unknown }; splitLine?: { lineStyle?: object }; axisLine?: { lineStyle?: object } }>(axis: T): T => ({
    ...axis,
    axisLabel: { ...axis.axisLabel, color: t.text },
    axisLine: { ...axis.axisLine, lineStyle: { ...axis.axisLine?.lineStyle, color: t.splitLine } },
    splitLine: { ...axis.splitLine, lineStyle: { ...axis.splitLine?.lineStyle, color: t.splitLine } },
  });
  return {
    ...option,
    color: option.color ?? [t.info, t.success, t.warning, t.danger, t.purple, t.cyan],
    textStyle: { ...option.textStyle, color: t.text },
    tooltip: mapOption(option.tooltip ?? {}, (item) => ({
      ...item, confine: true, backgroundColor: t.tooltipBg, borderColor: t.tooltipBorder,
      textStyle: { ...item.textStyle, color: t.tooltipText },
    })),
    legend: mapOption(option.legend, (item) => ({ ...item, textStyle: { ...item.textStyle, color: t.text } })),
    xAxis: mapOption(option.xAxis, styleAxis),
    yAxis: mapOption(option.yAxis, styleAxis),
  };
}

export function pie(values: Record<string, unknown>, opts: ChartThemeOptions = {}): EChartsOption {
  const theme = chartTheme(opts.isDark);
  const entries = Object.entries(values).map(([name, value]) => ({ name, value: number(value) }));
  const total = entries.reduce((sum, item) => sum + item.value, 0);
  return applyChartTheme({
    tooltip: { trigger: "item" },
    legend: { type: "scroll", bottom: 3, icon: "circle", itemWidth: 8, itemHeight: 8 },
    graphic: total > 0 ? [{
      type: "text", left: "center", top: "middle",
      style: {
        text: `{label|总计}\n{value|${total.toLocaleString("zh-CN")}}`,
        rich: {
          label: { fill: theme.muted, fontSize: 12, align: "center", lineHeight: 18 },
          value: { fill: theme.tooltipText, fontSize: 22, fontWeight: 700, align: "center", lineHeight: 26 },
        },
      },
    }] : undefined,
    series: [{
      type: "pie", radius: ["54%", "76%"], center: ["50%", "50%"],
      stillShowZeroSum: false, label: { show: false },
      itemStyle: { borderRadius: 4, borderColor: theme.surface, borderWidth: 2 },
      data: entries.map((item, index) => ({
        ...item,
        itemStyle: { color: opts.colors?.[index] ?? semanticChartColor(item.name, opts.isDark, index) },
      })),
    }],
  }, !!opts.isDark);
}

function cartesian(labels: string[], values: Record<string, number[]>, opts: ChartThemeOptions, type: "line" | "bar"): EChartsOption {
  const entries = Object.entries(values);
  const horizontal = !!opts.horizontal;
  const category = {
    type: "category" as const, data: labels,
    boundaryGap: type === "bar",
    axisTick: { show: false },
    axisLabel: { hideOverlap: true, width: 100, overflow: "truncate" as const },
  };
  const metric = {
    type: "value" as const, min: 0, max: opts.yMax,
    axisLine: { show: false },
    axisLabel: { formatter: opts.unit ? `{value}${opts.unit}` : "{value}" },
    splitLine: { lineStyle: { type: "dashed" as const } },
  };
  return applyChartTheme({
    tooltip: { trigger: "axis", valueFormatter: (value) => `${value ?? "-"}${opts.unit ?? ""}` },
    legend: entries.length > 1
      ? { type: "scroll", bottom: 2, icon: "circle", itemWidth: 8, itemHeight: 8 }
      : undefined,
    grid: { left: 44, right: 16, top: 16, bottom: entries.length > 1 ? 40 : 14, containLabel: true },
    xAxis: horizontal ? metric : category,
    yAxis: horizontal ? category : metric,
    series: entries.map(([name, data], index) => {
      const color = opts.colors?.[index] ?? semanticChartColor(name, opts.isDark, index);
      if (type === "bar") {
        return {
          name, type, data, barMaxWidth: 28,
          itemStyle: { color, borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0] },
        };
      }
      return {
        name, type, data, smooth: 0.25, showSymbol: labels.length <= 2, symbolSize: 5,
        lineStyle: { width: 2 }, itemStyle: { color },
        areaStyle: entries.length <= 2 ? {
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: `${color}24` }, { offset: 1, color: `${color}03` }],
          },
        } : undefined,
      };
    }),
  }, !!opts.isDark);
}

export const lines = (labels: string[], values: Record<string, number[]>, opts: ChartThemeOptions = {}) =>
  cartesian(labels, values, opts, "line");
export const bars = (labels: string[], values: Record<string, number[]>, opts: ChartThemeOptions = {}) =>
  cartesian(labels, values, opts, "bar");
