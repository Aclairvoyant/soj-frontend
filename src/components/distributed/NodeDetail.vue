<template>
  <div class="node-detail">
    <section>
      <h3 class="section-title">基本信息</h3>
      <a-descriptions :column="2" bordered size="small">
        <a-descriptions-item label="节点ID">
          <span class="dist-mono-chip font-mono">{{ node.nodeId || '—' }}</span>
        </a-descriptions-item>
        <a-descriptions-item label="节点名称">{{ node.nodeName || '—' }}</a-descriptions-item>
        <a-descriptions-item label="节点地址">
          <span v-if="node.ipAddress" class="dist-mono-chip font-mono tabular-nums">
            {{ node.ipAddress }}{{ node.port == null ? '' : `:${node.port}` }}
          </span>
          <span v-else>—</span>
        </a-descriptions-item>
        <a-descriptions-item label="状态">
          <span class="dist-pill" :class="`dist-tone-${nodeStatusTone(node.status)}`">
            <span class="dist-pill-dot" />{{ nodeStatus[node.status ?? -1] ?? '未知' }}
          </span>
        </a-descriptions-item>
        <a-descriptions-item label="支持语言">
          <div v-if="node.supportedLanguages?.length" class="dist-chips">
            <span v-for="lang in node.supportedLanguages" :key="lang" class="dist-mono-chip">{{ lang }}</span>
          </div>
          <span v-else>—</span>
        </a-descriptions-item>
        <a-descriptions-item label="创建时间"><span class="tabular-nums">{{ dateTime(node.createTime) }}</span></a-descriptions-item>
      </a-descriptions>
    </section>

    <section>
      <h3 class="section-title">运行指标</h3>
      <div class="node-metric-grid">
        <div v-for="metric in metrics" :key="metric.label" class="dist-subtle metric-tile">
          <span class="dist-panel-subtitle">{{ metric.label }}</span>
          <strong class="tabular-nums">{{ metric.value ?? '—' }}</strong>
        </div>
      </div>
    </section>

    <section>
      <h3 class="section-title">并发槽位分布</h3>
      <div class="slot-layout">
        <MetricChart :option="slotChartOption" :empty="!hasPieData(slots)" :height="220" label="并发槽位分布" />
        <dl class="slot-metadata">
          <div><dt>最后心跳</dt><dd class="tabular-nums">{{ dateTime(node.lastHeartBeat) }}</dd></div>
          <div><dt>注册时间</dt><dd class="tabular-nums">{{ dateTime(node.registerTime) }}</dd></div>
        </dl>
      </div>
    </section>

    <section>
      <h3 class="section-title">系统资源使用率</h3>
      <div class="node-metric-grid">
        <div v-for="resource in resources" :key="resource.label" class="dist-subtle metric-tile">
          <span class="dist-panel-subtitle">{{ resource.label }}</span>
          <a-progress v-if="resource.value != null" type="circle" class="tabular-nums"
            :percent="percent(resource.value)" :color="toneChartColor(usageTone(resource.value), theme.isDark)" />
          <span v-else class="dist-muted">暂无数据</span>
        </div>
      </div>
    </section>

    <footer class="detail-actions">
      <a-button type="primary" :loading="refreshing" @click="refreshNodeData">
        <template #icon><icon-refresh /></template>刷新监控
      </a-button>
      <a-button :loading="testing" @click="testConnection">
        <template #icon><icon-link /></template>测试连接
      </a-button>
      <a-button @click="emit('close')">关闭</a-button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Message } from "@arco-design/web-vue";
import type { JudgeNodeVO } from "../../../generated";
import { Service } from "../../../generated/services/Service";
import MetricChart from "./MetricChart.vue";
import { useThemeStore } from "@/stores/theme";
import { dateTime, nodeStatus, nodeStatusTone, number, percent, usageTone } from "@/utils/distributed";
import { hasPieData, pie, toneChartColor } from "@/utils/distributedCharts";

const props = defineProps<{ node: JudgeNodeVO }>();
const emit = defineEmits<{ close: [] }>();
const theme = useThemeStore();
const refreshing = ref(false);
const testing = ref(false);
const monitorData = ref<{ activeTasks?: number; cpuUsage?: number; memoryUsage?: number; diskUsage?: number }>({});
const activeTasks = computed(() => monitorData.value.activeTasks ?? props.node.activeTaskCount);
const slots = computed(() => ({
  已用槽位: number(activeTasks.value),
  可用槽位: activeTasks.value == null ? 0 : Math.max(0, number(props.node.maxConcurrentTasks) - activeTasks.value),
}));
const slotChartOption = computed(() => pie(slots.value, { isDark: theme.isDark }));
const metrics = computed(() => [
  { label: "最大并发任务", value: props.node.maxConcurrentTasks },
  { label: "当前活跃任务", value: activeTasks.value },
  { label: "调度权重", value: props.node.weight },
]);
const resources = computed(() => [
  { label: "CPU 使用率", value: monitorData.value.cpuUsage },
  { label: "内存使用率", value: monitorData.value.memoryUsage },
  { label: "磁盘使用率", value: monitorData.value.diskUsage },
]);

let monitorRequest = 0;
async function refreshNodeData() {
  const request = ++monitorRequest;
  refreshing.value = true;
  try {
    const response = await Service.getNodeRealtimeMonitorDataUsingGet(props.node.nodeId!);
    if (request !== monitorRequest) return;
    if (response.code === 200 && response.data) {
      const data = response.data.monitorData || {};
      monitorData.value = {
        activeTasks: data.activeTasks == null ? undefined : number(data.activeTasks),
        cpuUsage: data.cpuUsage == null ? undefined : number(data.cpuUsage),
        memoryUsage: data.memoryUsage == null ? undefined : number(data.memoryUsage),
        diskUsage: data.diskUsage == null ? undefined : number(data.diskUsage),
      };
    } else {
      Message.warning("暂无监控数据");
    }
  } catch (error) {
    if (request !== monitorRequest) return;
    console.error("刷新节点数据失败:", error);
    Message.error("刷新失败，请检查网络连接");
  } finally {
    if (request === monitorRequest) refreshing.value = false;
  }
}

async function testConnection() {
  if (testing.value) return;
  testing.value = true;
  try {
    const response = await Service.pingNodeUsingPost(props.node.nodeId || (props.node.nodeName as string));
    if (response.code === 200 && response.data === true) {
      Message.success("节点连接正常");
    } else {
      Message.warning(response.message || "连接测试未通过");
    }
  } catch (error) {
    console.error("连接测试失败:", error);
    Message.error("连接测试失败，节点可能无法访问");
  } finally {
    testing.value = false;
  }
}

watch(() => props.node.nodeId, () => {
  monitorData.value = {};
  void refreshNodeData();
}, { immediate: true });
</script>

<style scoped>
.node-detail { display: grid; gap: 20px; }
.section-title { margin: 0 0 12px; padding-bottom: 8px; border-bottom: 1px solid var(--soj-border); font-size: 13px; }
.node-metric-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.metric-tile { display: grid; justify-items: center; gap: 8px; text-align: center; }
.metric-tile strong { font-size: 20px; }
.slot-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.7fr); align-items: center; gap: 16px; }
.slot-metadata { margin: 0; font-size: 13px; }
.slot-metadata div + div { margin-top: 14px; }
.slot-metadata dt { color: var(--soj-ink-muted); }
.slot-metadata dd { margin: 4px 0 0; }
.detail-actions {
  position: sticky;
  bottom: -16px;
  z-index: 1;
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 0 16px;
  background: var(--soj-bg-surface);
  border-top: 1px solid var(--soj-border);
}
@media (max-width: 540px) { .slot-layout { grid-template-columns: 1fr; } }
@media (max-width: 380px) { .node-metric-grid { gap: 6px; } .metric-tile { padding-inline: 4px; } }
</style>
