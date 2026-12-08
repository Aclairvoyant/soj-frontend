<template>
  <div class="dist-page">
    <header class="dist-page-header">
      <div class="dist-header-main">
        <div class="dist-title-row">
          <h1 class="dist-page-title">负载均衡配置</h1>
          <span class="dist-pill dist-tone-info" :title="savedStrategy">当前策略：{{ strategyLabel(savedStrategy) }}</span>
        </div>
        <p class="dist-page-subtitle">配置默认调度算法、超时重试与各语言路由规则</p>
      </div>
      <div class="dist-header-actions">
        <a-button :loading="loading" @click="refresh"><template #icon><icon-refresh /></template>刷新</a-button>
        <a-button type="primary" @click="edit()"><template #icon><icon-plus /></template>添加配置</a-button>
      </div>
    </header>

    <a-alert v-if="error" type="error" show-icon>{{ error }}</a-alert>

    <section class="dist-panel">
      <header class="dist-panel-header">
        <h2 class="dist-panel-title">常用参数快速配置</h2>
        <a-button type="primary" size="small" :loading="savingQuick" :disabled="loading || !!error" @click="saveQuick">保存快速配置</a-button>
      </header>
      <div class="dist-panel-body">
        <a-form :model="quick" layout="vertical" class="quick-fields">
          <a-form-item label="默认策略">
            <a-select v-model="quick.strategy" placeholder="选择调度策略">
              <a-option v-for="strategy in strategies" :key="strategy.name" :value="strategy.name">
                <span :title="strategy.description || strategy.name">{{ strategyLabel(strategy.name) }}</span>
              </a-option>
            </a-select>
            <template v-if="strategyDescription" #extra><span class="dist-form-tip">{{ strategyDescription }}</span></template>
          </a-form-item>
          <a-form-item label="任务超时（秒）">
            <a-input-number v-model="quick.timeout" class="tabular-nums" :min="10" :max="3600" />
          </a-form-item>
          <a-form-item label="最大重试次数">
            <a-input-number v-model="quick.retry" class="tabular-nums" :min="0" :max="10" />
          </a-form-item>
          <a-form-item label="健康检查间隔（秒）">
            <a-input-number v-model="quick.interval" class="tabular-nums" :min="5" :max="300" />
          </a-form-item>
        </a-form>
      </div>
    </section>

    <section class="soj-surface dist-panel dist-table-shell" aria-label="分类配置与运行统计">
      <a-tabs v-model:active-key="tab">
        <a-tab-pane v-for="(label, group) in groupLabels" :key="group">
          <template #title>
            <span :title="group">{{ label }}<span class="dist-tabs-count tabular-nums">{{ groupedConfigs[group].length }}</span></span>
          </template>
          <ConfigTable :configs="groupedConfigs[group]" :loading="loading" @edit="edit" @delete="remove" />
        </a-tab-pane>
        <a-tab-pane key="stats" title="运行统计"><BalanceStats v-if="tab === 'stats'" /></a-tab-pane>
      </a-tabs>
    </section>

    <a-modal v-model:visible="visible" :title="editing.id ? '编辑配置' : '添加配置'" modal-class="dist-modal"
      ok-text="保存配置" @before-ok="save">
      <ConfigForm ref="formRef" :form-data="editing" :form-mode="editing.id ? 'edit' : 'add'" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive } from "vue";
import { Message } from "@arco-design/web-vue";
import { Service } from "../../../generated/services/Service";
import type { DistributedBalanceConfig } from "../../../generated";
import ConfigForm from "@/components/distributed/ConfigForm.vue";
import ConfigTable from "@/components/distributed/ConfigTable.vue";
import BalanceStats from "@/components/distributed/BalanceStats.vue";
import { allConfigs, configGroup, configGroupLabel, data, number, strategyLabel, useRefresh } from "@/utils/distributed";

const tab = ref("global");
const configs = ref<DistributedBalanceConfig[]>([]);
const strategies = ref<{ name: string; description?: string }[]>([]);
const editing = ref<DistributedBalanceConfig>({});
const visible = ref(false);
const formRef = ref<InstanceType<typeof ConfigForm>>();
const savedStrategy = ref<string>();
const savingQuick = ref(false);
const quick = reactive({ strategy: "roundRobin", timeout: 300, retry: 3, interval: 10 });
const strategyDescription = computed(() => strategies.value.find((item) => item.name === quick.strategy)?.description);

const groupLabels = {
  global: configGroupLabel("global"),
  strategy: "策略参数",
  language: configGroupLabel("language"),
  node: configGroupLabel("node"),
};
const groupedConfigs = computed(() => {
  const groups = { global: [], strategy: [], language: [], node: [] } as Record<keyof typeof groupLabels, DistributedBalanceConfig[]>;
  for (const config of configs.value) {
    const key = configGroup(config.configKey);
    if (Object.prototype.hasOwnProperty.call(groups, key)) groups[key as keyof typeof groups].push(config);
  }
  return groups;
});

const { loading, error, refresh } = useRefresh(async () => {
  const [rows, strategyData] = await Promise.all([allConfigs(), Service.getAllStrategiesUsingGet().then(data)]);
  configs.value = rows;
  strategies.value = Object.entries(strategyData.strategies || {}).map(([name, description]) => ({ name, description: String(description) }));
  const get = (key: string) => rows.find((config) => config.configKey === key)?.configValue;
  savedStrategy.value = get("global.default.strategy");
  quick.strategy = savedStrategy.value ?? "roundRobin";
  quick.timeout = number(get("global.task.timeout") ?? "300");
  quick.retry = number(get("global.max.retry.count") ?? "3");
  quick.interval = number(get("global.health.check.interval") ?? "10");
}, 0);

async function saveQuick() {
  savingQuick.value = true;
  try {
    const entries = [
      ["global.default.strategy", quick.strategy, "string"],
      ["global.task.timeout", String(quick.timeout), "number"],
      ["global.max.retry.count", String(quick.retry), "number"],
      ["global.health.check.interval", String(quick.interval), "number"],
    ];
    data(await Service.batchSaveOrUpdateConfigsUsingPost(entries.map(([configKey, configValue, configType]) => ({ configKey, configValue, configType }))));
    await refresh();
    Message.success("配置已保存");
  } catch (error) {
    Message.error(String(error));
  } finally {
    savingQuick.value = false;
  }
}

function edit(config?: DistributedBalanceConfig) {
  editing.value = config ? { ...config } : { configKey: "", configType: "string", configValue: "" };
  visible.value = true;
}

async function save() {
  const config = await formRef.value?.validate();
  if (!config) return false;
  try {
    data(await (config.id ? Service.updateConfigUsingPost(config) : Service.addConfigUsingPost(config)));
    await refresh();
    return true;
  } catch (error) {
    Message.error(String(error));
    return false;
  }
}

async function remove(config: DistributedBalanceConfig) {
  try {
    data(await Service.deleteConfigUsingPost({ id: config.id }));
    await refresh();
  } catch (error) {
    Message.error(String(error));
  }
}
</script>

<style scoped>
.quick-fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.quick-fields :deep(.arco-form-item) { margin-bottom: 0; }
.quick-fields :deep(.arco-input-number) { width: 100%; }
@media (max-width: 1080px) { .quick-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) { .quick-fields { grid-template-columns: 1fr; } }
</style>
