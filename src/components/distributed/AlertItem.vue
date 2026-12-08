<template>
  <article class="alert-item" :class="[`severity-${levelTone}`, { selected }]">
    <a-checkbox v-if="selectable" :model-value="selected" :disabled="alert.status !== 0 || alert.id == null"
      :aria-label="`选择告警：${alert.title ?? ''}`" @change="select" />
    <div class="alert-body">
      <div class="alert-title">
        <strong>{{ alert.title }}</strong>
        <span class="dist-pill" :class="`dist-tone-${levelTone}`">{{ alertLevel[alert.alertLevel ?? 0] ?? '未知' }}</span>
        <span class="dist-pill" :class="`dist-tone-${alertStatusTone(alert.status)}`">{{ alertStatus[alert.status ?? -1] ?? '未知' }}</span>
        <span v-if="alert.alertType" class="dist-mono-chip" :title="alert.alertType">{{ typeLabel }}</span>
      </div>
      <p class="alert-text">{{ alert.content }}</p>
      <div class="alert-metadata tabular-nums">
        <span>{{ dateTime(alert.createTime) }}</span><span aria-hidden="true">·</span>
        <router-link v-if="alert.nodeId" :to="nodeRoute" class="font-mono alert-node">{{ alert.nodeId }}</router-link>
        <span v-else>系统级告警</span><span aria-hidden="true">·</span>
        <span>持续 {{ duration }}</span>
      </div>
      <div v-if="alert.status !== 0 && (alert.handleTime || alert.handleNote)" class="alert-note tabular-nums">
        {{ alertStatus[alert.status ?? -1] }}
        <span v-if="alert.handleTime"> · {{ dateTime(alert.handleTime) }}</span>
        <span v-if="alert.handleNote"> · {{ alert.handleNote }}</span>
      </div>
    </div>

    <div class="alert-actions">
      <a-button v-if="alert.status === 0" type="primary" size="small" @click="operate('handle')">处理</a-button>
      <a-button v-if="alert.status === 0" size="small" @click="operate('ignore')">忽略</a-button>
      <a-button type="text" size="small" @click="emit('view-detail', alert)">详情</a-button>
      <a-button v-if="alert.nodeId" type="text" size="small" @click="router.push(nodeRoute)">查看节点</a-button>
      <a-button type="text" size="small" @click="downloadJson(alert, 'alert.json')">导出</a-button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import type { DistributedSystemAlert } from "../../../generated";
import { alertLevel, alertLevelTone, alertStatus, alertStatusTone, alertTypeFallbackLabels, dateTime, formatMs, downloadJson, type Id } from "@/utils/distributed";

const props = withDefaults(defineProps<{
  alert: DistributedSystemAlert;
  selectable?: boolean;
  selected?: boolean;
  alertTypeLabels?: Record<string, string>;
}>(), { selectable: false, selected: false });
const emit = defineEmits<{
  handle: [id: Id];
  ignore: [id: Id];
  "view-detail": [alert: DistributedSystemAlert];
  select: [id: Id, selected: boolean];
}>();
const router = useRouter();
const nodeRoute = computed(() => ({ path: "/distributed/nodes", query: { nodeId: props.alert.nodeId } }));
const levelTone = computed(() => alertLevelTone(props.alert.alertLevel));
const typeLabel = computed(() => {
  const type = props.alert.alertType;
  return type ? props.alertTypeLabels?.[type] || alertTypeFallbackLabels[type] || type : "—";
});
const duration = computed(() => {
  if (!props.alert.createTime) return "—";
  const end = props.alert.handleTime ? new Date(props.alert.handleTime).getTime() : Date.now();
  return formatMs(end - new Date(props.alert.createTime).getTime());
});

function select(value: boolean | (string | number | boolean)[]) {
  if (props.alert.id != null) emit("select", props.alert.id, value === true);
}

function operate(action: "handle" | "ignore") {
  const id = props.alert.id;
  if (id == null) return;
  if (action === "handle") emit("handle", id);
  else emit("ignore", id);
}
</script>

<style scoped>
.alert-item {
  --severity: var(--soj-pending);
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--soj-border);
  box-shadow: inset 3px 0 0 var(--severity);
}
.alert-item:last-child { border-bottom: none; }
.alert-item:hover { background: var(--soj-bg-hover); }
.alert-item.selected { background: var(--soj-accent-soft); }
.alert-item > .arco-checkbox { margin-top: 2px; padding-left: 0; }
.severity-info { --severity: var(--soj-accent); }
.severity-warning { --severity: var(--soj-tle); }
.severity-danger { --severity: var(--soj-wa); }
.severity-purple { --severity: var(--soj-mle); }
.alert-body { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.alert-title, .alert-metadata, .alert-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.alert-title strong { font-size: 14px; }
.alert-text { margin: 6px 0; font-size: 13px; color: var(--soj-ink-secondary); white-space: pre-wrap; }
.alert-metadata { color: var(--soj-ink-muted); font-size: 12px; }
.alert-node { color: var(--soj-accent); }
.alert-note { margin-top: 8px; padding: 4px 8px; border-radius: var(--soj-radius-sm); background: var(--soj-bg-subtle); font-size: 12px; }
.alert-actions { gap: 4px; }
@media (max-width: 900px) { .alert-item { flex-wrap: wrap; } .alert-actions { flex-basis: 100%; } }
</style>
