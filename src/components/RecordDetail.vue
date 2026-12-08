<template>
  <div class="record-detail">
    <!-- Verdict Header Card -->
    <div class="verdict-card" :class="verdictMeta.className">
      <div class="verdict-main">
        <div class="verdict-badge-row">
          <component :is="verdictMeta.icon" class="verdict-icon" />
          <span class="verdict-label">{{ verdictMeta.label }}</span>
          <span v-if="recordContent.id" class="submission-id font-mono">
            #{{ recordContent.id }}
          </span>
        </div>
        <div v-if="recordContent.createTime" class="submit-time tabular-nums">
          提交于 {{ dayjs(recordContent.createTime).format("YYYY-MM-DD HH:mm:ss") }}
        </div>
      </div>

      <a-button
        v-if="showCloseButton"
        type="text"
        size="small"
        class="close-btn"
        @click="props.closeRecord"
      >
        <template #icon><icon-close /></template>
      </a-button>
    </div>

    <!-- Structured Metrics Grid -->
    <div class="metrics-grid">
      <div class="metric-tile">
        <span class="metric-label">执行时间</span>
        <span class="metric-value tabular-nums font-mono">
          {{ formattedTime }}
        </span>
      </div>
      <div class="metric-tile">
        <span class="metric-label">内存消耗</span>
        <span class="metric-value tabular-nums font-mono">
          {{ formattedMemory }}
        </span>
      </div>
      <div class="metric-tile">
        <span class="metric-label">编程语言</span>
        <span class="metric-value font-mono">
          {{ formattedLanguage }}
        </span>
      </div>
      <div class="metric-tile">
        <span class="metric-label">判题状态</span>
        <span class="metric-value">{{ statusLabel }}</span>
      </div>
    </div>

    <!-- Optional Judge Detail Message -->
    <div v-if="extraJudgeMessage" class="judge-message-box">
      <div class="judge-message-title">判题反馈</div>
      <pre class="judge-message-text font-mono">{{ extraJudgeMessage }}</pre>
    </div>

    <!-- Submitted Code -->
    <div class="code-section">
      <div class="code-header">
        <span class="code-title">
          <icon-code class="code-icon" />
          提交代码
        </span>
        <a-button
          v-if="recordContent.code"
          type="text"
          size="mini"
          @click="copyCode"
        >
          <template #icon>
            <icon-check v-if="copied" />
            <icon-copy v-else />
          </template>
          {{ copied ? "已复制" : "复制代码" }}
        </a-button>
      </div>
      <div class="code-body">
        <MdViewerV3 v-if="recordContent.code" :modelValue="fencedCode" />
        <div v-else class="empty-code">暂无可查看的代码内容</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import Message from "@arco-design/web-vue/es/message";
import {
  IconCheck,
  IconCheckCircleFill,
  IconClockCircle,
  IconClose,
  IconCloseCircleFill,
  IconCode,
  IconCopy,
  IconExclamationCircleFill,
  IconInfoCircleFill,
  IconSync,
} from "@arco-design/web-vue/es/icon";
import type { QuestionSubmitVO } from "../../generated";
import MdViewerV3 from "@/components/MdViewerV3.vue";
import dayjs from "@/utils/dayjs";

interface Props {
  recordContent: QuestionSubmitVO;
  closeRecord?: () => void;
  showCloseButton?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  closeRecord: () => undefined,
  showCloseButton: false,
});

const copied = ref(false);

const parsedJudgeInfo = computed(() => {
  const raw = props.recordContent?.judgeInfo as any;
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return { message: raw };
    }
  }
  return raw;
});

const verdictMeta = computed(() => {
  const status = props.recordContent?.status;
  const msg = String(parsedJudgeInfo.value?.message || "").trim();

  if (status === 0 || msg === "Pending" || msg === "Waiting") {
    return {
      label: "等待判题",
      className: "soj-verdict-pending",
      icon: IconClockCircle,
    };
  }
  if (status === 1 || msg === "Running" || msg === "Judging") {
    return {
      label: "判题中",
      className: "soj-verdict-ce",
      icon: IconSync,
    };
  }
  if (msg === "Accepted" || msg === "AC") {
    return {
      label: "通过 (Accepted)",
      className: "soj-verdict-ac",
      icon: IconCheckCircleFill,
    };
  }
  if (msg === "Wrong Answer" || msg === "WA") {
    return {
      label: "答案错误 (Wrong Answer)",
      className: "soj-verdict-wa",
      icon: IconCloseCircleFill,
    };
  }
  if (msg === "Time Limit Exceeded" || msg === "TLE") {
    return {
      label: "超出时间限制 (TLE)",
      className: "soj-verdict-tle",
      icon: IconClockCircle,
    };
  }
  if (msg === "Memory Limit Exceeded" || msg === "MLE") {
    return {
      label: "超出内存限制 (MLE)",
      className: "soj-verdict-mle",
      icon: IconExclamationCircleFill,
    };
  }
  if (msg === "Compile Error" || msg === "CE") {
    return {
      label: "编译错误 (Compile Error)",
      className: "soj-verdict-ce",
      icon: IconInfoCircleFill,
    };
  }
  if (msg === "Runtime Error" || msg === "RE") {
    return {
      label: "运行错误 (Runtime Error)",
      className: "soj-verdict-re",
      icon: IconExclamationCircleFill,
    };
  }
  if (msg === "Output Limit Exceeded") {
    return {
      label: "输出超限 (OLE)",
      className: "soj-verdict-re",
      icon: IconExclamationCircleFill,
    };
  }
  if (msg === "Dangerous Operation") {
    return {
      label: "危险操作",
      className: "soj-verdict-wa",
      icon: IconCloseCircleFill,
    };
  }
  if (status === 3 || msg === "System Error") {
    return {
      label: "系统错误 (System Error)",
      className: "soj-verdict-wa",
      icon: IconCloseCircleFill,
    };
  }
  return {
    label: msg || "未知状态",
    className: "soj-verdict-pending",
    icon: IconInfoCircleFill,
  };
});

const statusLabel = computed(() => {
  const status = props.recordContent?.status;
  if (status === 0) return "等待中";
  if (status === 1) return "判题中";
  if (status === 2) return "已完成";
  if (status === 3) return "判题失败";
  return "-";
});

const formattedTime = computed(() => {
  const t = parsedJudgeInfo.value?.time;
  if (t === undefined || t === null || t === "") return "-";
  return `${t} ms`;
});

const formattedMemory = computed(() => {
  const m = parsedJudgeInfo.value?.memory;
  if (m === undefined || m === null || m === "") return "-";
  return `${m} KB`;
});

const formattedLanguage = computed(() => {
  const lang = (props.recordContent?.language || "").toLowerCase();
  const map: Record<string, string> = {
    java: "Java",
    cpp: "C++",
    c: "C",
    python: "Python",
    go: "Go",
    javascript: "JavaScript",
  };
  return map[lang] || props.recordContent?.language || "-";
});

const knownShortVerdicts = new Set([
  "",
  "Accepted",
  "AC",
  "Wrong Answer",
  "WA",
  "Time Limit Exceeded",
  "TLE",
  "Memory Limit Exceeded",
  "MLE",
  "Compile Error",
  "CE",
  "Runtime Error",
  "RE",
  "Output Limit Exceeded",
  "System Error",
  "Pending",
  "Waiting",
  "Running",
  "Judging",
  "Dangerous Operation",
]);

const extraJudgeMessage = computed(() => {
  const msg = String(parsedJudgeInfo.value?.message || "").trim();
  const detail = parsedJudgeInfo.value?.detail || parsedJudgeInfo.value?.errorMessage;
  if (detail) return String(detail);
  if (msg && !knownShortVerdicts.has(msg)) {
    return msg;
  }
  return "";
});

const fencedCode = computed(() => {
  const lang = props.recordContent?.language || "text";
  const code = props.recordContent?.code || "";
  return `\`\`\`${lang}\n${code}\n\`\`\``;
});

const copyCode = async () => {
  const code = props.recordContent?.code;
  if (!code) return;
  try {
    await navigator.clipboard.writeText(code);
    copied.value = true;
    Message.success("代码已复制");
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    Message.error("复制失败");
  }
};
</script>

<style lang="less" scoped>
.record-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.verdict-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--soj-radius-md);
  border: 1px solid currentColor;
}

.verdict-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.verdict-badge-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.verdict-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.verdict-label {
  font-size: 15px;
  font-weight: 700;
}

.submission-id {
  font-size: 12px;
  opacity: 0.8;
}

.submit-time {
  font-size: 12px;
  color: var(--soj-ink-secondary);
}

.close-btn {
  color: var(--soj-ink-secondary);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.metric-tile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
}

.metric-label {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.metric-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.judge-message-box {
  padding: 12px 14px;
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
}

.judge-message-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--soj-ink-secondary);
  margin-bottom: 6px;
}

.judge-message-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--soj-ink-primary);
  white-space: pre-wrap;
  word-break: break-word;
}

.code-section {
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  overflow: hidden;
  background-color: var(--soj-bg-surface);
}

.code-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background-color: var(--soj-bg-subtle);
  border-bottom: 1px solid var(--soj-border);
}

.code-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.code-icon {
  color: var(--soj-accent);
}

.code-body {
  padding: 10px 12px;
  overflow-x: auto;
}

.empty-code {
  padding: 24px 0;
  text-align: center;
  font-size: 13px;
  color: var(--soj-ink-muted);
}
</style>
