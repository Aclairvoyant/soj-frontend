<template>
  <a-form ref="formRef" class="node-edit-form" :model="formData" :rules="rules" layout="vertical">
    <h3 class="dist-subheading">连接标识</h3>
    <div class="paired">
      <a-form-item label="节点ID" field="nodeId">
        <a-input v-model="formData.nodeId" input-class="font-mono" placeholder="如 judge-node-01" :disabled="isEdit" />
      </a-form-item>
      <a-form-item label="节点名称" field="nodeName">
        <a-input v-model="formData.nodeName" placeholder="如 主判题节点" />
      </a-form-item>
    </div>
    <div class="paired address-fields">
      <a-form-item label="IP / 主机名" field="ipAddress">
        <a-input v-model="formData.ipAddress" input-class="font-mono" placeholder="如 127.0.0.1 或 soj-sandbox-1" :disabled="isEdit" />
      </a-form-item>
      <a-form-item label="端口" field="port">
        <a-input-number v-model="formData.port" class="tabular-nums" placeholder="如 8090" :min="1" :max="65535" :disabled="isEdit" />
      </a-form-item>
    </div>

    <h3 class="dist-subheading capability-title">调度能力</h3>
    <a-form-item label="支持语言" field="supportedLanguages">
      <a-select v-model="formData.supportedLanguages" multiple placeholder="选择可运行的语言">
        <a-option v-for="lang in languages" :key="lang" :value="lang">{{ lang }}</a-option>
      </a-select>
    </a-form-item>
    <div class="paired">
      <a-form-item label="最大并发任务" field="maxConcurrentTasks">
        <a-input-number v-model="formData.maxConcurrentTasks" class="tabular-nums" placeholder="如 50" :min="1" :max="1000" />
      </a-form-item>
      <a-form-item label="权重" field="weight">
        <a-input-number v-model="formData.weight" class="tabular-nums" placeholder="如 100" :min="1" :max="1000" />
      </a-form-item>
    </div>
    <a-form-item label="标签">
      <a-input-tag v-model="formData.tags" placeholder="输入后按回车添加标签" />
    </a-form-item>
    <a-form-item label="描述">
      <a-textarea v-model="formData.description" placeholder="填写节点用途或部署说明" :max-length="500" />
    </a-form-item>
  </a-form>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import type { FormInstance, FieldRule } from "@arco-design/web-vue";
import type { JudgeNodeVO, NodeRegisterRequest } from "../../../generated";

const props = withDefaults(defineProps<{ node?: JudgeNodeVO | null; isEdit?: boolean }>(), {
  isEdit: false,
  node: null,
});

const defaults = () => ({
  nodeId: "",
  nodeName: "",
  ipAddress: "",
  port: 8090,
  maxConcurrentTasks: 50,
  weight: 100,
  supportedLanguages: ["java", "cpp", "c", "python", "go"],
  tags: [] as string[],
  description: "",
});
const formData = reactive(defaults());
const formRef = ref<FormInstance>();
const languages = ["java", "cpp", "c", "python", "go"];

const rules: Record<string, FieldRule[]> = {
  nodeId: [{ required: true, message: "请输入节点ID" }],
  nodeName: [{ required: true, message: "请输入节点名称" }],
  ipAddress: [{ required: true, message: "请输入IP或主机名" }],
  port: [{ required: true, type: "number", min: 1, max: 65535, message: "端口必须为1至65535" }],
  supportedLanguages: [{ required: true, type: "array", minLength: 1, message: "至少选择一种语言" }],
  maxConcurrentTasks: [{ required: true, type: "number", min: 1, max: 1000, message: "并发数必须为1至1000" }],
  weight: [{ required: true, type: "number", min: 1, max: 1000, message: "权重必须为1至1000" }],
};

watch(() => [props.node, props.isEdit], () => {
  Object.assign(formData, defaults());
  if (props.node) {
    for (const key of Object.keys(formData) as (keyof typeof formData)[]) {
      const value = props.node[key];
      if (value != null) Object.assign(formData, { [key]: Array.isArray(value) ? [...value] : value });
    }
  }
  formRef.value?.clearValidate();
}, { immediate: true });

const validate = async (): Promise<NodeRegisterRequest | null> => {
  if (!formRef.value) return null;
  const errors = await formRef.value.validate();
  return errors ? null : { ...formData, tags: [...formData.tags], supportedLanguages: [...formData.supportedLanguages] };
};

defineExpose({ validate, resetFields: () => formRef.value?.resetFields() });
</script>

<style scoped>
.paired { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.address-fields { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
.capability-title { padding-top: 12px; border-top: 1px solid var(--soj-border); }
.node-edit-form :deep(.arco-input-number) { width: 100%; }
@media (max-width: 460px) { .paired { grid-template-columns: 1fr; gap: 0; } }
</style>
