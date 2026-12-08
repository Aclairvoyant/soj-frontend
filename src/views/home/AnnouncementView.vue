<template>
  <section class="announcement-view">
    <div class="module-header">
      <div class="header-title">
        <icon-notification class="header-icon" />
        <h3 class="title">系统公告</h3>
      </div>
      <div class="header-actions">
        <a-button type="text" size="mini" :loading="loading" @click="loadAnnouncements">
          <template #icon><icon-refresh /></template>
        </a-button>
        <a-button type="text" size="mini" @click="showAllAnnouncements">
          全部
        </a-button>
      </div>
    </div>

    <div v-if="activeAnnouncement" class="active-notice">
      <div v-if="activeIndex === 0" class="notice-badge">最新</div>
      <h4 class="notice-title">{{ activeAnnouncement.title }}</h4>
      <p class="notice-text">{{ stripMarkdown(activeAnnouncement.content) }}</p>
      <div class="notice-meta tabular-nums">
        <span class="meta-item">
          <icon-clock-circle />
          {{ formatTime(activeAnnouncement.createTime) }}
        </span>
        <span class="meta-item" v-if="activeAnnouncement.user?.userName">
          <icon-user />
          {{ activeAnnouncement.user.userName }}
        </span>
      </div>
    </div>

    <div v-else class="empty-state">
      <icon-notification class="empty-icon" />
      <p class="empty-text">暂无公告</p>
    </div>

    <div v-if="announcements.length > 1" class="notice-list">
      <div
        v-for="(item, idx) in announcements.slice(0, 4)"
        :key="item.id ?? idx"
        class="notice-row"
        :class="{ active: idx === activeIndex }"
        @click="setActiveAnnouncement(idx)"
      >
        <span class="row-dot" />
        <span class="row-title">{{ item.title }}</span>
        <span class="row-time tabular-nums">{{ formatShortDate(item.createTime) }}</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import dayjs from "@/utils/dayjs";
import { Service } from "../../../generated";
import type { Announcement } from "../../../generated";
import {
  IconClockCircle,
  IconNotification,
  IconRefresh,
  IconUser,
} from "@arco-design/web-vue/es/icon";

interface AnnouncementWithUser extends Announcement {
  user?: {
    userName?: string;
  };
}

const router = useRouter();
const announcements = ref<AnnouncementWithUser[]>([]);
const activeIndex = ref(0);
const activeAnnouncement = ref<AnnouncementWithUser | null>(null);
const loading = ref(false);

const loadAnnouncements = async () => {
  loading.value = true;
  try {
    const res = await Service.getAllVisibleUsingGet();
    if (res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
      announcements.value = [...res.data].sort(
        (a, b) => (Date.parse(b.createTime ?? "") || 0) - (Date.parse(a.createTime ?? "") || 0)
      );
      activeIndex.value = 0;
      activeAnnouncement.value = announcements.value[0];
    } else {
      announcements.value = [];
      activeAnnouncement.value = null;
    }
  } catch (error) {
    console.error("加载公告失败:", error);
  } finally {
    loading.value = false;
  }
};

const showAllAnnouncements = () => {
  router.push("/announcements");
};

const setActiveAnnouncement = (index: number) => {
  activeIndex.value = index;
  activeAnnouncement.value = announcements.value[index] ?? null;
};

const stripMarkdown = (raw?: string) => {
  if (!raw) return "";
  return raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*`_~>]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

const formatTime = (time?: string) => {
  if (!time) return "";
  const date = dayjs(time);
  const diffHours = dayjs().diff(date, "hour");
  if (diffHours < 1) return "刚刚";
  if (diffHours < 24) return `${diffHours} 小时前`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} 天前`;
  return date.format("YYYY-MM-DD");
};

const formatShortDate = (time?: string) => {
  if (!time) return "";
  return dayjs(time).format("MM-DD");
};

onMounted(() => {
  loadAnnouncements();
});
</script>

<style lang="less" scoped>
.announcement-view {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 16px;
}

.module-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;

  .header-icon {
    font-size: 16px;
    color: var(--soj-accent);
  }

  .title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: var(--soj-ink-primary);
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.active-notice {
  padding: 12px 14px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
}

.notice-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: var(--soj-radius-sm);
  color: var(--soj-tle);
  background: var(--soj-tle-bg);
  margin-bottom: 8px;
}

.notice-title {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--soj-ink-primary);
}

.notice-text {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--soj-ink-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notice-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: var(--soj-ink-muted);

  .meta-item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
}

.empty-state {
  text-align: center;
  padding: 24px 12px;
  color: var(--soj-ink-muted);

  .empty-icon {
    font-size: 24px;
    margin-bottom: 6px;
  }

  .empty-text {
    margin: 0;
    font-size: 13px;
  }
}

.notice-list {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--soj-border);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.notice-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: var(--soj-radius-sm);
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--soj-bg-hover);
  }

  &.active {
    background: var(--soj-accent-soft);

    .row-dot {
      background: var(--soj-accent);
    }

    .row-title {
      color: var(--soj-accent);
      font-weight: 600;
    }
  }
}

.row-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--soj-border-strong);
  flex-shrink: 0;
}

.row-title {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: var(--soj-ink-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-time {
  font-size: 11px;
  color: var(--soj-ink-muted);
  flex-shrink: 0;
}
</style>
