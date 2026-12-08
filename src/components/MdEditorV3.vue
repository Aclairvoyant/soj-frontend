<template>
  <div class="soj-md-editor">
    <MdEditor
      v-model="localValue"
      :theme="themeStore.isDark ? 'dark' : 'light'"
      :show-code-row-number="true"
      @onChange="handleChange"
      @onUploadImg="onUploadImg"
    />
  </div>
</template>

<script setup lang="ts">
import "md-editor-v3/lib/style.css";
import { ref, watch } from "vue";
import { Message } from "@arco-design/web-vue";
import { MdEditor } from "md-editor-v3";
import { Service } from "../../generated";
import { useThemeStore } from "@/stores";

interface Props {
  modelValue?: string;
  value?: string;
  handleChange?: (v: string) => void;
}

interface Emits {
  (e: "update:modelValue", value: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();
const themeStore = useThemeStore();

const localValue = ref(props.modelValue ?? props.value ?? "");

watch(
  () => props.modelValue ?? props.value ?? "",
  (newVal) => {
    if (newVal !== localValue.value) {
      localValue.value = newVal;
    }
  }
);

const handleChange = (v: string) => {
  localValue.value = v;
  emit("update:modelValue", v);
  props.handleChange?.(v);
};

const onUploadImg = async (
  files: File[] | File,
  callback: (urls: string[]) => void
) => {
  const fileList = Array.isArray(files) ? files : [files];
  const uploadedUrls: string[] = [];

  for (const file of fileList) {
    try {
      const res = await Service.uploadUsingPost(file);
      if (res.code === 200 && res.data) {
        const imgUrlRes = await Service.getTempAccessUsingPost(res.data);
        if (imgUrlRes.data) {
          uploadedUrls.push(imgUrlRes.data);
        }
      } else {
        Message.error("图片上传失败");
      }
    } catch {
      Message.error("图片上传失败");
    }
  }

  if (uploadedUrls.length > 0) {
    Message.success("上传成功");
    callback(uploadedUrls);
  }
};
</script>

<style lang="less" scoped>
.soj-md-editor {
  width: 100%;

  :deep(.md-editor) {
    border-radius: var(--soj-radius-sm);
    border-color: var(--soj-border);
  }

  :deep(.md-editor-toolbar-item:last-child) {
    display: none;
  }
}
</style>
