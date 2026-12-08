<template>
  <div class="soj-page">
    <div class="soj-container">
      <!-- Page Header -->
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">题库</h1>
          <span class="total-badge tabular-nums">共 {{ total }} 题</span>
        </div>
        <p class="page-subtitle">按难度与标签筛选算法题目，点击题目标题直接进入在线编程环境</p>
      </div>

      <!-- Compact Single-Row Filter Bar + Table inside Unified Surface -->
      <div class="soj-surface table-shell">
        <div class="filter-toolbar">
          <a-input
            v-model="searchParams.title"
            placeholder="搜索题目名称..."
            allow-clear
            class="search-input"
            @press-enter="doSubmit"
            @clear="doSubmit"
          >
            <template #prefix>
              <icon-search />
            </template>
          </a-input>

          <!-- Difficulty Filter Pills -->
          <div class="difficulty-group" role="group" aria-label="难度筛选">
            <button
              v-for="diff in difficultyOptions"
              :key="diff.value"
              type="button"
              class="diff-pill"
              :class="[diff.tone, { active: selectedDifficulty === diff.value }]"
              @click="selectDifficulty(diff.value)"
            >
              {{ diff.label }}
            </button>
          </div>

          <a-input-tag
            v-model="customTags"
            placeholder="输入标签回车筛选"
            allow-clear
            class="tag-filter"
            @change="doSubmit"
          />

          <div class="toolbar-actions">
            <a-button type="primary" @click="doSubmit">
              <template #icon><icon-search /></template>
              搜索
            </a-button>
            <a-button @click="resetSearch">
              <template #icon><icon-refresh /></template>
              重置
            </a-button>
          </div>
        </div>

        <!-- Problems Table -->
        <a-table
          :columns="columns"
          :data="dataList"
          :loading="loading"
          :bordered="false"
          :pagination="{
            showTotal: true,
            pageSize: searchParams.pageSize,
            current: searchParams.current,
            total,
            showJumper: true,
            showPageSize: true,
            pageSizeOptions: [10, 20],
          }"
          class="questions-table"
          @page-change="onPageChange"
          @page-size-change="onPageSizeChange"
        >
          <!-- #ID -->
          <template #id="{ record }">
            <span class="id-cell font-mono tabular-nums">#{{ record.id }}</span>
          </template>

          <!-- Clickable Title -->
          <template #title="{ record }">
            <button
              type="button"
              class="title-link"
              @click="toQuestionPage(record)"
            >
              {{ record.title }}
            </button>
          </template>

          <!-- Difficulty + Subtle Topic Tags -->
          <template #tags="{ record }">
            <div class="tags-cell">
              <span
                v-if="extractDifficulty(record.tags)"
                class="diff-badge"
                :class="getDifficultyClass(extractDifficulty(record.tags))"
              >
                {{ extractDifficulty(record.tags) }}
              </span>
              <span
                v-for="(tag, idx) in extractTopicTags(record.tags)"
                :key="idx"
                class="topic-chip"
              >
                {{ tag }}
              </span>
            </div>
          </template>

          <!-- Micro Progress Bar + Tabular-Nums Acceptance Rate -->
          <template #acceptedRate="{ record }">
            <div class="rate-cell">
              <div class="rate-top tabular-nums">
                <span class="rate-pct">{{ getAcceptancePercent(record).toFixed(1) }}%</span>
                <span class="rate-ratio">
                  {{ record.acceptedNum || 0 }}/{{ record.submitNum || 0 }}
                </span>
              </div>
              <div class="rate-bar-track">
                <div
                  class="rate-bar-fill"
                  :class="getRateTone(record)"
                  :style="{ width: `${Math.min(100, getAcceptancePercent(record))}%` }"
                />
              </div>
            </div>
          </template>

          <!-- Created At -->
          <template #createTime="{ record }">
            <span class="date-cell tabular-nums">
              {{ record.createTime ? dayjs(record.createTime).format("YYYY-MM-DD") : "-" }}
            </span>
          </template>

          <!-- Action -->
          <template #optional="{ record }">
            <a-button
              type="primary"
              size="small"
              @click="toQuestionPage(record)"
            >
              <template #icon><icon-play-arrow /></template>
              做题
            </a-button>
          </template>
        </a-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import message from "@arco-design/web-vue/es/message";
import {
  IconPlayArrow,
  IconRefresh,
  IconSearch,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import { Service, type QuestionVO } from "../../../generated";

const router = useRouter();
const loading = ref(false);
const dataList = ref<QuestionVO[]>([]);
const total = ref(0);

const selectedDifficulty = ref<string>("");
const customTags = ref<string[]>([]);

const searchParams = ref({
  title: "",
  pageSize: 15,
  current: 1,
});

const difficultyOptions = [
  { label: "全部", value: "", tone: "all" },
  { label: "简单", value: "简单", tone: "easy" },
  { label: "中等", value: "中等", tone: "medium" },
  { label: "困难", value: "困难", tone: "hard" },
];

const columns = [
  {
    title: "题号",
    slotName: "id",
    width: 100,
    align: "left" as const,
  },
  {
    title: "题目名称",
    slotName: "title",
    minWidth: 220,
    align: "left" as const,
  },
  {
    title: "难度与标签",
    slotName: "tags",
    minWidth: 200,
    align: "left" as const,
  },
  {
    title: "通过率",
    slotName: "acceptedRate",
    width: 160,
    align: "left" as const,
  },
  {
    title: "发布日期",
    slotName: "createTime",
    width: 120,
    align: "left" as const,
  },
  {
    title: "操作",
    slotName: "optional",
    width: 100,
    align: "right" as const,
  },
];

const buildTagsPayload = (): string[] => {
  const merged = new Set<string>();
  if (selectedDifficulty.value) {
    merged.add(selectedDifficulty.value);
  }
  for (const tag of customTags.value) {
    const clean = tag.trim();
    if (clean) merged.add(clean);
  }
  return Array.from(merged);
};

const loadData = async () => {
  loading.value = true;
  try {
    const res = await Service.listQuestionVoByPageUsingPost({
      title: searchParams.value.title || undefined,
      tags: buildTagsPayload(),
      pageSize: searchParams.value.pageSize,
      current: searchParams.value.current,
    });
    if (res.code === 200) {
      dataList.value = res.data?.records ?? [];
      total.value = Number(res.data?.total ?? 0);
    } else {
      message.error("加载题目列表失败：" + (res.message || ""));
    }
  } catch {
    message.error("加载题目列表失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

const selectDifficulty = (diff: string) => {
  selectedDifficulty.value = diff;
  searchParams.value.current = 1;
  loadData();
};

const doSubmit = () => {
  searchParams.value.current = 1;
  loadData();
};

const resetSearch = () => {
  searchParams.value.title = "";
  searchParams.value.current = 1;
  selectedDifficulty.value = "";
  customTags.value = [];
  loadData();
};

const onPageChange = (page: number) => {
  searchParams.value.current = page;
  loadData();
};

const onPageSizeChange = (size: number) => {
  searchParams.value.pageSize = size;
  searchParams.value.current = 1;
  loadData();
};

const toQuestionPage = (question: QuestionVO) => {
  if (!question.id) return;
  router.push({ path: `/view/question/${question.id}` });
};

const extractDifficulty = (tags?: string[]) => {
  if (!Array.isArray(tags)) return "";
  return tags.find((t) => t === "简单" || t === "中等" || t === "困难") || "";
};

const extractTopicTags = (tags?: string[]) => {
  if (!Array.isArray(tags)) return [];
  return tags.filter((t) => t !== "简单" && t !== "中等" && t !== "困难");
};

const getDifficultyClass = (diff: string) => {
  if (diff === "简单") return "diff-easy";
  if (diff === "中等") return "diff-medium";
  if (diff === "困难") return "diff-hard";
  return "";
};

const getAcceptancePercent = (record: QuestionVO) => {
  const submit = record.submitNum || 0;
  const accepted = record.acceptedNum || 0;
  if (submit <= 0) return 0;
  return (accepted / submit) * 100;
};

const getRateTone = (record: QuestionVO) => {
  const pct = getAcceptancePercent(record);
  if (pct >= 60) return "tone-high";
  if (pct >= 30) return "tone-mid";
  return "tone-low";
};

onMounted(() => {
  loadData();
});
</script>

<style lang="less" scoped>
.page-header {
  margin-bottom: 18px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--soj-ink-primary);
  letter-spacing: -0.02em;
}

.total-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  background-color: var(--soj-accent-soft);
  color: var(--soj-accent);
}

.page-subtitle {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--soj-ink-muted);
}

.table-shell {
  overflow: hidden;
}

.filter-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--soj-border);
  background-color: var(--soj-bg-surface);
}

.search-input {
  width: 240px;
}

.difficulty-group {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: var(--soj-radius-sm);
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
}

.diff-pill {
  height: 28px;
  padding: 0 11px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--soj-ink-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    color: var(--soj-ink-primary);
  }

  &.active {
    background-color: var(--soj-bg-surface);
    color: var(--soj-ink-primary);
    font-weight: 600;
    box-shadow: var(--soj-shadow-sm);

    &.easy {
      color: var(--soj-ac);
    }

    &.medium {
      color: var(--soj-tle);
    }

    &.hard {
      color: var(--soj-wa);
    }
  }
}

.tag-filter {
  width: 200px;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.id-cell {
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-muted);
}

.title-link {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--soj-ink-primary);
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover {
    color: var(--soj-accent);
  }
}

.tags-cell {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.diff-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;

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

.topic-chip {
  font-size: 12px;
  color: var(--soj-ink-secondary);
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  padding: 1px 7px;
  border-radius: 4px;
}

.rate-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 130px;
}

.rate-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.rate-pct {
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.rate-ratio {
  font-size: 11px;
  color: var(--soj-ink-muted);
}

.rate-bar-track {
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background-color: var(--soj-bg-subtle);
  overflow: hidden;
}

.rate-bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.25s ease;

  &.tone-high {
    background-color: var(--soj-ac);
  }

  &.tone-mid {
    background-color: var(--soj-tle);
  }

  &.tone-low {
    background-color: var(--soj-wa);
  }
}

.date-cell {
  font-size: 13px;
  color: var(--soj-ink-muted);
}

@media (max-width: 768px) {
  .search-input,
  .tag-filter {
    width: 100%;
  }

  .toolbar-actions {
    margin-left: 0;
    width: 100%;
  }
}
</style>
