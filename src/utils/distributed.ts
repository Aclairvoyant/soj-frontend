import dayjs from "dayjs";
import { onMounted, onUnmounted, ref } from "vue";
import { Service } from "../../generated/services/Service";
import type { JudgeNodeVO, DistributedBalanceConfig } from "../../generated";

export type Id = number | string;
export type Metrics = Record<string, number | string>;
export type SemanticTone = "success" | "danger" | "warning" | "info" | "cyan" | "purple" | "orange" | "muted";
type StatusMeta = { label: string; tone: SemanticTone };

export const number = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};
export const percent = (value: unknown) => Math.min(1, Math.max(0, number(value) / 100));

export const nodeStatus: Record<number, string> = { 0: "离线", 1: "在线", 2: "异常", 3: "已禁用" };
export const taskStatus: Record<number, string> = { 0: "排队", 1: "执行中", 2: "已完成", 3: "失败", 4: "已取消" };
export const alertStatus: Record<number, string> = { 0: "未处理", 1: "已处理", 2: "已忽略" };
export const alertLevel: Record<number, string> = { 1: "低", 2: "中", 3: "高", 4: "紧急" };
export const statusColor = (value?: number) =>
  ({ 0: "orange", 1: "blue", 2: "green", 3: "red", 4: "gray" } as Record<number, string>)[value ?? -1] || "gray";

function statusMeta(labels: Record<number, string>, tones: Record<number, SemanticTone>): Record<number, StatusMeta> {
  return Object.fromEntries(Object.entries(labels).map(([key, label]) => [key, { label, tone: tones[Number(key)] }]));
}

export const nodeStatusMeta = statusMeta(nodeStatus, { 0: "muted", 1: "success", 2: "danger", 3: "warning" });
export const taskStatusMeta = statusMeta(taskStatus, { 0: "warning", 1: "info", 2: "success", 3: "danger", 4: "muted" });
export const alertLevelMeta = statusMeta(alertLevel, { 1: "info", 2: "warning", 3: "danger", 4: "purple" });
export const alertStatusMeta = statusMeta(alertStatus, { 0: "warning", 1: "success", 2: "muted" });
export const nodeStatusTone = (status?: number): SemanticTone => nodeStatusMeta[status ?? -1]?.tone ?? "muted";
export const taskStatusTone = (status?: number): SemanticTone => taskStatusMeta[status ?? -1]?.tone ?? "muted";
export const alertLevelTone = (level?: number): SemanticTone => alertLevelMeta[level ?? -1]?.tone ?? "muted";
export const alertStatusTone = (status?: number): SemanticTone => alertStatusMeta[status ?? -1]?.tone ?? "muted";

export const queueRunStatusMeta: Record<string, StatusMeta> = {
  RUNNING: { label: "运行中", tone: "success" },
  PAUSED: { label: "已暂停", tone: "warning" },
  ERROR: { label: "异常", tone: "danger" },
};

export const strategyLabels: Record<string, string> = {
  roundRobin: "轮询",
  weightedRoundRobin: "加权轮询",
  leastConnections: "最少连接",
  responseTime: "响应时间优先",
  random: "随机",
  consistentHash: "一致性哈希",
};
export const strategyLabel = (name?: string) =>
  name ? (Object.prototype.hasOwnProperty.call(strategyLabels, name) ? strategyLabels[name] : name) : "未配置";

export const configGroupLabels: Record<string, string> = {
  global: "全局配置",
  strategy: "调度策略",
  language: "语言路由",
  node: "节点配置",
  alert: "告警规则",
  monitoring: "监控采集",
  queue: "任务队列",
  redis: "Redis 缓存",
  websocket: "WebSocket",
};
export const configGroupLabel = (group: string) =>
  Object.prototype.hasOwnProperty.call(configGroupLabels, group) ? configGroupLabels[group] : group;

export const configTypeMeta: Record<string, StatusMeta> = {
  string: { label: "字符串", tone: "info" },
  number: { label: "数字", tone: "cyan" },
  boolean: { label: "布尔值", tone: "success" },
  json: { label: "JSON", tone: "purple" },
  task_queue: { label: "队列参数", tone: "warning" },
};
export const priorityMeta: Record<string, StatusMeta> = {
  HIGH: { label: "高", tone: "danger" },
  MEDIUM: { label: "普通", tone: "info" },
  LOW: { label: "低", tone: "muted" },
};
export const alertTypeFallbackLabels: Record<string, string> = {
  NODE_OFFLINE: "节点离线",
  HIGH_CPU: "CPU 过高",
  HIGH_MEMORY: "内存过高",
  HIGH_DISK: "磁盘过高",
  QUEUE_OVERFLOW: "队列堆积",
  SYSTEM_ERROR: "系统错误",
};
export const usageTone = (value: number): SemanticTone => value >= 80 ? "danger" : value >= 60 ? "warning" : "success";

export function data<T>(response: { code?: number; data?: T; message?: string }): T {
  if (response.code !== 200) throw new Error(response.message || "请求失败");
  return response.data as T;
}

export function useRefresh(load: () => Promise<void>, interval = 30000) {
  const loading = ref(false);
  const error = ref("");
  let timer: ReturnType<typeof setInterval> | undefined;
  let alive = true;

  const refresh = async () => {
    if (loading.value || !alive) return;
    loading.value = true;
    try {
      await load();
      error.value = "";
    } catch (e) {
      if (alive) error.value = e instanceof Error ? e.message : "加载失败";
    } finally {
      loading.value = false;
    }
  };
  onMounted(() => {
    void refresh();
    if (interval > 0) timer = setInterval(refresh, interval);
  });
  onUnmounted(() => {
    alive = false;
    if (timer) clearInterval(timer);
  });
  return { loading, error, refresh };
}

export async function allNodes(): Promise<JudgeNodeVO[]> {
  const nodes: JudgeNodeVO[] = [];
  for (let current = 1; ; current++) {
    const page = data(await Service.listNodeByPageUsingPost({ current, pageSize: 20 })) as { records?: JudgeNodeVO[]; total?: number | string };
    nodes.push(...(page.records || []));
    if (nodes.length >= number(page.total) || !page.records?.length) return nodes;
  }
}

export async function allConfigs(): Promise<DistributedBalanceConfig[]> {
  const configs: DistributedBalanceConfig[] = [];
  for (let current = 1; ; current++) {
    const page = data(await Service.getConfigPageUsingGet(undefined, undefined, current, 100));
    configs.push(...(page.records || []));
    if (configs.length >= number(page.total) || !page.records?.length) return configs;
  }
}

export const configGroup = (key = "") => key.startsWith("task_queue_") ? "queue" : key.split(".")[0];

export function downloadJson(value: unknown, name: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export const formatMs = (value: unknown) => {
  const ms = number(value);
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
};

export function formatJsonPretty(value: unknown): string {
  try {
    let parsed = value;
    if (typeof value === "string") {
      parsed = JSON.parse(value);
      // Some task records contain an unquoted 64-bit ID in their JSON payload.
      // Skip quoted strings and preserve unsafe integer tokens as strings before parsing.
      const safeJson = value.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g, (token) => {
        if (!/^-?\d{16,}$/.test(token)) return token;
        const integer = BigInt(token);
        return integer < -9007199254740991n || integer > 9007199254740991n ? JSON.stringify(token) : token;
      });
      if (safeJson !== value) parsed = JSON.parse(safeJson);
    }
    return JSON.stringify(parsed, null, 2) ?? String(value ?? "");
  } catch {
    return String(value ?? "");
  }
}

export const dateTime = (value?: string) =>
  value && dayjs(value).isValid() ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-";
