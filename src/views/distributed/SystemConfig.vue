<template>
  <div class="dist-page">
    <header class="dist-page-header">
      <div class="dist-header-main">
        <div class="dist-title-row">
          <h1 class="dist-page-title">系统参数配置</h1>
          <span class="dist-count-badge tabular-nums">共 {{ configs.length }} 项</span>
        </div>
        <p class="dist-page-subtitle">按键名前缀自动分组管理，保存后立即生效</p>
      </div>
      <div class="dist-header-actions">
        <a-button :loading="loading" @click="refresh"><template #icon><icon-refresh /></template>刷新</a-button>
        <a-button :loading="importing" @click="fileInput?.click()"><template #icon><icon-upload /></template>导入 JSON</a-button>
        <a-button @click="exportConfigs"><template #icon><icon-download /></template>导出 JSON</a-button>
        <a-button type="primary" @click="edit()"><template #icon><icon-plus /></template>新增配置</a-button>
      </div>
    </header>

    <input ref="fileInput" type="file" accept="application/json,.json" hidden @change="importConfigs" />
    <a-alert v-if="error" type="error" show-icon>{{ error }}</a-alert>

    <section class="soj-surface dist-panel dist-table-shell" aria-label="系统配置列表">
      <div class="dist-toolbar">
        <a-input v-model="search" class="config-search" allow-clear placeholder="搜索当前分组的键、值或描述">
          <template #prefix><icon-search /></template>
        </a-input>
      </div>

      <a-tabs v-if="groups.length" v-model:active-key="group">
        <a-tab-pane v-for="key in groups" :key="key">
          <template #title>
            <span :title="key">{{ configGroupLabel(key) }}<span class="dist-tabs-count tabular-nums">{{ groupedConfigs.get(key)?.length }}</span></span>
          </template>
          <ConfigTable v-if="group === key" :configs="visibleConfigs" :loading="loading" @edit="edit" @delete="remove" />
        </a-tab-pane>
      </a-tabs>
      <ConfigTable v-else :configs="[]" :loading="loading" @edit="edit" @delete="remove" />
    </section>

    <a-modal v-model:visible="visible" :title="editing.id ? '编辑配置' : '新增配置'" modal-class="dist-modal"
      ok-text="保存配置" @before-ok="save">
      <ConfigForm ref="formRef" :form-data="editing" :form-mode="editing.id ? 'edit' : 'add'" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Message } from "@arco-design/web-vue";
import { Service } from "../../../generated/services/Service";
import type { DistributedBalanceConfig } from "../../../generated";
import ConfigForm from "@/components/distributed/ConfigForm.vue";
import ConfigTable from "@/components/distributed/ConfigTable.vue";
import { allConfigs, configGroup, configGroupLabel, data, downloadJson, useRefresh } from "@/utils/distributed";

const route = useRoute();
const configs = ref<DistributedBalanceConfig[]>([]);
const editing = ref<DistributedBalanceConfig>({});
const group = ref(String(route.query.group || "global"));
const visible = ref(false);
const fileInput = ref<HTMLInputElement>();
const formRef = ref<InstanceType<typeof ConfigForm>>();
const search = ref("");
const importing = ref(false);

const groupedConfigs = computed(() => {
  const result = new Map<string, DistributedBalanceConfig[]>();
  for (const config of configs.value) {
    const key = configGroup(config.configKey);
    const items = result.get(key);
    if (items) items.push(config);
    else result.set(key, [config]);
  }
  return result;
});
const groups = computed(() => [...groupedConfigs.value.keys()].sort());
const visibleConfigs = computed(() => {
  const rows = groupedConfigs.value.get(group.value) ?? [];
  const query = search.value.trim().toLowerCase();
  return query
    ? rows.filter((config) => [config.configKey, config.configValue, config.description].some((text) => text?.toLowerCase().includes(query)))
    : rows;
});

watch(groups, (keys) => {
  if (keys.length && !keys.includes(group.value)) group.value = keys[0];
});
watch(() => route.query.group, (key) => {
  if (typeof key === "string" && groups.value.includes(key)) group.value = key;
});

const { loading, error, refresh } = useRefresh(async () => {
  configs.value = await allConfigs();
}, 0);

function edit(config?: DistributedBalanceConfig) {
  editing.value = config ? { ...config } : { configType: "string", configKey: `${group.value}.`, configValue: "" };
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

function exportConfigs() {
  const rows = configs.value.map(({ configKey, configType, configValue, description }) => ({ configKey, configType, configValue, description }));
  downloadJson(rows, "distributed-config.json");
}

async function importConfigs(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  importing.value = true;
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error("文件不能超过 10 MB");
    const rows: unknown = JSON.parse(await file.text());
    if (!Array.isArray(rows) || !rows.length || rows.some((config) =>
      !config || typeof config.configKey !== "string" || typeof config.configType !== "string" || typeof config.configValue !== "string",
    )) {
      throw new Error("请导入配置数组，包含 configKey、configType、configValue");
    }
    const configsToSave: DistributedBalanceConfig[] = rows.map(({ configKey, configType, configValue, description }) =>
      ({ configKey, configType, configValue, description }),
    );
    data(await Service.batchSaveOrUpdateConfigsUsingPost(configsToSave));
    await refresh();
    Message.success("配置导入成功");
  } catch (error) {
    Message.error(String(error));
  } finally {
    input.value = "";
    importing.value = false;
  }
}
</script>

<style scoped>
.config-search { width: min(340px, 100%); }
</style>
