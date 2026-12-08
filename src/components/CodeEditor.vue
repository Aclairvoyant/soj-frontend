<template>
  <div ref="codeEditorRef" class="soj-code-editor" />
</template>

<script setup lang="ts">
import "@/utils/monacoWorkers";
import * as monaco from "monaco-editor";
import { onMounted, onBeforeUnmount, ref, toRaw, watch } from "vue";
import { useThemeStore } from "@/stores";

interface Props {
  value?: string;
  language?: string;
  fontSize?: number;
  readOnly?: boolean;
  handleChange?: (v: string) => void;
}

const props = withDefaults(defineProps<Props>(), {
  value: "",
  language: "java",
  fontSize: 14,
  readOnly: false,
  handleChange: undefined,
});

const emit = defineEmits<{
  (e: "update:value", value: string): void;
  (e: "change", value: string): void;
  (e: "run"): void;
  (e: "submit"): void;
}>();

const themeStore = useThemeStore();
const codeEditorRef = ref<HTMLElement | null>(null);
const codeEditor = ref<monaco.editor.IStandaloneCodeEditor | null>(null);
let isSyncingFromProp = false;

const mapLanguage = (lang?: string): string => {
  const normalized = (lang || "java").trim().toLowerCase();
  const map: Record<string, string> = {
    cpp: "cpp",
    "c++": "cpp",
    cxx: "cpp",
    cc: "cpp",
    c: "c",
    java: "java",
    python: "python",
    python3: "python",
    py: "python",
    go: "go",
    golang: "go",
    js: "javascript",
    javascript: "javascript",
    ts: "typescript",
    typescript: "typescript",
  };
  return map[normalized] || normalized || "plaintext";
};

watch(
  () => props.value,
  (newVal) => {
    const editor = codeEditor.value ? toRaw(codeEditor.value) : null;
    if (!editor) return;
    const nextValue = newVal ?? "";
    const currentValue = editor.getValue();
    if (nextValue === currentValue) return;

    const model = editor.getModel();
    if (!model) return;

    isSyncingFromProp = true;
    try {
      const prevPosition = editor.getPosition();
      const prevScrollTop = editor.getScrollTop();
      model.setValue(nextValue);

      if (prevPosition) {
        const maxLine = model.getLineCount();
        const safeLine = Math.min(prevPosition.lineNumber, maxLine);
        const maxCol = model.getLineMaxColumn(safeLine);
        const safeCol = Math.min(prevPosition.column, maxCol);
        editor.setPosition({ lineNumber: safeLine, column: safeCol });
      }
      editor.setScrollTop(prevScrollTop);
    } finally {
      isSyncingFromProp = false;
    }
  }
);

watch(
  () => props.language,
  (newLang) => {
    const editor = codeEditor.value ? toRaw(codeEditor.value) : null;
    const model = editor?.getModel();
    if (model) {
      monaco.editor.setModelLanguage(model, mapLanguage(newLang));
    }
  }
);

watch(
  () => props.fontSize,
  (nextSize) => {
    const editor = codeEditor.value ? toRaw(codeEditor.value) : null;
    if (editor && nextSize) {
      editor.updateOptions({ fontSize: nextSize });
    }
  }
);

watch(
  () => props.readOnly,
  (nextReadOnly) => {
    const editor = codeEditor.value ? toRaw(codeEditor.value) : null;
    if (editor) {
      editor.updateOptions({ readOnly: Boolean(nextReadOnly) });
    }
  }
);

watch(
  () => themeStore.isDark,
  (isDark) => {
    monaco.editor.setTheme(isDark ? "vs-dark" : "vs");
  }
);

onMounted(() => {
  if (!codeEditorRef.value) return;

  const editor = monaco.editor.create(codeEditorRef.value, {
    value: props.value ?? "",
    language: mapLanguage(props.language),
    theme: themeStore.isDark ? "vs-dark" : "vs",
    automaticLayout: true,
    colorDecorators: true,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    readOnly: props.readOnly,
    tabSize: 4,
    insertSpaces: true,
    fontSize: props.fontSize,
    lineHeight: 22,
    fontFamily: "'JetBrains Mono', 'Fira Code', Menlo, monospace",
    fontLigatures: true,
    padding: { top: 12, bottom: 12 },
    renderLineHighlight: "line",
    smoothScrolling: true,
    cursorBlinking: "smooth",
    bracketPairColorization: { enabled: true },
  });

  codeEditor.value = editor;

  editor.onDidChangeModelContent(() => {
    if (isSyncingFromProp) return;
    const val = editor.getValue();
    props.handleChange?.(val);
    emit("update:value", val);
    emit("change", val);
  });

  // Ctrl/Cmd + Enter -> run self test
  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
    emit("run");
  });

  // Ctrl/Cmd + Shift + Enter -> submit code
  editor.addCommand(
    monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
    () => {
      emit("submit");
    }
  );
});

onBeforeUnmount(() => {
  if (codeEditor.value) {
    toRaw(codeEditor.value).dispose();
    codeEditor.value = null;
  }
});
</script>

<style scoped>
.soj-code-editor {
  width: 100%;
  height: 100%;
  min-height: 240px;
}
</style>
