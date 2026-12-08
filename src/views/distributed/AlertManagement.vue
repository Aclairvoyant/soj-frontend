<template>
  <div class="dist-page">
    <header class="dist-page-header">
      <div class="dist-header-main">
        <div class="dist-title-row">
          <h1 class="dist-page-title">系统告警管理</h1>
          <span class="dist-pill tabular-nums" :class="number(alertStats.totalPendingAlerts) > 0 ? 'dist-tone-danger' : 'dist-tone-muted'">
            未处理 {{ alertStats.totalPendingAlerts ?? '—' }}
          </span>
        </div>
        <p class="dist-page-subtitle">监测集群异常、追踪告警趋势并处理待办告警</p>
      </div>
      <div class="dist-header-actions">
        <a-button type="primary" :loading="refreshLoading" @click="refreshData"><template #icon><icon-refresh /></template>刷新数据</a-button>
        <a-button @click="createTestModalVisible = true"><template #icon><icon-plus /></template>创建测试告警</a-button>
        <a-button @click="showRulesConfig"><template #icon><icon-settings /></template>告警规则</a-button>
      </div>
    </header>

    <a-alert v-if="error" type="error" show-icon>{{ error }}</a-alert>
    <AlertPanel :stats="alertStats" :loading="refreshLoading" />

    <section class="soj-surface dist-panel dist-table-shell" aria-label="告警列表">
      <div class="dist-toolbar">
        <a-select v-model="filterForm.alertLevel" class="alert-filter" placeholder="告警级别" allow-clear>
          <a-option v-for="(label, key) in alertLevel" :key="key" :value="Number(key)">{{ label }}</a-option>
        </a-select>
        <a-select v-model="filterForm.alertType" class="alert-filter" placeholder="告警类型" allow-clear>
          <a-option v-for="type in alertTypes" :key="type.value" :value="type.value">{{ type.label }}</a-option>
        </a-select>
        <a-select v-model="filterForm.status" class="alert-filter" placeholder="处理状态" allow-clear>
          <a-option v-for="(label, key) in alertStatus" :key="key" :value="Number(key)">{{ label }}</a-option>
        </a-select>
        <a-button type="primary" @click="handleSearch"><template #icon><icon-search /></template>查询</a-button>
        <a-button @click="resetFilter">重置</a-button>
        <div class="dist-toolbar-actions">
          <a-switch v-model="autoRefresh" size="small" aria-label="每 30 秒自动刷新告警" />
          <span class="dist-panel-subtitle tabular-nums">每 30 秒刷新</span>
        </div>
      </div>

      <div v-if="selectedAlerts.length" class="batch-toolbar">
        <strong class="tabular-nums">已选择 {{ selectedAlerts.length }} 个待处理告警</strong>
        <div class="dist-toolbar-actions">
          <a-button size="small" type="primary" :loading="batchLoading" @click="openOperation('handle', selectedAlerts)">批量处理</a-button>
          <a-button size="small" :loading="batchLoading" @click="openOperation('ignore', selectedAlerts)">批量忽略</a-button>
          <a-button size="small" type="text" @click="selectedAlerts = []">取消选择</a-button>
        </div>
      </div>

      <div :aria-busy="refreshLoading">
        <AlertItem
          v-for="alert in alertList"
          :key="alert.id"
          :alert="alert"
          :alert-type-labels="alertTypeLabelMap"
          :selectable="true"
          :selected="alert.id != null && selectedAlerts.includes(alert.id)"
          @select="toggleAlertSelection"
          @handle="openOperation('handle', [$event])"
          @ignore="openOperation('ignore', [$event])"
          @view-detail="viewAlertDetail"
        />
        <div v-if="!alertList.length && refreshLoading" class="list-loading"><a-spin tip="正在加载告警…" /></div>
        <a-empty v-else-if="!alertList.length" class="dist-empty" description="暂无告警数据" />
      </div>
      <div v-if="pagination.total" class="alert-pagination tabular-nums">
        <a-pagination v-model:current="pagination.current" v-model:page-size="pagination.pageSize"
          :total="pagination.total" :show-total="true" :show-page-size="true" :page-size-options="[10, 20, 50]"
          @change="refreshData" @page-size-change="handleSearch" />
      </div>
    </section>

    <a-modal v-model:visible="handleModalVisible" :title="handleAction === 'ignore' ? '忽略告警' : '处理告警'"
      modal-class="dist-modal" :ok-text="handleAction === 'ignore' ? '确认忽略' : '确认处理'"
      :ok-loading="batchLoading" @before-ok="submitOperation">
      <p class="operation-summary tabular-nums">将更新 {{ operationIds.length }} 个告警</p>
      <a-form layout="vertical" :model="{ remark }">
        <a-form-item label="处理备注">
          <a-textarea v-model="remark" :auto-size="{ minRows: 3, maxRows: 6 }"
            placeholder="填写处理说明或忽略原因（可选）" />
          <template #extra><span class="dist-form-tip tabular-nums">{{ remark.length }} 字</span></template>
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal v-model:visible="detailModalVisible" title="告警详情" :width="800" :footer="false" modal-class="dist-modal">
      <div v-if="currentAlert" class="dist-stack">
        <a-descriptions :column="2" bordered size="small">
          <a-descriptions-item label="告警ID"><span class="font-mono tabular-nums">{{ currentAlert.id }}</span></a-descriptions-item>
          <a-descriptions-item label="告警级别">
            <span class="dist-pill" :class="`dist-tone-${alertLevelTone(currentAlert.alertLevel)}`">{{ alertLevel[currentAlert.alertLevel ?? 0] ?? '未知' }}</span>
          </a-descriptions-item>
          <a-descriptions-item label="告警类型">
            <span :title="currentAlert.alertType">{{ alertTypeLabel(currentAlert.alertType) }}</span>
          </a-descriptions-item>
          <a-descriptions-item label="节点ID"><span class="font-mono">{{ currentAlert.nodeId || '系统级别' }}</span></a-descriptions-item>
          <a-descriptions-item label="告警标题" :span="2">{{ currentAlert.title }}</a-descriptions-item>
          <a-descriptions-item label="创建时间"><span class="tabular-nums">{{ dateTime(currentAlert.createTime) }}</span></a-descriptions-item>
          <a-descriptions-item label="处理状态">
            <span class="dist-pill" :class="`dist-tone-${alertStatusTone(currentAlert.status)}`">{{ alertStatus[currentAlert.status ?? -1] ?? '未知' }}</span>
          </a-descriptions-item>
          <a-descriptions-item v-if="currentAlert.handleTime" label="处理时间">
            <span class="tabular-nums">{{ dateTime(currentAlert.handleTime) }}</span>
          </a-descriptions-item>
          <a-descriptions-item v-if="currentAlert.handleNote" label="处理备注" :span="currentAlert.handleTime ? 1 : 2">
            {{ currentAlert.handleNote }}
          </a-descriptions-item>
        </a-descriptions>
        <section>
          <h3 class="dist-subheading">告警内容</h3>
          <div class="dist-code-block alert-content">{{ currentAlert.content }}</div>
        </section>
      </div>
    </a-modal>

    <a-modal v-model:visible="createTestModalVisible" title="创建测试告警" modal-class="dist-modal"
      ok-text="创建告警" :ok-loading="createTestLoading" @before-ok="createTestAlert">
      <a-form :model="testAlertForm" layout="vertical">
        <a-form-item label="告警级别" required>
          <a-select v-model="testAlertForm.alertLevel">
            <a-option v-for="(label, key) in alertLevel" :key="key" :value="Number(key)">{{ label }}</a-option>
          </a-select>
        </a-form-item>
        <a-form-item label="告警类型" required>
          <a-select v-model="testAlertForm.alertType">
            <a-option v-for="type in alertTypes" :key="type.value" :value="type.value">{{ type.label }}</a-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import AlertPanel, { type AlertStats } from "@/components/distributed/AlertPanel.vue";
import AlertItem from "@/components/distributed/AlertItem.vue";
import type { DistributedSystemAlert } from "../../../generated";
import { Service } from "../../../generated/services/Service";
import {
  data, number, alertLevel, alertLevelTone, alertStatus, alertStatusTone, alertTypeFallbackLabels, dateTime, useRefresh, type Id,
} from "@/utils/distributed";

const router = useRouter();
const autoRefresh = ref(true);
const selectedAlerts = ref<Id[]>([]);
const currentAlert = ref<DistributedSystemAlert>();
const alertList = ref<DistributedSystemAlert[]>([]);
const alertStats = ref<AlertStats>({});
const alertTypes = ref<{ value: string; label: string }[]>([]);
const alertTypeLabelMap = computed(() => Object.fromEntries(alertTypes.value.map(({ value, label }) => [value, label])));

const detailModalVisible = ref(false);
const createTestModalVisible = ref(false);
const createTestLoading = ref(false);
const pagination = reactive({ current: 1, pageSize: 10, total: 0 });
const filterForm = reactive<{ alertLevel?: number; alertType?: string; status?: number }>({});
const testAlertForm = reactive({ alertLevel: 2, alertType: "SYSTEM_ERROR" });

async function loadAlertStats() {
  alertStats.value = data(await Service.getAlertStatsUsingGet());
}
async function loadAlertList() {
  const page = data(await Service.getAlertListUsingGet(
    filterForm.alertLevel, filterForm.alertType, pagination.current, undefined, pagination.pageSize, filterForm.status,
  ));
  alertList.value = page.records || [];
  pagination.total = number(page.total);
  selectedAlerts.value = selectedAlerts.value.filter((id) => alertList.value.some((alert) => alert.id === id && alert.status === 0));
}
const { loading: refreshLoading, error, refresh: refreshData } = useRefresh(async () => {
  await Promise.all([loadAlertStats(), loadAlertList()]);
  if (!alertTypes.value.length) {
    const enums = data(await Service.getAlertEnumsUsingGet());
    alertTypes.value = Object.entries(enums.alertTypes || {}).map(([value, label]) => ({ value, label: String(label) }));
  }
}, 0);
useRefresh(async () => { if (autoRefresh.value) await refreshData(); }, 30000);

function handleSearch() {
  pagination.current = 1;
  selectedAlerts.value = [];
  void refreshData();
}
function resetFilter() {
  Object.assign(filterForm, { alertLevel: undefined, alertType: undefined, status: undefined });
  handleSearch();
}
function toggleAlertSelection(id: Id, selected: boolean) {
  selectedAlerts.value = selected
    ? [...new Set([...selectedAlerts.value, id])]
    : selectedAlerts.value.filter((value) => value !== id);
}

type HandleAction = "handle" | "ignore";
const handleModalVisible = ref(false);
const handleAction = ref<HandleAction>("handle");
const operationIds = ref<Id[]>([]);
const remark = ref("");
const batchLoading = ref(false);

function openOperation(action: HandleAction, ids: Id[]) {
  if (!ids.length) return;
  handleAction.value = action;
  operationIds.value = [...ids];
  remark.value = "";
  handleModalVisible.value = true;
}

async function submitOperation() {
  batchLoading.value = true;
  try {
    const request = { alertIds: operationIds.value, remark: remark.value };
    const response = handleAction.value === "ignore"
      ? await Service.batchIgnoreAlertsUsingPost(request)
      : await Service.batchHandleAlertsUsingPost(request);
    data(response);
    selectedAlerts.value = selectedAlerts.value.filter((id) => !request.alertIds.includes(id));
    await refreshData();
    return true;
  } catch (error) {
    Message.error(String(error));
    return false;
  } finally {
    batchLoading.value = false;
  }
}

function viewAlertDetail(alert: DistributedSystemAlert) {
  currentAlert.value = alert;
  detailModalVisible.value = true;
}
async function createTestAlert() {
  createTestLoading.value = true;
  try {
    data(await Service.createTestAlertUsingPost(testAlertForm));
    await refreshData();
    return true;
  } catch (error) {
    Message.error(String(error));
    return false;
  } finally {
    createTestLoading.value = false;
  }
}
function showRulesConfig() {
  void router.push({ path: "/distributed/system-config", query: { group: "alert" } });
}
function alertTypeLabel(type?: string) {
  return type ? alertTypeLabelMap.value[type] || alertTypeFallbackLabels[type] || type : "—";
}
</script>

<style scoped>
.dist-toolbar :deep(.alert-filter) { width: min(150px, 100%); }
.batch-toolbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
  padding: 10px 18px; background: var(--soj-accent-soft); border-bottom: 1px solid var(--soj-border); font-size: 13px;
}
.batch-toolbar .dist-toolbar-actions { flex-wrap: wrap; }
.alert-pagination { display: flex; justify-content: flex-end; overflow-x: auto; padding: 14px 18px; border-top: 1px solid var(--soj-border); }
.list-loading { display: grid; place-items: center; padding: 32px 16px; }
.operation-summary { margin: 0 0 16px; color: var(--soj-ink-secondary); }
.alert-content { font-family: var(--soj-font-sans); }
@media (max-width: 600px) { .alert-pagination { justify-content: flex-start; } }
</style>
