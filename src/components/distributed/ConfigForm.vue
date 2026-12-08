<template>
  <a-form ref="formRef" class="config-form" :model="form" :rules="rules" layout="vertical">
    <a-form-item label="配置键" field="configKey">
      <a-input v-model="form.configKey" input-class="font-mono" placeholder="如 global.default.strategy" :disabled="formMode === 'edit'" />
    </a-form-item>
    <a-form-item label="数据类型" field="configType">
      <a-select v-model="form.configType">
        <a-option v-for="type in types" :key="type" :value="type"><span :title="type">{{ configTypeMeta[type].label }}</span></a-option>
      </a-select>
    </a-form-item>
    <a-form-item label="配置值" field="configValue">
      <a-select v-if="form.configType === 'boolean'" v-model="form.configValue" placeholder="选择布尔值">
        <a-option value="true"><code class="font-mono">true</code></a-option>
        <a-option value="false"><code class="font-mono">false</code></a-option>
      </a-select>
      <a-textarea v-else v-model="form.configValue" class="config-value-input" :auto-size="{ minRows: 2, maxRows: 8 }" placeholder="输入配置值" />
      <template v-if="formatTip" #extra><span class="dist-form-tip">{{ formatTip }}</span></template>
    </a-form-item>
    <a-form-item label="描述">
      <a-input v-model="form.description" placeholder="填写用途或适用范围" />
    </a-form-item>
  </a-form>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { Message } from "@arco-design/web-vue";
import type { FormInstance, FieldRule } from "@arco-design/web-vue";
import type { DistributedBalanceConfig } from "../../../generated";
import { configTypeMeta } from "@/utils/distributed";

const props = defineProps<{ formData: Partial<DistributedBalanceConfig>; formMode: "add" | "edit" }>();
const emit = defineEmits<{ submit: [config: DistributedBalanceConfig] }>();
const form = reactive<DistributedBalanceConfig>({});
const formRef = ref<FormInstance>();
const types = ["string", "number", "boolean", "json", "task_queue"];
const tips: Record<string, string> = {
  boolean: "仅支持 true 或 false。",
  json: "输入合法 JSON，例如对象或数组。",
  number: "输入有效数值，可包含小数。",
};
const formatTip = computed(() => tips[form.configType ?? ""]);

const rules: Record<string, FieldRule[]> = {
  configKey: [{ required: true, message: "请输入配置键" }],
  configType: [{ required: true, message: "请选择数据类型" }],
  configValue: [{ required: true, message: "请输入配置值" }],
};

watch(() => props.formData, (value) => {
  for (const key of Object.keys(form)) delete form[key as keyof DistributedBalanceConfig];
  Object.assign(form, { configKey: "", configType: "string", configValue: "", description: "" }, value);
  formRef.value?.clearValidate();
}, { immediate: true, deep: true });

const validate = async () => {
  if (!formRef.value || await formRef.value.validate()) return null;
  try {
    if (form.configType === "json") JSON.parse(form.configValue || "");
    if (form.configType === "number" && !Number.isFinite(Number(form.configValue))) throw new Error("请输入有效数字");
    if (form.configType === "boolean" && !["true", "false"].includes(form.configValue || "")) throw new Error("布尔值须为 true 或 false");
    return { ...form };
  } catch (error) {
    Message.error(error instanceof Error ? error.message : "配置格式无效");
    return null;
  }
};

async function submitForm() {
  const value = await validate();
  if (value) emit("submit", value);
}

defineExpose({ validate, submitForm });
</script>

<style scoped>
.config-form :deep(.config-value-input textarea) {
  font-family: var(--soj-font-mono);
  font-variant-numeric: tabular-nums;
}
</style>
