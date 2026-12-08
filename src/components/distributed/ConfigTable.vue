<template>
  <a-table class="config-table" :data="configs" :loading="loading" :pagination="false" :bordered="false"
    row-key="id" :scroll="{ x: 1240 }">
    <template #columns>
      <a-table-column title="配置键" data-index="configKey" :width="240">
        <template #cell="{ record }">
          <div class="config-key-cell">
            <span class="config-key font-mono" :title="record.configKey">{{ record.configKey }}</span>
            <a-button v-if="record.configKey" class="copy-key" type="text" size="mini"
              :aria-label="`复制配置键 ${record.configKey}`" title="复制配置键" @click="copyKey(record.configKey)">
              <template #icon><icon-copy /></template>
            </a-button>
          </div>
        </template>
      </a-table-column>

      <a-table-column title="配置类型" data-index="configType" :width="110">
        <template #cell="{ record }">
          <span class="dist-pill" :class="`dist-tone-${configTypeMeta[record.configType]?.tone ?? 'muted'}`" :title="record.configType">
            {{ configTypeMeta[record.configType]?.label ?? record.configType ?? '—' }}
          </span>
        </template>
      </a-table-column>

      <a-table-column title="配置值" data-index="configValue" :width="205">
        <template #cell="{ record }">
          <span v-if="record.configType === 'boolean' && (record.configValue === 'true' || record.configValue === 'false')" class="boolean-value font-mono">
            <span class="dist-pill-dot" :class="{ 'boolean-true': record.configValue === 'true' }" />{{ record.configValue }}
          </span>
          <a-tooltip v-else-if="record.configValue && (record.configType === 'json' || record.configValue.length > 24)" :content="record.configValue">
            <span class="dist-mono-chip config-value-preview font-mono tabular-nums">{{ record.configValue }}</span>
          </a-tooltip>
          <span v-else class="font-mono tabular-nums">{{ record.configValue || '—' }}</span>
        </template>
      </a-table-column>

      <a-table-column title="描述" data-index="description" :width="215" ellipsis tooltip>
        <template #cell="{ record }"><span>{{ record.description || '—' }}</span></template>
      </a-table-column>
      <a-table-column title="创建时间" data-index="createTime" :width="175">
        <template #cell="{ record }"><span class="tabular-nums dist-muted">{{ dateTime(record.createTime) }}</span></template>
      </a-table-column>
      <a-table-column title="更新时间" data-index="updateTime" :width="175">
        <template #cell="{ record }"><span class="tabular-nums dist-muted">{{ dateTime(record.updateTime) }}</span></template>
      </a-table-column>

      <a-table-column title="操作" :width="120" fixed="right">
        <template #cell="{ record }">
          <a-space :size="4">
            <a-button type="text" size="small" @click="emit('edit', record)">编辑</a-button>
            <a-popconfirm content="确定删除此配置吗？" @ok="emit('delete', record)">
              <a-button type="text" size="small" status="danger">删除</a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </a-table-column>
    </template>
    <template #empty><a-empty description="暂无配置数据" /></template>
  </a-table>
</template>

<script setup lang="ts">
import { Message } from "@arco-design/web-vue";
import type { DistributedBalanceConfig } from "../../../generated";
import { configTypeMeta, dateTime } from "@/utils/distributed";

defineProps<{ configs: DistributedBalanceConfig[]; loading: boolean }>();
const emit = defineEmits<{
  edit: [config: DistributedBalanceConfig];
  delete: [config: DistributedBalanceConfig];
}>();

async function copyKey(key: string) {
  try {
    await navigator.clipboard.writeText(key);
    Message.success("已复制配置键");
  } catch {
    Message.error("复制失败，可手动选择配置键复制");
  }
}
</script>

<style scoped>
.config-key-cell { display: flex; align-items: center; gap: 4px; min-width: 0; }
.config-key { min-width: 0; overflow-wrap: anywhere; }
.copy-key { flex: none; opacity: 0.55; }
.config-key-cell:hover .copy-key, .copy-key:focus-visible { opacity: 1; }
.boolean-value { display: inline-flex; align-items: center; gap: 6px; }
.boolean-value .dist-pill-dot { color: var(--soj-pending); }
.boolean-value .boolean-true { color: var(--soj-ac); }
.config-value-preview { display: inline-block; box-sizing: border-box; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
