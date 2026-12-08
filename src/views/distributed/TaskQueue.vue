<template>
  <div class="dist-page">
    <header class="dist-page-header">
      <div class="dist-header-main">
        <div class="dist-title-row">
          <h1 class="dist-page-title">任务队列管理</h1>
          <span class="dist-pill" :class="`dist-tone-${queueStatus?.tone ?? 'muted'}`">
            <span class="dist-pill-dot" />{{ queueStatus?.label ?? queueStats.status ?? '状态未知' }}
          </span>
        </div>
        <p class="dist-page-subtitle">实时监控分布式判题队列积压、并发执行与历史记录</p>
      </div>
      <div class="dist-header-actions">
        <a-button type="primary" :loading="loading" @click="refreshData"><template #icon><icon-refresh /></template>刷新数据</a-button>
        <a-button :loading="clearingTasks" @click="clearCompletedTasks"><template #icon><icon-delete /></template>清理完成任务</a-button>
        <a-button :loading="resettingMq" @click="resetMq">重置 MQ 配置</a-button>
      </div>
    </header>

    <div class="dist-kpi-grid">
      <article v-for="item in kpis" :key="item.label" class="dist-kpi-card">
        <div class="dist-kpi-head">
          <span class="dist-kpi-label">{{ item.label }}</span>
          <component :is="item.icon" class="dist-kpi-icon" :class="`dist-tone-${item.tone}`" />
        </div>
        <strong class="dist-kpi-value tabular-nums" :class="`dist-tone-${item.tone}`">{{ item.value ?? '—' }}</strong>
      </article>
    </div>

    <div class="queue-workspace">
      <div class="dist-stack">
        <section class="dist-panel">
          <header class="dist-panel-header"><h2 class="dist-panel-title">队列实时状态</h2></header>
          <div class="dist-panel-body"><QueueStatus :queue-stats="queueStats" :refresh="refreshCounter" /></div>
        </section>
        <section class="dist-panel">
          <header class="dist-panel-header">
            <h2 class="dist-panel-title">队列控制</h2>
            <span class="dist-panel-subtitle">{{ queueStatus?.label ?? queueStats.status ?? '状态未知' }}</span>
          </header>
          <div class="dist-panel-body queue-controls">
            <a-button type="outline" :loading="operationLoading.pause" :disabled="operationLoading.resume || queueStats.status === 'PAUSED'" @click="pauseQueue">
              <template #icon><icon-pause /></template>暂停队列
            </a-button>
            <a-button type="outline" :loading="operationLoading.resume" :disabled="operationLoading.pause || queueStats.status === 'RUNNING'" @click="resumeQueue">
              <template #icon><icon-play-arrow /></template>恢复队列
            </a-button>
            <a-button class="queue-config-button" @click="showQueueConfig"><template #icon><icon-settings /></template>队列参数配置</a-button>
          </div>
        </section>
      </div>

      <section class="soj-surface dist-panel dist-table-shell">
        <header class="dist-toolbar">
          <h2 class="dist-panel-title">实时任务列表</h2>
          <div class="dist-toolbar-actions task-filters">
            <a-select v-model="taskFilter.status" placeholder="任务状态" allow-clear class="dist-control" @change="applyTaskFilters">
              <a-option value="PENDING">排队</a-option>
              <a-option value="RUNNING">执行中</a-option>
              <a-option value="COMPLETED">已完成</a-option>
              <a-option value="FAILED">失败</a-option>
              <a-option value="CANCELLED">已取消</a-option>
            </a-select>
            <a-select v-model="taskFilter.priority" placeholder="优先级" allow-clear class="dist-control" @change="applyTaskFilters">
              <a-option v-for="(meta, key) in priorityMeta" :key="key" :value="key">{{ meta.label }}</a-option>
            </a-select>
          </div>
        </header>
        <a-table :columns="taskColumns" :data="taskList" :loading="tableLoading" :pagination="pagination"
          row-key="id" :bordered="false" :scroll="{ x: 1272, y: 400 }"
          @page-change="handlePageChange" @page-size-change="handlePageSizeChange">
          <template #id="{ record }"><span class="dist-id font-mono tabular-nums">{{ record.id }}</span></template>
          <template #taskId="{ record }"><span class="dist-id font-mono tabular-nums">{{ record.taskId }}</span></template>
          <template #language="{ record }"><span class="dist-mono-chip font-mono">{{ record.language || '—' }}</span></template>
          <template #node="{ record }"><span class="font-mono">{{ record.nodeId || '—' }}</span></template>
          <template #status="{ record }">
            <span class="dist-pill" :class="`dist-tone-${taskStatusTone(record.status)}`">{{ taskStatus[record.status] ?? '未知' }}</span>
          </template>
          <template #priority="{ record }">
            <span class="dist-pill" :class="`dist-tone-${priorityMeta[record.priority]?.tone ?? 'muted'}`" :title="record.priority">
              {{ priorityMeta[record.priority]?.label ?? record.priority ?? '—' }}
            </span>
          </template>
          <template #progress="{ record }">
            <div v-if="record.status === 1" class="dist-meter tabular-nums">
              <span>{{ Math.round(percent(record.progress) * 100) }}%</span>
              <div class="dist-meter-track"><div class="dist-meter-fill" :style="{ width: `${percent(record.progress) * 100}%` }" /></div>
            </div>
            <span v-else class="dist-muted">—</span>
          </template>
          <template #duration="{ record }"><span class="tabular-nums">{{ calculateDuration(record.startTime, record.endTime) }}</span></template>
          <template #created="{ record }"><span class="tabular-nums">{{ dateTime(record.createTime) }}</span></template>
          <template #actions="{ record }">
            <a-space :size="2">
              <a-button type="text" size="small" @click="viewTaskDetail(record)">详情</a-button>
              <a-button v-if="record.status === 0 || record.status === 1" type="text" size="small" status="danger"
                :loading="record._cancelling" @click="cancelTask(record)">取消</a-button>
              <a-button v-if="record.status === 3" type="text" size="small" :loading="record._retrying" @click="retryTask(record)">重试</a-button>
            </a-space>
          </template>
        </a-table>
      </section>
    </div>

    <section class="soj-surface dist-panel dist-table-shell">
      <header class="dist-panel-header"><h2 class="dist-panel-title">任务执行历史</h2></header>
      <TaskHistory :refresh="refreshCounter" @retry-task="retryTask" />
    </section>

    <a-modal v-model:visible="taskDetailVisible" title="任务详情" :width="800" :footer="false" modal-class="dist-modal">
      <div v-if="selectedTask" class="dist-stack">
        <a-descriptions :column="2" bordered size="small">
          <a-descriptions-item label="任务ID"><span class="font-mono tabular-nums">{{ selectedTask.id }}</span></a-descriptions-item>
          <a-descriptions-item label="任务类型"><span class="dist-mono-chip">{{ selectedTask.language }}</span></a-descriptions-item>
          <a-descriptions-item label="提交ID"><span class="font-mono tabular-nums">{{ selectedTask.taskId }}</span></a-descriptions-item>
          <a-descriptions-item label="优先级">
            <span class="dist-pill" :class="`dist-tone-${priorityMeta[selectedTask.priority ?? '']?.tone ?? 'muted'}`">
              {{ priorityMeta[selectedTask.priority ?? '']?.label ?? selectedTask.priority ?? '—' }}
            </span>
          </a-descriptions-item>
          <a-descriptions-item label="状态">
            <span class="dist-pill" :class="`dist-tone-${taskStatusTone(selectedTask.status)}`">{{ taskStatus[selectedTask.status ?? -1] ?? '未知' }}</span>
          </a-descriptions-item>
          <a-descriptions-item label="分配节点"><span class="font-mono">{{ selectedTask.nodeId || '未分配' }}</span></a-descriptions-item>
          <a-descriptions-item label="创建时间"><span class="tabular-nums">{{ dateTime(selectedTask.createTime) }}</span></a-descriptions-item>
          <a-descriptions-item label="开始时间"><span class="tabular-nums">{{ dateTime(selectedTask.startTime) }}</span></a-descriptions-item>
          <a-descriptions-item label="结束时间"><span class="tabular-nums">{{ dateTime(selectedTask.endTime) }}</span></a-descriptions-item>
          <a-descriptions-item label="执行时长"><span class="tabular-nums">{{ calculateDuration(selectedTask.startTime, selectedTask.endTime) }}</span></a-descriptions-item>
        </a-descriptions>
        <a-alert v-if="selectedTask.errorMessage" title="错误信息" type="error" show-icon>{{ selectedTask.errorMessage }}</a-alert>
        <section v-if="selectedTask.taskDetails">
          <h3 class="dist-subheading">判题结果</h3>
          <pre class="dist-code-block font-mono tabular-nums">{{ formatJsonPretty(selectedTask.taskDetails) }}</pre>
        </section>
      </div>
    </a-modal>

    <a-modal v-model:visible="queueConfigVisible" title="队列参数配置" :width="600" modal-class="dist-modal"
      ok-text="保存配置" :ok-loading="savingConfig" @before-ok="saveQueueConfig">
      <a-form :model="queueConfig" layout="vertical">
        <div class="queue-form-grid">
          <a-form-item label="最大并发数">
            <a-input-number v-model="queueConfig.maxConcurrency" class="tabular-nums" :min="1" :max="100" />
            <template #extra><span class="dist-form-tip">同时执行的最大任务数</span></template>
          </a-form-item>
          <a-form-item label="任务超时（秒）">
            <a-input-number v-model="queueConfig.taskTimeout" class="tabular-nums" :min="30" :max="3600" />
          </a-form-item>
          <a-form-item label="最大重试次数">
            <a-input-number v-model="queueConfig.maxRetryCount" class="tabular-nums" :min="0" :max="10" />
          </a-form-item>
        </div>
        <a-form-item label="清理策略">
          <a-radio-group v-model="queueConfig.cleanupStrategy">
            <a-radio value="AUTO">自动清理已完成任务</a-radio>
            <a-radio value="MANUAL">手动清理</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item v-if="queueConfig.cleanupStrategy === 'AUTO'" label="保留天数">
          <a-input-number v-model="queueConfig.retentionDays" class="tabular-nums" :min="1" :max="365" />
          <template #extra><span class="dist-form-tip">自动清理前保留已完成任务的天数</span></template>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive } from 'vue';
import { Message, Modal } from '@arco-design/web-vue';
import { IconClockCircle, IconThunderbolt, IconCheckCircle, IconCloseCircle } from '@arco-design/web-vue/es/icon';
import QueueStatus from '@/components/distributed/QueueStatus.vue';
import TaskHistory from '@/components/distributed/TaskHistory.vue';
import type { DistributedJudgeTaskRecord, TaskQueueStats } from '../../../generated';
import type { TableColumnData } from '@arco-design/web-vue';
import { data, percent, taskStatus, taskStatusTone, priorityMeta, queueRunStatusMeta, dateTime, formatMs, formatJsonPretty, useRefresh } from '@/utils/distributed';
import { Service } from '../../../generated/services/Service';

// 数据状态
const loading = ref(false);
const tableLoading = ref(false);
const clearingTasks = ref(false);
const savingConfig = ref(false);
const refreshCounter = ref(0);

const queueStats = ref<TaskQueueStats>({});
const queueStatus = computed(() => queueRunStatusMeta[queueStats.value.status || '']);
const kpis = computed(() => [
  { label: '待处理任务', value: queueStats.value.pendingCount, tone: 'warning', icon: IconClockCircle },
  { label: '执行中任务', value: queueStats.value.runningCount, tone: 'info', icon: IconThunderbolt },
  { label: '已完成任务', value: queueStats.value.completedCount, tone: 'success', icon: IconCheckCircle },
  { label: '失败任务', value: queueStats.value.failedCount, tone: 'danger', icon: IconCloseCircle },
]);

// 操作加载状态
const operationLoading = reactive({
  pause: false,
  resume: false
});

// 任务过滤条件
const taskFilter = reactive({
  status: '',
  priority: '',
  nodeId: ''
});

// 任务列表
type Task = DistributedJudgeTaskRecord & { _cancelling?: boolean; _retrying?: boolean };
const taskList = ref<Task[]>([]);

// 分页参数
const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0,
  showTotal: true,
  showJumper: true,
  showPageSize: true
});

// 任务详情弹窗
const taskDetailVisible = ref(false);
const selectedTask = ref<Task>();

// 队列配置弹窗
const queueConfigVisible = ref(false);
const queueConfig = reactive({
  maxConcurrency: 10,
  taskTimeout: 300,
  maxRetryCount: 3,
  cleanupStrategy: 'AUTO',
  retentionDays: 7
});

// 表格列定义
const taskColumns: TableColumnData[] = [
  { title: 'ID', slotName: 'id', width: 190 },
  { title: '提交ID', slotName: 'taskId', width: 190 },
  { title: '任务类型', slotName: 'language', width: 100 },
  { title: '状态', slotName: 'status', width: 90 },
  { title: '优先级', slotName: 'priority', width: 75 },
  { title: '进度', slotName: 'progress', width: 115 },
  { title: '分配节点', slotName: 'node', width: 120, ellipsis: true, tooltip: true },
  { title: '执行时长', slotName: 'duration', width: 110 },
  { title: '创建时间', slotName: 'created', width: 170 },
  { title: '操作', slotName: 'actions', width: 112, fixed: 'right' },
];

// 页面方法
const refreshData = async () => {
  if (loading.value) return;

  loading.value = true;
  try {
    await Promise.all([
      loadQueueStats(),
      loadTaskList()
    ]);
    refreshCounter.value++;

  } catch (error) {
    console.error('刷新数据失败:', error);
    Message.error('数据刷新失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 加载队列统计数据
const loadQueueStats = async () => {
  queueStats.value = data(await Service.getTaskQueueStatsUsingGet());
};

// 加载任务列表
let taskListRequest = 0;
const loadTaskList = async () => {
  const request = ++taskListRequest;
  tableLoading.value = true;
  try {
    const response = await Service.getTaskListUsingPost({
      current: pagination.current,
      size: pagination.pageSize,
      status: taskFilter.status || undefined,
      priority: taskFilter.priority || undefined,
      nodeId: taskFilter.nodeId || undefined
    });

    if (request !== taskListRequest) return;
    const page = data(response) as { records?: DistributedJudgeTaskRecord[]; total?: number | string };
    taskList.value = page.records || [];
    pagination.total = Number(page.total || 0);
  } catch (error) {
    if (request !== taskListRequest) return;
    console.error('加载任务列表失败:', error);
    Message.error('加载任务列表失败');
  } finally {
    if (request === taskListRequest) tableLoading.value = false;
  }
};

function applyTaskFilters() {
  pagination.current = 1;
  void loadTaskList();
}

// 分页处理
const handlePageChange = (page: number) => {
  pagination.current = page;
  loadTaskList();
};

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.current = 1;
  loadTaskList();
};

// 队列操作
const pauseQueue = async () => {
  if (operationLoading.pause || operationLoading.resume) return;
  operationLoading.pause = true;
  try {
    const response = await Service.pauseTaskQueueUsingPost();
    if (response.code === 200) {
      Message.success('队列已暂停');
      await loadQueueStats();
    } else {
      Message.error(response.message || '暂停队列失败');
    }
  } catch (error) {
    console.error('暂停队列失败:', error);
    Message.error('暂停队列失败');
  } finally {
    operationLoading.pause = false;
  }
};

const resumeQueue = async () => {
  if (operationLoading.pause || operationLoading.resume) return;
  operationLoading.resume = true;
  try {
    const response = await Service.resumeTaskQueueUsingPost();
    if (response.code === 200) {
      Message.success('队列已恢复');
      await loadQueueStats();
    } else {
      Message.error(response.message || '恢复队列失败');
    }
  } catch (error) {
    console.error('恢复队列失败:', error);
    Message.error('恢复队列失败');
  } finally {
    operationLoading.resume = false;
  }
};

// 清理完成任务
const clearCompletedTasks = async () => {
  Modal.confirm({
    title: '确认清理',
    content: '确定要清理所有已完成的任务吗？此操作不可恢复。',
    onOk: async () => {
      clearingTasks.value = true;
      try {
        const response = await Service.clearCompletedTasksUsingPost();
        if (response.code === 200) {
          Message.success('清理完成');
          await refreshData();
        } else {
          Message.error(response.message || '清理失败');
        }
      } catch (error) {
        console.error('清理完成任务失败:', error);
        Message.error('清理失败');
      } finally {
        clearingTasks.value = false;
      }
    }
  });
};

// 任务操作
const viewTaskDetail = (task: Task) => {
  selectedTask.value = task;
  taskDetailVisible.value = true;
};

const cancelTask = async (task: Task) => {
  task._cancelling = true;
  try {
    const response = await Service.cancelTaskUsingPost({ taskId: task.taskId });
    if (response.code === 200) {
      Message.success('任务已取消');
      await loadTaskList();
    } else {
      Message.error(response.message || '取消任务失败');
    }
  } catch (error) {
    console.error('取消任务失败:', error);
    Message.error('取消任务失败');
  } finally {
    task._cancelling = false;
  }
};

const retryTask = async (task: Task) => {
  task._retrying = true;
  try {
    const response = await Service.retryTaskUsingPost({ taskId: task.taskId });
    if (response.code === 200) {
      Message.success('任务已重新提交');
      await loadTaskList();
    } else {
      Message.error(response.message || '重试任务失败');
    }
  } catch (error) {
    console.error('重试任务失败:', error);
    Message.error('重试任务失败');
  } finally {
    task._retrying = false;
  }
};

// 队列配置
let configLoad = 0;
const showQueueConfig = async () => {
  const load = ++configLoad;
  queueConfigVisible.value = false;
  try {
    const response = await Service.getTaskQueueConfigUsingGet();
    if (load !== configLoad) return;
    const config = data(response);
    if (config.maxConcurrency == null || config.taskTimeout == null || config.maxRetryCount == null || !config.cleanupStrategy || config.retentionDays == null) throw new Error('队列配置不完整');
    Object.assign(queueConfig, config);
    queueConfigVisible.value = true;
  } catch (error) {
    console.error('加载队列配置失败:', error);
    Message.error('加载队列配置失败');
  }
};

const saveQueueConfig = async () => {
  if (!queueConfigVisible.value || savingConfig.value) return false;
  savingConfig.value = true;
  try {
    const response = await Service.updateTaskQueueConfigUsingPost(queueConfig);
    if (response.code === 200) {
      Message.success('配置保存成功');
      queueConfigVisible.value = false;
      return true;
    } else {
      Message.error(response.message || '保存配置失败');
      return false;
    }
  } catch (error) {
    console.error('保存队列配置失败:', error);
    Message.error('保存配置失败');
    return false;
  } finally {
    savingConfig.value = false;
  }
};

function calculateDuration(start?: string, end?: string) {
  return start ? formatMs((end ? new Date(end).getTime() : Date.now()) - new Date(start).getTime()) : '—';
}

useRefresh(refreshData, 10000);

const resettingMq = ref(false);
function resetMq() {
  Modal.confirm({
    title: '重置 MQ 配置',
    content: '确定要将 MQ 配置恢复为默认值吗？',
    okText: '确认重置',
    onBeforeOk: async () => {
      resettingMq.value = true;
      try {
        data(await Service.resetMqConfigToDefaultUsingPost());
        Message.success('MQ 配置已重置');
        await refreshData();
        return true;
      } catch (error) {
        Message.error(String(error));
        return false;
      } finally {
        resettingMq.value = false;
      }
    },
  });
}
</script>

<style scoped>
.queue-workspace { display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); gap: 20px; align-items: start; }
.queue-controls { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.queue-config-button { grid-column: 1 / -1; }
.queue-form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.task-filters :deep(.dist-control) { width: 128px; }
@media (max-width: 1100px) { .queue-workspace { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 520px) { .queue-form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
