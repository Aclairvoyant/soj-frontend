<template>
  <div class="ide-workspace" :class="{ 'is-fullscreen': isEditorFullscreen }">
    <!-- Compact 44px Problem Toolbar -->
    <div v-show="!isEditorFullscreen" class="problem-topbar">
      <div class="topbar-left">
        <router-link to="/questions" class="back-link">
          <icon-left />
          <span>题库</span>
        </router-link>
        <span class="topbar-divider" />
        <span v-if="question?.id" class="problem-id font-mono">
          #{{ question.id }}
        </span>
        <h1 class="problem-title" :title="question?.title || '加载中...'">
          {{ question?.title || (questionLoading ? "加载题目中..." : "未找到题目信息") }}
        </h1>
        <span
          v-if="difficultyTag"
          class="difficulty-pill"
          :class="difficultyClass"
        >
          {{ difficultyTag }}
        </span>
      </div>

      <div class="topbar-right">
        <div v-if="question?.judgeConfig" class="limit-chips tabular-nums">
          <span class="limit-chip">
            <icon-clock-circle />
            {{ question.judgeConfig.timeLimit ?? 1000 }} ms
          </span>
          <span class="limit-chip">
            <icon-storage />
            {{ (question.judgeConfig.memoryLimit ?? 262144) / 1024 }} MB
          </span>
          <span
            v-if="question.judgeConfig.stackLimit"
            class="limit-chip hide-sm"
          >
            <icon-layers />
            {{ question.judgeConfig.stackLimit / 1024 }} MB
          </span>
        </div>
        <span v-if="draftSavedAt" class="draft-status tabular-nums hide-sm">
          <icon-check-circle />
          已保存
        </span>
      </div>
    </div>

    <!-- Main Draggable Split Workspace -->
    <div ref="splitContainerRef" class="split-workspace">
      <!-- Left Pane: Problem Description / Comments / Answer / Submissions -->
      <section
        v-show="!isEditorFullscreen"
        class="pane pane-left"
        :class="{ 'beside-side-console': consoleDock === 'right' && consoleOpen }"
        :style="leftPaneStyle"
      >
        <div class="pane-tabs" role="tablist">
          <button
            v-for="tab in leftTabs"
            :key="tab.key"
            type="button"
            role="tab"
            class="pane-tab"
            :class="{ active: activeTab === tab.key }"
            @click="switchTab(tab.key)"
          >
            <component :is="tab.icon" class="tab-icon" />
            <span>{{ tab.label }}</span>
            <span
              v-if="tab.key === 'record' && records.length > 0"
              class="tab-count tabular-nums"
            >
              {{ records.length }}
            </span>
          </button>
        </div>

        <div class="pane-scroll">
          <!-- Problem Description -->
          <div v-if="activeTab === 'question'" class="pane-body">
            <div v-if="questionLoading" class="center-state">
              <a-spin />
            </div>
            <template v-else-if="question">
              <div v-if="nonDifficultyTags.length" class="tag-row">
                <span
                  v-for="(tag, idx) in nonDifficultyTags"
                  :key="idx"
                  class="topic-tag"
                >
                  {{ tag }}
                </span>
              </div>
              <div class="markdown-wrap">
                <MdViewerV3 :modelValue="question.content || '暂无题目描述'" />
              </div>
            </template>
            <div v-else class="center-state">
              <a-empty description="未找到题目信息" />
            </div>
          </div>

          <!-- Comments -->
          <div v-else-if="activeTab === 'comment'" class="pane-body">
            <QuestionComment
              v-if="question?.id"
              :questionId="question.id"
            />
            <div v-else class="center-state">
              <a-spin />
            </div>
          </div>

          <!-- Reference Answer -->
          <div v-else-if="activeTab === 'answer'" class="pane-body">
            <div v-if="tabLoading" class="center-state">
              <a-spin />
            </div>
            <div v-else-if="answer" class="markdown-wrap">
              <MdViewerV3 :modelValue="answer" />
            </div>
            <div v-else class="center-state">
              <a-empty description="暂无参考答案" />
            </div>
          </div>

          <!-- Submission Records -->
          <div v-else-if="activeTab === 'record'" class="pane-body">
            <div class="records-toolbar">
              <span class="records-heading">本题提交记录</span>
              <a-button
                type="text"
                size="mini"
                :loading="tabLoading"
                @click="loadSubmissions(true)"
              >
                <template #icon><icon-refresh /></template>
                刷新
              </a-button>
            </div>

            <a-table
              :data="records"
              :pagination="false"
              :loading="tabLoading"
              size="small"
              class="records-table"
            >
              <template #columns>
                <a-table-column title="结果" :width="126">
                  <template #cell="{ record }">
                    <span
                      class="soj-verdict-pill"
                      :class="getVerdictMeta(record).className"
                    >
                      {{ getVerdictMeta(record).label }}
                    </span>
                  </template>
                </a-table-column>
                <a-table-column title="语言" :width="80">
                  <template #cell="{ record }">
                    <span class="lang-text font-mono">
                      {{ formatLanguage(record.language) }}
                    </span>
                  </template>
                </a-table-column>
                <a-table-column title="耗时 / 内存" :width="120">
                  <template #cell="{ record }">
                    <span class="metric-text tabular-nums font-mono">
                      {{ formatMetrics(record) }}
                    </span>
                  </template>
                </a-table-column>
                <a-table-column title="提交时间" :width="138">
                  <template #cell="{ record }">
                    <span class="time-text tabular-nums">
                      {{ dayjs(record.createTime).format("MM-DD HH:mm:ss") }}
                    </span>
                  </template>
                </a-table-column>
                <a-table-column title="详情" :width="72" align="right">
                  <template #cell="{ record }">
                    <a-button
                      type="text"
                      size="mini"
                      @click="openRecordDrawer(record)"
                    >
                      查看
                    </a-button>
                  </template>
                </a-table-column>
              </template>
            </a-table>
          </div>
        </div>
      </section>

      <!-- Interactive Pointer Drag Handle -->
      <div
        v-show="!isEditorFullscreen"
        class="split-handle"
        :class="{ dragging: isDragging }"
        role="separator"
        aria-orientation="vertical"
        aria-label="调整题目与代码区域宽度"
        @pointerdown="startResize"
      >
        <div class="handle-grip" />
      </div>

      <!-- Right Pane: Monaco Code Editor + Console + Action Footer -->
      <section class="pane pane-right">
        <!-- Editor Top Bar -->
        <div class="editor-topbar">
          <div class="editor-topbar-left">
            <a-select
              :model-value="form.language"
              size="small"
              class="lang-select"
              @change="handleLanguageChange"
            >
              <a-option value="java">Java</a-option>
              <a-option value="cpp">C++</a-option>
              <a-option value="c">C</a-option>
              <a-option value="python">Python</a-option>
              <a-option value="go">Go</a-option>
            </a-select>
          </div>

          <div class="editor-topbar-right">
            <!-- Font Size Stepper -->
            <div class="font-stepper" title="调整字号">
              <button
                type="button"
                class="stepper-btn"
                :disabled="fontSize <= 12"
                aria-label="减小字号"
                @click="decreaseFontSize"
              >
                <icon-minus />
              </button>
              <span class="stepper-value tabular-nums font-mono">
                {{ fontSize }}px
              </span>
              <button
                type="button"
                class="stepper-btn"
                :disabled="fontSize >= 18"
                aria-label="增大字号"
                @click="increaseFontSize"
              >
                <icon-plus />
              </button>
            </div>

            <!-- Reset Code -->
            <a-popconfirm
              content="确定将当前代码重置为默认模板吗？"
              ok-text="重置"
              cancel-text="取消"
              position="br"
              @ok="resetToTemplate"
            >
              <a-tooltip content="重置为默认模板">
                <button type="button" class="tool-icon-btn" aria-label="重置代码">
                  <icon-undo />
                </button>
              </a-tooltip>
            </a-popconfirm>

            <!-- Fullscreen Toggle -->
            <a-tooltip :content="isEditorFullscreen ? '退出全屏' : '全屏编辑'">
              <button
                type="button"
                class="tool-icon-btn"
                :aria-label="isEditorFullscreen ? '退出全屏' : '全屏编辑'"
                @click="isEditorFullscreen = !isEditorFullscreen"
              >
                <icon-fullscreen-exit v-if="isEditorFullscreen" />
                <icon-fullscreen v-else />
              </button>
            </a-tooltip>
          </div>
        </div>

        <!-- Inline Verdict Banner (after submission / polling) -->
        <div
          v-if="latestVerdict"
          class="verdict-banner"
          :class="latestVerdict.className"
        >
          <div class="banner-left">
            <a-spin v-if="latestVerdict.isPending" :size="14" />
            <component
              v-else
              :is="latestVerdict.icon"
              class="banner-icon"
            />
            <span class="banner-title">{{ latestVerdict.label }}</span>
            <span
              v-if="latestVerdict.metrics"
              class="banner-metrics tabular-nums font-mono"
            >
              {{ latestVerdict.metrics }}
            </span>
          </div>
          <div class="banner-right">
            <a-button
              v-if="latestSubmissionRecord"
              type="text"
              size="mini"
              @click="openRecordDrawer(latestSubmissionRecord)"
            >
              查看详情
            </a-button>
            <button
              type="button"
              class="banner-close"
              aria-label="关闭提示"
              @click="dismissVerdictBanner"
            >
              <icon-close />
            </button>
          </div>
        </div>

        <QuestionEditorDock
          v-model:position="consoleDock"
          v-model:open="consoleOpen"
          @reset="resetLayout"
        >
          <template #editor>
          <CodeEditor
            :value="form.code"
            :read-only="!question?.id"
            :language="form.language"
            :font-size="fontSize"
            :handle-change="changeCode"
            @run="runSelfTest"
            @submit="doSubmit"
          />
          </template>
          <template #tabs>
            <div class="console-tabs" @click.stop>
              <button
                type="button"
                class="console-tab"
                :class="{ active: consoleTab === 'testcase' }"
                @click="
                  consoleTab = 'testcase';
                  consoleOpen = true;
                "
              >
                自测用例
              </button>
              <button
                type="button"
                class="console-tab"
                :class="{ active: consoleTab === 'result' }"
                @click="
                  consoleTab = 'result';
                  consoleOpen = true;
                "
              >
                运行结果
                <span
                  v-if="testRunState !== 'idle'"
                  class="result-dot"
                  :class="testRunState"
                />
              </button>
            </div>
          </template>
            <!-- Test Case Tab -->
            <div v-if="consoleTab === 'testcase'" class="testcase-grid">
              <div class="io-field">
                <label class="io-label">测试输入 (stdin)</label>
                <a-textarea
                  v-model="selfTestForm.input"
                  placeholder="输入测试数据..."
                  :auto-size="{ minRows: 4, maxRows: 5 }"
                  class="io-textarea font-mono"
                />
              </div>
              <div class="io-field">
                <label class="io-label">预期输出（可选）</label>
                <a-textarea
                  v-model="selfTestForm.expectedOutput"
                  placeholder="输入预期输出以自动比对..."
                  :auto-size="{ minRows: 4, maxRows: 5 }"
                  class="io-textarea font-mono"
                />
              </div>
            </div>

            <!-- Run Result Tab -->
            <div v-else class="result-panel">
              <div v-if="testing" class="result-loading">
                <a-spin :size="16" />
                <span>正在沙箱中运行自测...</span>
              </div>
              <template v-else-if="testResult !== null">
                <div class="result-status-bar">
                  <span
                    v-if="testRunState === 'pass'"
                    class="soj-verdict-pill soj-verdict-ac"
                  >
                    <icon-check-circle-fill /> 输出与预期一致
                  </span>
                  <span
                    v-else-if="testRunState === 'mismatch'"
                    class="soj-verdict-pill soj-verdict-wa"
                  >
                    <icon-close-circle-fill /> 输出与预期不一致
                  </span>
                  <span
                    v-else-if="testRunState === 'error'"
                    class="soj-verdict-pill soj-verdict-re"
                  >
                    <icon-exclamation-circle-fill /> 运行出错
                  </span>
                  <span v-else class="soj-verdict-pill soj-verdict-ce">
                    运行完成
                  </span>
                </div>
                <pre class="result-output font-mono">{{ testResult || "(无标准输出)" }}</pre>
              </template>
              <div v-else class="result-empty">
                点击「运行自测」或按下 <kbd>Ctrl/⌘ + Enter</kbd> 查看运行结果
              </div>
            </div>
        </QuestionEditorDock>

        <!-- Compact Footer Action Bar (Single Source of Actions) -->
        <div class="editor-footer">
          <div class="footer-left">
            <button
              type="button"
              class="console-pill-btn"
              @click="consoleOpen = !consoleOpen"
            >
              <icon-code-block />
              <span>控制台</span>
              <icon-down v-if="consoleOpen" />
              <icon-up v-else />
            </button>
            <span class="shortcut-hint hide-sm">
              <kbd>Ctrl+Enter</kbd> 自测 · <kbd>Ctrl+Shift+Enter</kbd> 提交
            </span>
          </div>

          <div class="footer-right">
            <a-button
              size="small"
              :loading="testing"
              :disabled="!question?.id"
              @click="runSelfTest"
            >
              <template #icon><icon-play-arrow /></template>
              运行自测
            </a-button>
            <a-button
              type="primary"
              size="small"
              :loading="submitting"
              :disabled="!question?.id"
              @click="doSubmit"
            >
              <template #icon><icon-send /></template>
              提交代码
            </a-button>
          </div>
        </div>
      </section>
    </div>

    <!-- Submission Record Detail Drawer (keeps CodeEditor mounted!) -->
    <a-drawer
      v-model:visible="recordDrawerVisible"
      title="提交详情"
      :width="560"
      :footer="false"
      unmount-on-close
    >
      <RecordDetail
        v-if="selectedRecord"
        :record-content="selectedRecord"
        :close-record="() => (recordDrawerVisible = false)"
      />
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import message from "@arco-design/web-vue/es/message";
import {
  IconBook,
  IconCheckCircle,
  IconCheckCircleFill,
  IconClockCircle,
  IconClose,
  IconCloseCircleFill,
  IconCodeBlock,
  IconExclamationCircleFill,
  IconFile,
  IconFullscreen,
  IconFullscreenExit,
  IconHistory,
  IconInfoCircleFill,
  IconLayers,
  IconLeft,
  IconMessage,
  IconMinus,
  IconPlayArrow,
  IconPlus,
  IconRefresh,
  IconSend,
  IconStorage,
  IconSync,
  IconUndo,
} from "@arco-design/web-vue/es/icon";
import CodeEditor from "@/components/CodeEditor.vue";
import QuestionEditorDock from "./QuestionEditorDock.vue";
import MdViewerV3 from "@/components/MdViewerV3.vue";
import QuestionComment from "@/components/QuestionComment.vue";
import RecordDetail from "@/components/RecordDetail.vue";
import dayjs from "@/utils/dayjs";
import { useUserStore } from "@/stores";
import {
  Service,
  type QuestionSubmitAddRequest,
  type QuestionSubmitVO,
  type QuestionVO,
} from "../../../generated";

interface Props {
  id: string;
}

const props = withDefaults(defineProps<Props>(), {
  id: "",
});

const userStore = useUserStore();

// Data State
const question = ref<QuestionVO>();
let questionVersion = 0;
let verdictVersion = 0;
const records = ref<QuestionSubmitVO[]>([]);
const answer = ref<string>("");
const selectedRecord = ref<QuestionSubmitVO | null>(null);
const recordDrawerVisible = ref(false);

// UI State
const questionLoading = ref(false);
const tabLoading = ref(false);
const submitting = ref(false);
const testing = ref(false);
const activeTab = ref<"question" | "comment" | "answer" | "record">("question");
const isEditorFullscreen = ref(false);
const fontSize = ref(14);
const layoutKey = "soj_question_workspace_layout";
const defaultLayout = { width: 46, dock: "bottom" as "bottom" | "right", open: false };
function readLayout(): typeof defaultLayout {
  try {
    const saved = JSON.parse(localStorage.getItem(layoutKey) || "null");
    return {
      width: Number.isFinite(saved?.width) ? Math.min(72, Math.max(28, saved.width)) : defaultLayout.width,
      dock: saved?.dock === "right" ? "right" : "bottom",
      open: saved?.open === true,
    };
  } catch {
    return defaultLayout;
  }
}
const savedLayout = readLayout();
const consoleOpen = ref(savedLayout.open);
const consoleDock = ref(savedLayout.dock);
const consoleTab = ref<"testcase" | "result">("testcase");
const draftSavedAt = ref<number | null>(null);

// Split Pane State (28% - 72%, default 46%)
const splitContainerRef = ref<HTMLElement | null>(null);
const leftPaneWidth = ref(savedLayout.width);
const isDragging = ref(false);

const leftPaneStyle = computed(() => ({
  width: `${leftPaneWidth.value}%`,
}));

function saveLayout() {
  try {
    localStorage.setItem(layoutKey, JSON.stringify({
      width: leftPaneWidth.value, dock: consoleDock.value, open: consoleOpen.value,
    }));
  } catch {
    // The layout still works when browser storage is unavailable.
  }
}
watch([consoleDock, consoleOpen], saveLayout);
function resetLayout() {
  leftPaneWidth.value = defaultLayout.width;
  consoleDock.value = defaultLayout.dock;
  consoleOpen.value = defaultLayout.open;
  saveLayout();
}

const startResize = (e: PointerEvent) => {
  const target = e.currentTarget as HTMLElement | null;
  if (!splitContainerRef.value || !target) return;
  isDragging.value = true;
  target.setPointerCapture(e.pointerId);

  const containerRect = splitContainerRef.value.getBoundingClientRect();

  const onMove = (moveEvent: PointerEvent) => {
    const offsetX = moveEvent.clientX - containerRect.left;
    const pct = (offsetX / containerRect.width) * 100;
    leftPaneWidth.value = Math.min(72, Math.max(28, Number(pct.toFixed(2))));
  };

  const onUp = (upEvent: PointerEvent) => {
    isDragging.value = false;
    saveLayout();
    try {
      target.releasePointerCapture(upEvent.pointerId);
    } catch {
      // ignore release failure
    }
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
};

// Tabs metadata
const leftTabs = [
  { key: "question" as const, label: "题目描述", icon: IconFile },
  { key: "comment" as const, label: "评论", icon: IconMessage },
  { key: "answer" as const, label: "参考答案", icon: IconBook },
  { key: "record" as const, label: "提交记录", icon: IconHistory },
];

// Difficulty & Tags
const difficultyTag = computed(() => {
  const tags = question.value?.tags || [];
  return tags.find((t) => t === "简单" || t === "中等" || t === "困难") || "";
});

const difficultyClass = computed(() => {
  if (difficultyTag.value === "简单") return "diff-easy";
  if (difficultyTag.value === "中等") return "diff-medium";
  if (difficultyTag.value === "困难") return "diff-hard";
  return "";
});

const nonDifficultyTags = computed(() => {
  const tags = question.value?.tags || [];
  return tags.filter((t) => t !== "简单" && t !== "中等" && t !== "困难");
});

// Code Templates & Language Tracking
const codeTemplates: Record<string, string> = {
  java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // 在这里编写你的代码
    }
}
`,
  c: `#include <stdio.h>

int main() {
    // 在这里编写你的代码
    return 0;
}
`,
  cpp: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    // 在这里编写你的代码
    return 0;
}
`,
  go: `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    in := bufio.NewReader(os.Stdin)
    _ = in
    _ = fmt.Println
    // 在这里编写你的代码
}
`,
  python: `import sys

def solve():
    data = sys.stdin.read().strip()
    # 在这里编写你的代码
    pass

if __name__ == "__main__":
    solve()
`,
};

const form = ref<QuestionSubmitAddRequest>({
  language: "java",
  code: codeTemplates.java,
});
const previousLanguage = ref<string>("java");

// Draft persistence keyed by soj_draft_${userId}_${questionId}_${language}
const getDraftKey = (qId?: number | string, lang?: string) => {
  const uid = userStore.loginUser?.id ?? "guest";
  const id = qId ?? question.value?.id ?? props.id;
  const language = lang ?? form.value.language ?? "java";
  return `soj_draft_${uid}_${id}_${language}`;
};

let draftTimer: ReturnType<typeof setTimeout> | null = null;

const saveDraftNow = (code?: string, lang?: string) => {
  const qId = question.value?.id;
  if (!qId) return;
  const key = getDraftKey(qId, lang);
  try {
    localStorage.setItem(key, code ?? form.value.code ?? "");
    draftSavedAt.value = Date.now();
  } catch {
    // ignore storage quota errors
  }
};

const scheduleDraftSave = () => {
  if (draftTimer) clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    draftTimer = null;
    saveDraftNow();
  }, 400);
};

function flushDraft(lang?: string) {
  if (!draftTimer) return;
  clearTimeout(draftTimer);
  draftTimer = null;
  saveDraftNow(form.value.code, lang);
}

const loadDraftOrTemplate = (qId?: number | string, lang?: string) => {
  const language = lang || form.value.language || "java";
  const key = getDraftKey(qId, language);
  const saved = localStorage.getItem(key);
  if (saved !== null) {
    form.value.code = saved;
    return;
  }
  form.value.code = codeTemplates[language] || "";
};

const handleLanguageChange = (nextLangVal: string | number | boolean | Record<string, any> | (string | number | boolean | Record<string, any>)[]) => {
  const nextLang = String(nextLangVal);
  const prevLang = previousLanguage.value;
  flushDraft(prevLang);
  const currentCode = form.value.code || "";
  const prevTemplate = codeTemplates[prevLang] || "";

  // Save current non-template code for previous language
  if (currentCode.trim() && currentCode !== prevTemplate) {
    saveDraftNow(currentCode, prevLang);
  }

  form.value.language = nextLang;
  previousLanguage.value = nextLang;

  // Check if next language has a saved draft
  const savedForNext = localStorage.getItem(getDraftKey(question.value?.id ?? props.id, nextLang));
  if (savedForNext !== null) {
    form.value.code = savedForNext;
  } else if (!currentCode.trim() || currentCode === prevTemplate) {
    form.value.code = codeTemplates[nextLang] || "";
  } else {
    form.value.code = codeTemplates[nextLang] || "";
  }
};

const resetToTemplate = () => {
  const lang = form.value.language || "java";
  form.value.code = codeTemplates[lang] || "";
  try {
    localStorage.removeItem(getDraftKey(question.value?.id ?? props.id, lang));
  } catch {
    // ignore
  }
  message.info("已重置为默认模板");
};

const increaseFontSize = () => {
  fontSize.value = Math.min(18, fontSize.value + 1);
};

const decreaseFontSize = () => {
  fontSize.value = Math.max(12, fontSize.value - 1);
};

const changeCode = (value: string) => {
  form.value.code = value;
  scheduleDraftSave();
};

// Self-Test Console State
const selfTestForm = ref({
  input: "",
  expectedOutput: "",
});
const testResult = ref<string | null>(null);
const testRunState = ref<"idle" | "done" | "pass" | "mismatch" | "error">("idle");

const runSelfTest = async () => {
  if (testing.value || !question.value?.id) return;
  const version = questionVersion;
  const expected = selfTestForm.value.expectedOutput;
  if (!form.value.code?.trim()) {
    message.warning("请先编写代码");
    return;
  }

  consoleOpen.value = true;
  consoleTab.value = "result";
  testing.value = true;
  testRunState.value = "idle";

  try {
    const res = await Service.runQuestionSubmitUsingPost({
      code: form.value.code,
      input: selfTestForm.value.input,
      language: form.value.language,
    });

    if (version !== questionVersion) return;
    if (res.code === 200 && typeof res.data?.output === "string") {
      const outputs: unknown = JSON.parse(res.data.output);
      if (!Array.isArray(outputs) || !outputs.every(item => typeof item === "string")) {
        throw new Error("自测输出格式错误");
      }
      const output = outputs.join("\n");
      testResult.value = output;

      if (expected.trim().length > 0) {
        if (output.trim() === expected.trim()) {
          testRunState.value = "pass";
          message.success("自测通过，输出与预期一致");
        } else {
          testRunState.value = "mismatch";
          message.warning("自测输出与预期不一致");
        }
      } else {
        testRunState.value = "done";
      }
    } else {
      testResult.value = res.data?.message || res.message || "自测执行失败";
      testRunState.value = "error";
      message.error("自测失败：" + testResult.value);
    }
  } catch {
    if (version !== questionVersion) return;
    testResult.value = "自测请求失败，请稍后重试";
    testRunState.value = "error";
    message.error("自测失败，请稍后重试");
  } finally {
    if (version === questionVersion) testing.value = false;
  }
};

// Verdict Helper
const getVerdictMeta = (rec: QuestionSubmitVO) => {
  const status = rec.status;
  const info: any = rec.judgeInfo || {};
  const msg = String(info.message || "").trim();

  if (status === 0 || msg === "Pending" || msg === "Waiting") {
    return { label: "等待判题", className: "soj-verdict-pending", icon: IconClockCircle, isPending: true };
  }
  if (status === 1 || msg === "Running" || msg === "Judging") {
    return { label: "判题中", className: "soj-verdict-ce", icon: IconSync, isPending: true };
  }
  if (msg === "Accepted" || msg === "AC") {
    return { label: "Accepted", className: "soj-verdict-ac", icon: IconCheckCircleFill, isPending: false };
  }
  if (msg === "Wrong Answer" || msg === "WA") {
    return { label: "Wrong Answer", className: "soj-verdict-wa", icon: IconCloseCircleFill, isPending: false };
  }
  if (msg === "Time Limit Exceeded" || msg === "TLE") {
    return { label: "TLE", className: "soj-verdict-tle", icon: IconClockCircle, isPending: false };
  }
  if (msg === "Memory Limit Exceeded" || msg === "MLE") {
    return { label: "MLE", className: "soj-verdict-mle", icon: IconExclamationCircleFill, isPending: false };
  }
  if (msg === "Compile Error" || msg === "CE") {
    return { label: "Compile Error", className: "soj-verdict-ce", icon: IconInfoCircleFill, isPending: false };
  }
  if (msg === "Runtime Error" || msg === "RE") {
    return { label: "Runtime Error", className: "soj-verdict-re", icon: IconExclamationCircleFill, isPending: false };
  }
  if (status === 3 || msg === "System Error") {
    return { label: "System Error", className: "soj-verdict-wa", icon: IconCloseCircleFill, isPending: false };
  }
  return { label: msg || "已完成", className: "soj-verdict-pending", icon: IconInfoCircleFill, isPending: false };
};

const formatLanguage = (lang?: string) => {
  const map: Record<string, string> = {
    java: "Java",
    cpp: "C++",
    c: "C",
    python: "Python",
    go: "Go",
  };
  return map[(lang || "").toLowerCase()] || lang || "-";
};

const formatMetrics = (rec: QuestionSubmitVO) => {
  const info: any = rec.judgeInfo || {};
  const parts: string[] = [];
  if (info.time !== undefined && info.time !== null && info.time !== "") {
    parts.push(`${info.time}ms`);
  }
  if (info.memory !== undefined && info.memory !== null && info.memory !== "") {
    parts.push(`${info.memory}KB`);
  }
  return parts.length ? parts.join(" · ") : "-";
};

// Submission Polling & Inline Verdict Banner
const latestSubmissionRecord = ref<QuestionSubmitVO | null>(null);
const showVerdictBanner = ref(false);
let pollTimer: ReturnType<typeof setTimeout> | null = null;

const latestVerdict = computed(() => {
  if (!showVerdictBanner.value) return null;
  if (!latestSubmissionRecord.value) {
    return {
      label: "已提交，等待判题...",
      className: "soj-verdict-pending",
      icon: IconSync,
      isPending: true,
      metrics: "",
    };
  }
  const meta = getVerdictMeta(latestSubmissionRecord.value);
  const metricsStr = formatMetrics(latestSubmissionRecord.value);
  return {
    ...meta,
    metrics: metricsStr !== "-" ? metricsStr : "",
  };
});

const stopPolling = () => {
  verdictVersion++;
  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
};

const dismissVerdictBanner = () => {
  showVerdictBanner.value = false;
  stopPolling();
};

const loadSubmissions = async (showSpinner = false) => {
  const version = questionVersion;
  if (!question.value?.id) return [];
  if (showSpinner) tabLoading.value = true;
  try {
    const res = await Service.listQuestionSubmitByPageUsingPost({
      userId: userStore.loginUser?.id as any,
      questionId: question.value.id,
      sortField: "createTime",
      sortOrder: "descend",
      pageSize: 20,
      current: 1,
    });
    if (version === questionVersion && res.code === 200) {
      records.value = res.data?.records || [];
      return records.value;
    }
  } catch {
    // ignore transient errors during polling
  } finally {
    if (version === questionVersion && showSpinner) tabLoading.value = false;
  }
  return [];
};

const pollSubmissionVerdict = async (submittedId: number | string, version: number, attempt = 0) => {
  try {
    const res = await Service.listQuestionSubmitByPageUsingPost({
      id: submittedId, questionId: question.value?.id, userId: userStore.loginUser?.id,
      sortField: "createTime", sortOrder: "descend", current: 1, pageSize: 1,
    });
    if (version !== verdictVersion) return;
    const target = res.code === 200 && res.data?.records?.find((r: QuestionSubmitVO) => String(r.id) === String(submittedId));
    if (target) {
      latestSubmissionRecord.value = target;
      records.value = [target, ...records.value.filter(r => String(r.id) !== String(submittedId))].slice(0, 20);
      if (!getVerdictMeta(target).isPending) return;
    }
  } catch {
    // Retry a temporary read failure while this submission is being watched.
  }
  if (version === verdictVersion) {
    pollTimer = setTimeout(() => pollSubmissionVerdict(submittedId, version, attempt + 1), attempt < 10 ? 1500 : 5000);
  }
};

const doSubmit = async () => {
  if (submitting.value) return;
  if (!question.value?.id || String(question.value.id) !== String(props.id)) {
    message.warning("题目信息加载中，请稍后重试");
    return;
  }
  if (!form.value.code?.trim()) {
    message.warning("请先编写代码");
    return;
  }

  saveDraftNow();
  const version = questionVersion;
  submitting.value = true;
  try {
    const res = await Service.doQuestionSubmitUsingPost({
      ...form.value,
      questionId: question.value.id,
    });
    if (version !== questionVersion) return;
    if (res.code === 200 && res.data != null) {
      message.success("代码已提交，正在判题...");
      latestSubmissionRecord.value = null;
      showVerdictBanner.value = true;
      activeTab.value = "record";
      stopPolling();
      void loadSubmissions();
      void pollSubmissionVerdict(res.data, verdictVersion);
    } else {
      message.error("提交失败：" + (res.message || "请重试"));
    }
  } catch {
    if (version === questionVersion) message.error("提交失败，请稍后重试");
  } finally {
    if (version === questionVersion) submitting.value = false;
  }
};

// Tab Switching
const switchTab = async (key: "question" | "comment" | "answer" | "record") => {
  const version = questionVersion;
  activeTab.value = key;
  if (key === "record") {
    await loadSubmissions(true);
  } else if (key === "answer") {
    if (!question.value?.id) return;
    tabLoading.value = true;
    try {
      const res = await Service.getQuestionAnswerUsingGet(question.value.id);
      if (version !== questionVersion) return;
      if (res.code === 200) {
        answer.value = res.data || "";
      } else {
        message.error("获取参考答案失败：" + (res.message || ""));
      }
    } catch {
      if (version === questionVersion) message.error("获取参考答案失败");
    } finally {
      if (version === questionVersion) tabLoading.value = false;
    }
  }
};

const openRecordDrawer = (rec: QuestionSubmitVO) => {
  selectedRecord.value = rec;
  recordDrawerVisible.value = true;
};

// Load Problem Data
const loadQuestion = async (id: string) => {
  if (!id) return;
  const version = ++questionVersion;
  flushDraft();
  stopPolling();
  question.value = undefined;
  form.value.code = "";
  draftSavedAt.value = null;
  tabLoading.value = submitting.value = testing.value = false;
  testRunState.value = "idle";
  testResult.value = null;
  selfTestForm.value = { input: "", expectedOutput: "" };
  recordDrawerVisible.value = false;
  selectedRecord.value = null;
  showVerdictBanner.value = false;
  latestSubmissionRecord.value = null;
  answer.value = "";
  records.value = [];
  activeTab.value = "question";

  questionLoading.value = true;
  try {
    const res = await Service.getQuestionVoByIdUsingGet(id as any);
    if (version !== questionVersion) return;
    if (res.code === 200 && res.data && String(res.data.id) === String(id)) {
      question.value = res.data;
      loadDraftOrTemplate(res.data.id, form.value.language);
    } else {
      message.error("加载题目失败：" + (res.message || ""));
    }
  } catch {
    if (version === questionVersion) message.error("加载题目失败，请稍后重试");
  } finally {
    if (version === questionVersion) questionLoading.value = false;
  }
};

watch(
  () => props.id,
  (newId) => {
    if (newId) {
      loadQuestion(newId);
    }
  }
);

onMounted(() => {
  if (props.id) {
    loadQuestion(props.id);
  }
});

onBeforeUnmount(() => {
  questionVersion++;
  stopPolling();
  flushDraft();
});
</script>

<style lang="less" scoped>
.ide-workspace {
  height: calc(100vh - var(--soj-header-height));
  display: flex;
  flex-direction: column;
  background-color: var(--soj-bg-page);
  color: var(--soj-ink-primary);
  overflow: hidden;

  &.is-fullscreen {
    position: fixed;
    inset: 0;
    z-index: 1200;
    height: 100vh;
  }
}

/* Compact 44px Top Problem Bar */
.problem-topbar {
  height: 44px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 16px;
  background-color: var(--soj-bg-surface);
  border-bottom: 1px solid var(--soj-border);
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--soj-ink-secondary);
  text-decoration: none;
  padding: 4px 8px;
  border-radius: var(--soj-radius-sm);
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }
}

.topbar-divider {
  width: 1px;
  height: 16px;
  background-color: var(--soj-border);
  flex-shrink: 0;
}

.problem-id {
  font-size: 12px;
  font-weight: 600;
  color: var(--soj-ink-muted);
  background-color: var(--soj-bg-subtle);
  padding: 2px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}

.problem-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--soj-ink-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.difficulty-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  flex-shrink: 0;

  &.diff-easy {
    color: var(--soj-ac);
    background-color: var(--soj-ac-bg);
  }

  &.diff-medium {
    color: var(--soj-tle);
    background-color: var(--soj-tle-bg);
  }

  &.diff-hard {
    color: var(--soj-wa);
    background-color: var(--soj-wa-bg);
  }
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.limit-chips {
  display: flex;
  align-items: center;
  gap: 8px;
}

.limit-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--soj-ink-secondary);
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  padding: 2px 8px;
  border-radius: 4px;
}

.draft-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--soj-ac);
}

/* Draggable Split Container */
.split-workspace {
  flex: 1;
  display: flex;
  min-height: 0;
  width: 100%;
  overflow: hidden;
}

.pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background-color: var(--soj-bg-surface);
}

.pane-left {
  flex-shrink: 0;
  min-width: 280px;
}

.pane-right {
  flex: 1;
  min-width: 320px;
  container-type: inline-size;
}

@media (min-width: 961px) {
  .pane-left.beside-side-console { max-width: calc(100% - 568px); }
}

.split-handle {
  width: 7px;
  flex-shrink: 0;
  cursor: col-resize;
  background-color: var(--soj-bg-page);
  border-left: 1px solid var(--soj-border);
  border-right: 1px solid var(--soj-border);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease;
  user-select: none;
  touch-action: none;

  &:hover,
  &.dragging {
    background-color: var(--soj-accent-soft);

    .handle-grip {
      background-color: var(--soj-accent);
      height: 36px;
    }
  }
}

.handle-grip {
  width: 3px;
  height: 24px;
  border-radius: 2px;
  background-color: var(--soj-border-strong);
  transition: background-color 0.15s ease, height 0.15s ease;
}

/* Left Pane Tabs & Scrollable Content */
.pane-tabs {
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 12px;
  background-color: var(--soj-bg-subtle);
  border-bottom: 1px solid var(--soj-border);
  overflow-x: auto;
}

.pane-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 10px;
  border: none;
  border-radius: var(--soj-radius-sm);
  background: transparent;
  color: var(--soj-ink-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }

  &.active {
    background-color: var(--soj-bg-surface);
    color: var(--soj-accent);
    font-weight: 600;
    box-shadow: var(--soj-shadow-sm);
  }
}

.tab-icon {
  font-size: 14px;
}

.tab-count {
  font-size: 11px;
  padding: 0 5px;
  border-radius: 8px;
  background-color: var(--soj-accent-soft);
  color: var(--soj-accent);
}

.pane-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.pane-body {
  padding: 16px 20px 24px;
}

.center-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 220px;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.topic-tag {
  font-size: 12px;
  color: var(--soj-ink-secondary);
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  padding: 2px 8px;
  border-radius: 4px;
}

.records-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.records-heading {
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.lang-text,
.metric-text,
.time-text {
  font-size: 12px;
  color: var(--soj-ink-secondary);
}

/* Right Pane: Editor Bar, Verdict Banner, Stage, Console, Footer */
.editor-topbar {
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  background-color: var(--soj-bg-subtle);
  border-bottom: 1px solid var(--soj-border);
}

.lang-select {
  width: 120px;
}

.editor-topbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.font-stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  background-color: var(--soj-bg-surface);
  overflow: hidden;
}

.stepper-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: var(--soj-ink-secondary);
  font-size: 12px;
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.stepper-value {
  font-size: 11px;
  padding: 0 6px;
  color: var(--soj-ink-primary);
  border-left: 1px solid var(--soj-border);
  border-right: 1px solid var(--soj-border);
  line-height: 24px;
}

.tool-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid transparent;
  border-radius: var(--soj-radius-sm);
  background: transparent;
  color: var(--soj-ink-secondary);
  font-size: 15px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }
}

/* Inline Verdict Banner */
.verdict-banner {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--soj-border);
  font-size: 13px;
}

.banner-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.banner-icon {
  font-size: 15px;
  flex-shrink: 0;
}

.banner-title {
  font-weight: 600;
}

.banner-metrics {
  font-size: 12px;
  opacity: 0.85;
}

.banner-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.banner-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  opacity: 0.7;

  &:hover {
    opacity: 1;
  }
}

.console-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
}

.console-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--soj-ink-secondary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &.active {
    background-color: var(--soj-bg-surface);
    color: var(--soj-ink-primary);
    font-weight: 600;
  }
}

.result-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;

  &.pass {
    background-color: var(--soj-ac);
  }

  &.mismatch,
  &.error {
    background-color: var(--soj-wa);
  }

  &.done {
    background-color: var(--soj-ce);
  }
}

.testcase-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.io-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.io-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--soj-ink-muted);
}

.result-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
}

.result-loading,
.result-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  font-size: 12px;
  color: var(--soj-ink-muted);

  kbd {
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid var(--soj-border-strong);
    background-color: var(--soj-bg-subtle);
    font-size: 11px;
  }
}

.result-output {
  margin: 0;
  padding: 10px 12px;
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  font-size: 12px;
  line-height: 1.5;
  color: var(--soj-ink-primary);
  white-space: pre-wrap;
  word-break: break-word;
  flex: 1;
  overflow-y: auto;
}

/* Footer Action Bar */
.editor-footer {
  height: 44px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 12px;
  background-color: var(--soj-bg-surface);
  border-top: 1px solid var(--soj-border);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.console-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  background-color: var(--soj-bg-subtle);
  color: var(--soj-ink-secondary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    color: var(--soj-ink-primary);
    border-color: var(--soj-border-strong);
  }
}

.shortcut-hint {
  font-size: 11px;
  color: var(--soj-ink-muted);

  kbd {
    padding: 1px 4px;
    border-radius: 3px;
    border: 1px solid var(--soj-border);
    background-color: var(--soj-bg-subtle);
    font-size: 10px;
  }
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

@container (max-width: 600px) {
  .shortcut-hint { display: none; }
}

/* Mobile Stacking */
@media (max-width: 960px) {
  .ide-workspace {
    height: auto;
    min-height: calc(100vh - var(--soj-header-height));
    overflow: visible;
  }

  .split-workspace {
    flex-direction: column;
    overflow: visible;
  }

  .pane-left {
    width: 100% !important;
    min-width: 0;
    border-bottom: 1px solid var(--soj-border);
  }

  .pane-right {
    width: 100%;
    min-width: 0;
  }

  .split-handle {
    display: none;
  }

  .testcase-grid {
    grid-template-columns: 1fr;
  }

  .hide-sm {
    display: none;
  }
}
</style>
