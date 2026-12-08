<template>
  <a-table :columns="columns" :data="nodes" :loading="loading" :pagination="pagination"
    row-key="id" :scroll="{ x: 1105 }" :bordered="false"
    @page-change="emit('page-change', $event)" @page-size-change="emit('page-size-change', $event)">
    <template #node="{ record }">
      <div class="node-cell">
        <strong>{{ record.nodeName || record.nodeId }}</strong>
        <span v-if="record.nodeName" class="font-mono dist-muted">{{ record.nodeId }}</span>
        <small v-if="record.ipAddress" class="font-mono dist-muted tabular-nums">
          {{ record.ipAddress }}{{ record.port == null ? '' : `:${record.port}` }}
        </small>
      </div>
    </template>
    <template #status="{ record }">
      <span class="dist-pill" :class="`dist-tone-${nodeStatusTone(record.status)}`">
        <span class="dist-pill-dot" />{{ nodeStatus[record.status] ?? '未知' }}
      </span>
    </template>
    <template #languages="{ record }">
      <div v-if="record.supportedLanguages?.length" class="dist-chips">
        <span v-for="language in record.supportedLanguages" :key="language" class="dist-mono-chip font-mono">{{ language }}</span>
      </div>
      <span v-else class="dist-muted">—</span>
    </template>
    <template #capacity="{ record }">
      <div class="dist-meter tabular-nums">
        <div class="dist-meter-head">
          <strong>{{ number(record.activeTaskCount) }} / {{ number(record.maxConcurrentTasks) }}</strong>
          <span class="dist-muted">{{ capacityUsage(record).toFixed(0) }}%</span>
        </div>
        <div class="dist-meter-track">
          <div class="dist-meter-fill" :class="`dist-tone-${usageTone(capacityUsage(record))}`"
            :style="{ width: `${percent(capacityUsage(record)) * 100}%` }" />
        </div>
      </div>
    </template>
    <template #heartbeat="{ record }">
      <span class="tabular-nums dist-muted">{{ dateTime(record.lastHeartBeat) }}</span>
    </template>
    <template #action="{ record }">
      <a-space :size="4">
        <a-button type="text" size="small" @click="emit('viewDetail', record)">详情</a-button>
        <a-button type="text" size="small" @click="emit('edit', record)">编辑</a-button>
        <a-button type="text" size="small" @click="emit('toggleStatus', record)">
          {{ record.status === 2 ? '恢复' : record.status === 1 ? '禁用' : '启用' }}
        </a-button>
        <a-popconfirm content="确认删除节点？" @ok="emit('delete', record)">
          <a-button type="text" status="danger" size="small">删除</a-button>
        </a-popconfirm>
      </a-space>
    </template>
  </a-table>
</template>

<script setup lang="ts">
import type { TableColumnData, PaginationProps } from "@arco-design/web-vue";
import type { JudgeNodeVO } from "../../../generated";
import { nodeStatus, nodeStatusTone, dateTime, number, percent, usageTone } from "@/utils/distributed";

defineProps<{ nodes: JudgeNodeVO[]; loading: boolean; pagination: PaginationProps }>();
const emit = defineEmits<{
  edit: [node: JudgeNodeVO];
  delete: [node: JudgeNodeVO];
  viewDetail: [node: JudgeNodeVO];
  toggleStatus: [node: JudgeNodeVO];
  "page-change": [page: number];
  "page-size-change": [size: number];
}>();

const columns: TableColumnData[] = [
  { title: "节点", slotName: "node", width: 240 },
  { title: "状态", slotName: "status", width: 100 },
  { title: "支持语言", slotName: "languages", width: 200 },
  { title: "并发容量", slotName: "capacity", width: 170 },
  { title: "最后心跳", slotName: "heartbeat", width: 175 },
  { title: "操作", slotName: "action", width: 220, fixed: "right" },
];

function capacityUsage(node: JudgeNodeVO) {
  const capacity = number(node.maxConcurrentTasks);
  return capacity > 0 ? number(node.activeTaskCount) / capacity * 100 : 0;
}
</script>

<style scoped>
.node-cell { display: grid; gap: 3px; overflow-wrap: anywhere; }
.node-cell span, .node-cell small { font-size: 12px; }
</style>
