<template>
  <div class="soj-md-viewer">
    <MdPreview
      :id="previewId"
      :modelValue="content"
      :theme="themeStore.isDark ? 'dark' : 'light'"
      :show-code-row-number="true"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { MdPreview } from "md-editor-v3";
import "md-editor-v3/lib/preview.css";
import { useThemeStore } from "@/stores";

interface Props {
  modelValue?: string;
  value?: string;
}

const props = defineProps<Props>();
const themeStore = useThemeStore();

const previewId = `soj-md-preview-${++viewerSeq}`;
const content = computed(() => props.modelValue ?? props.value ?? "");
</script>

<script lang="ts">
let viewerSeq = 0;
</script>

<style lang="less" scoped>
.soj-md-viewer {
  width: 100%;

  :deep(.md-editor) {
    background-color: transparent;
    --md-bk-color: transparent;
    --md-color: var(--soj-ink-primary);
  }

  :deep(.md-editor-preview-wrapper) {
    padding: 0;
  }

  :deep(.md-editor-preview) {
    font-family: var(--soj-font-sans);
    font-size: 14px;
    line-height: 1.75;
    color: var(--soj-ink-primary);
    word-break: break-word;

    code {
      font-family: var(--soj-font-mono);
    }

    pre {
      border-radius: var(--soj-radius-sm);
    }

    table {
      border-color: var(--soj-border);
    }
  }
}
</style>
