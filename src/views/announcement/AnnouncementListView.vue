<template>
  <div class="announcement-list-container">
    <div class="page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">
            <icon-notification class="title-icon" />
            <span>系统公告</span>
          </h1>
          <p class="page-subtitle">平台维护通知、竞赛动态与功能更新记录</p>
        </div>
        <div class="header-actions">
          <a-button @click="loadAnnouncements" :loading="loading">
            <template #icon><icon-refresh /></template>
            刷新
          </a-button>
          <a-button v-if="userStore.isAdmin" type="primary" @click="router.push('/manage/announcement')">
            <template #icon><icon-settings /></template>
            管理公告
          </a-button>
        </div>
      </header>

      <!-- Filter Bar -->
      <section class="filter-bar">
        <a-input
          v-model="searchForm.keyword"
          placeholder="搜索公告标题或正文..."
          allow-clear
          class="filter-input"
          @input="handleSearch"
          @clear="handleSearch"
        >
          <template #prefix><icon-search /></template>
        </a-input>

        <a-range-picker
          v-model="searchForm.dateRange"
          format="YYYY-MM-DD"
          :placeholder="['开始日期', '结束日期']"
          class="filter-date"
          @change="handleSearch"
        />

        <a-select
          v-model="searchForm.sortBy"
          class="filter-select"
          @change="handleSearch"
        >
          <a-option value="createTime">按发布时间</a-option>
          <a-option value="updateTime">按更新时间</a-option>
          <a-option value="title">按标题排序</a-option>
        </a-select>

        <a-radio-group v-model="viewMode" type="button" class="view-toggle">
          <a-radio value="grid">
            <icon-apps />
          </a-radio>
          <a-radio value="list">
            <icon-list />
          </a-radio>
        </a-radio-group>
      </section>

      <!-- Pinned Announcements -->
      <section v-if="pinnedAnnouncements.length > 0" class="section-block">
        <div class="section-heading">
          <icon-pushpin class="section-icon section-icon--pin" />
          <span>置顶公告</span>
        </div>
        <div class="announcement-grid">
          <article
            v-for="announcement in pinnedAnnouncements"
            :key="announcement.id"
            class="announcement-card pinned"
            @click="viewAnnouncement(announcement)"
          >
            <div class="card-top">
              <span class="notice-badge notice-badge--pin">置顶</span>
              <span class="card-time tabular-nums">{{ formatTime(announcement.createTime) }}</span>
            </div>
            <h3 class="card-title">{{ announcement.title }}</h3>
            <p class="card-summary">{{ getContentSummary(announcement.content) }}</p>
            <div class="card-footer">
              <span class="card-meta">
                <icon-user />
                {{ announcement.user?.userName || "管理员" }}
              </span>
              <span class="read-more">阅读全文</span>
            </div>
          </article>
        </div>
      </section>

      <!-- Main Announcements -->
      <section class="section-block">
        <div class="section-heading">
          <icon-notification class="section-icon" />
          <span>全部公告</span>
          <span class="count-pill tabular-nums">{{ pagination.total }}</span>
        </div>

        <a-spin :loading="loading" class="list-spin">
          <div v-if="!loading && announcements.length === 0" class="empty-state">
            <icon-notification class="empty-icon" />
            <p class="empty-title">暂无公告</p>
            <p class="empty-desc">当前筛选条件下没有可显示的公告</p>
          </div>

          <!-- Grid View -->
          <div v-else-if="viewMode === 'grid'" class="announcement-grid">
            <article
              v-for="announcement in announcements"
              :key="announcement.id"
              class="announcement-card"
              @click="viewAnnouncement(announcement)"
            >
              <div class="card-top">
                <span class="notice-badge">公告</span>
                <span class="card-time tabular-nums">{{ formatTime(announcement.createTime) }}</span>
              </div>
              <h3 class="card-title">{{ announcement.title }}</h3>
              <p class="card-summary">{{ getContentSummary(announcement.content) }}</p>
              <div class="card-footer">
                <span class="card-meta">
                  <icon-user />
                  {{ announcement.user?.userName || "管理员" }}
                </span>
                <span class="read-more">查看详情</span>
              </div>
            </article>
          </div>

          <!-- List View -->
          <div v-else class="announcement-list-surface">
            <article
              v-for="announcement in announcements"
              :key="announcement.id"
              class="announcement-row"
              @click="viewAnnouncement(announcement)"
            >
              <div class="row-main">
                <div class="row-top">
                  <h3 class="row-title">{{ announcement.title }}</h3>
                  <span class="card-time tabular-nums">{{ formatTime(announcement.createTime) }}</span>
                </div>
                <p class="row-summary">{{ getContentSummary(announcement.content) }}</p>
                <div class="row-meta">
                  <span class="card-meta">
                    <icon-user />
                    {{ announcement.user?.userName || "管理员" }}
                  </span>
                </div>
              </div>
              <icon-right class="row-arrow" />
            </article>
          </div>
        </a-spin>

        <div v-if="pagination.total > 0" class="pagination-wrap">
          <a-pagination
            v-model:current="pagination.current"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            show-total
            show-jumper
            show-page-size
            :page-size-options="[12, 24, 48]"
            @change="handlePageChange"
            @page-size-change="handlePageSizeChange"
          />
        </div>
      </section>
    </div>

    <!-- Detail Modal -->
    <a-modal
      v-model:visible="detailModalVisible"
      :title="currentAnnouncement?.title || '公告详情'"
      width="820px"
      :footer="false"
    >
      <div v-if="currentAnnouncement" class="detail-modal-body">
        <div class="detail-meta tabular-nums">
          <span class="meta-item">
            <icon-user />
            {{ currentAnnouncement.user?.userName || "管理员" }}
          </span>
          <span class="meta-item">
            <icon-clock-circle />
            {{ dayjs(currentAnnouncement.createTime).format("YYYY-MM-DD HH:mm") }}
          </span>
        </div>
        <div class="detail-markdown">
          <MdViewerV3 :value="currentAnnouncement.content || ''" />
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import {
  IconApps,
  IconClockCircle,
  IconList,
  IconNotification,
  IconPushpin,
  IconRefresh,
  IconRight,
  IconSearch,
  IconSettings,
  IconUser,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import { useUserStore } from "@/stores";
import { Service } from "../../../generated";
import type { Announcement } from "../../../generated";
import MdViewerV3 from "@/components/MdViewerV3.vue";

interface AnnouncementItem extends Announcement {
  pinned?: boolean;
  views?: number;
  user?: {
    userName?: string;
  };
}

const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const detailModalVisible = ref(false);
const currentAnnouncement = ref<AnnouncementItem | null>(null);
const viewMode = ref<"grid" | "list">("grid");

const allAnnouncements = ref<AnnouncementItem[]>([]);
const announcements = ref<AnnouncementItem[]>([]);
const pinnedAnnouncements = ref<AnnouncementItem[]>([]);

const searchForm = reactive({
  keyword: "",
  dateRange: undefined as [string, string] | undefined,
  sortBy: "createTime",
});

const pagination = reactive({
  current: 1,
  pageSize: 12,
  total: 0,
});

const applyFilters = () => {
  let filteredData = [...allAnnouncements.value];

  if (searchForm.keyword.trim()) {
    const keyword = searchForm.keyword.trim().toLowerCase();
    filteredData = filteredData.filter(
      (item) =>
        item.title?.toLowerCase().includes(keyword) ||
        item.content?.toLowerCase().includes(keyword)
    );
  }

  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const [startDate, endDate] = searchForm.dateRange;
    filteredData = filteredData.filter((item) => {
      if (!item.createTime) return false;
      const createDate = dayjs(item.createTime).format("YYYY-MM-DD");
      return createDate >= startDate && createDate <= endDate;
    });
  }

  filteredData.sort((a, b) => {
    if (searchForm.sortBy === "createTime") {
      return dayjs(b.createTime).valueOf() - dayjs(a.createTime).valueOf();
    }
    if (searchForm.sortBy === "updateTime") {
      return dayjs(b.updateTime).valueOf() - dayjs(a.updateTime).valueOf();
    }
    if (searchForm.sortBy === "title") {
      return (a.title || "").localeCompare(b.title || "");
    }
    return 0;
  });

  pinnedAnnouncements.value = filteredData.filter((item) => item.pinned).slice(0, 3);
  const normalAnnouncements = filteredData.filter((item) => !item.pinned);

  const startIndex = (pagination.current - 1) * pagination.pageSize;
  announcements.value = normalAnnouncements.slice(startIndex, startIndex + pagination.pageSize);
  pagination.total = normalAnnouncements.length;
};

const loadAnnouncements = async () => {
  loading.value = true;
  try {
    const res = await Service.getAllVisibleUsingGet();
    if (res.code === 200 && Array.isArray(res.data)) {
      allAnnouncements.value = res.data as AnnouncementItem[];
      applyFilters();
    }
  } catch (error) {
    console.error("加载公告失败:", error);
    Message.error("加载公告失败");
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.current = 1;
  applyFilters();
};

const handlePageChange = (page: number) => {
  pagination.current = page;
  applyFilters();
};

const handlePageSizeChange = (pageSize: number) => {
  pagination.pageSize = pageSize;
  pagination.current = 1;
  applyFilters();
};

const viewAnnouncement = (announcement: AnnouncementItem) => {
  currentAnnouncement.value = announcement;
  detailModalVisible.value = true;
};

const formatTime = (time?: string) => {
  if (!time) return "";
  const date = dayjs(time);
  const diff = dayjs().diff(date, "hour");
  if (diff < 1) return "刚刚";
  if (diff < 24) return `${diff} 小时前`;
  if (diff < 24 * 7) return `${Math.floor(diff / 24)} 天前`;
  return date.format("YYYY-MM-DD");
};

const getContentSummary = (content?: string) => {
  if (!content) return "";
  const text = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/[#*`_~>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 130 ? text.slice(0, 130) + "..." : text;
};

onMounted(() => {
  loadAnnouncements();
});
</script>

<style lang="less" scoped>
.announcement-list-container {
  min-height: calc(100vh - var(--soj-header-height));
  background: var(--soj-bg-page);
  padding: 20px 24px 40px;
}

.page-container {
  max-width: var(--soj-content-max-width);
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  margin-bottom: 16px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
}

.page-title {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 700;
  color: var(--soj-ink-primary);
  display: flex;
  align-items: center;
  gap: 8px;

  .title-icon {
    color: var(--soj-accent);
  }
}

.page-subtitle {
  margin: 0;
  font-size: 13px;
  color: var(--soj-ink-secondary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 18px;
  margin-bottom: 20px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);

  .filter-input {
    flex: 1;
    min-width: 220px;
  }

  .filter-date {
    width: 260px;
  }

  .filter-select {
    width: 150px;
  }
}

.section-block {
  margin-bottom: 24px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: var(--soj-ink-primary);
  margin-bottom: 14px;

  .section-icon {
    color: var(--soj-accent);

    &--pin {
      color: var(--soj-tle);
    }
  }
}

.count-pill {
  font-size: 12px;
  font-weight: 600;
  padding: 1px 8px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  color: var(--soj-ink-secondary);
}

.list-spin {
  display: block;
  width: 100%;
}

.announcement-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.announcement-card {
  display: flex;
  flex-direction: column;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 18px;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;

  &:hover {
    border-color: var(--soj-accent);
    background: var(--soj-bg-hover);
  }

  &.pinned {
    border-color: var(--soj-tle);
  }
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.notice-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--soj-radius-sm);
  color: var(--soj-accent);
  background: var(--soj-accent-soft);

  &--pin {
    color: var(--soj-tle);
    background: var(--soj-tle-bg);
  }
}

.card-time {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.card-title {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--soj-ink-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-summary {
  margin: 0 0 14px;
  flex: 1;
  font-size: 13px;
  line-height: 1.55;
  color: var(--soj-ink-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid var(--soj-border);
}

.card-meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.read-more {
  font-size: 12px;
  font-weight: 500;
  color: var(--soj-accent);
}

.announcement-list-surface {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  overflow: hidden;
}

.announcement-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--soj-border);
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--soj-bg-hover);

    .row-title {
      color: var(--soj-accent);
    }
  }
}

.row-main {
  flex: 1;
  min-width: 0;
}

.row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.row-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.row-summary {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--soj-ink-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.row-arrow {
  color: var(--soj-ink-muted);
  flex-shrink: 0;
}

.empty-state {
  text-align: center;
  padding: 56px 20px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);

  .empty-icon {
    font-size: 32px;
    color: var(--soj-ink-muted);
    margin-bottom: 8px;
  }

  .empty-title {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 600;
    color: var(--soj-ink-primary);
  }

  .empty-desc {
    margin: 0;
    font-size: 13px;
    color: var(--soj-ink-secondary);
  }
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.detail-modal-body {
  .detail-meta {
    display: flex;
    align-items: center;
    gap: 16px;
    padding-bottom: 12px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--soj-border);
    font-size: 13px;
    color: var(--soj-ink-secondary);

    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
  }

  .detail-markdown {
    :deep(.md-editor) {
      background: transparent;
      color: var(--soj-ink-primary);
    }

    :deep(.md-editor-preview-wrapper) {
      padding: 0;
    }
  }
}

@media (max-width: 768px) {
  .announcement-list-container {
    padding: 16px 12px 28px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-bar {
    .filter-date,
    .filter-select {
      width: 100%;
    }
  }

  .announcement-grid {
    grid-template-columns: 1fr;
  }
}
</style>
