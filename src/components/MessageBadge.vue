<template>
  <div class="message-badge">
    <a-dropdown
      v-model:popup-visible="dropdownVisible"
      trigger="click"
      position="br"
    >
      <a-badge :count="totalUnread" :dot="showDot" :offset="[-4, 4]">
        <button
          type="button"
          class="badge-trigger"
          :class="{ active: dropdownVisible, 'has-unread': totalUnread > 0 }"
          aria-label="消息通知"
        >
          <icon-notification />
        </button>
      </a-badge>

      <template #content>
        <div class="message-dropdown">
          <div class="dropdown-header">
            <span class="title">
              消息通知
              <span v-if="totalUnread > 0" class="unread-pill tabular-nums">
                {{ totalUnread }}
              </span>
            </span>
            <a-button type="text" size="mini" @click="goToMessageCenter">
              查看全部
            </a-button>
          </div>

          <div class="message-list">
            <div v-if="loading" class="state-box">
              <a-spin :size="18" />
              <span>加载中...</span>
            </div>
            <div v-else-if="currentMessages.length === 0" class="state-box">
              <icon-empty class="empty-icon" />
              <span>暂无未读消息</span>
            </div>
            <div v-else class="message-items">
              <div
                v-for="(msg, index) in currentMessages"
                :key="msg.id || `msg-${index}`"
                class="message-item"
                :class="{ unread: msg.status === 0 }"
                @click="handleMessageClick(msg)"
              >
                <div class="message-info">
                  <div class="message-title">{{ msg.title || "系统消息" }}</div>
                  <div class="message-content">{{ msg.content || "" }}</div>
                  <div class="message-time tabular-nums">
                    {{ formatMessageTimeDisplay(msg.createTime) }}
                  </div>
                </div>
                <div class="message-actions">
                  <a-tooltip content="标记已读">
                    <button
                      type="button"
                      class="read-btn"
                      @click.stop="markAsRead(msg)"
                    >
                      <icon-check />
                    </button>
                  </a-tooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </a-dropdown>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useMessageStore } from "@/stores";
import {
  IconCheck,
  IconEmpty,
  IconNotification,
} from "@arco-design/web-vue/es/icon";
import type { UnifiedMessageVO, MessageCategory } from "@/types/message";
import { formatMessageTime } from "@/utils/messageUtils";

interface Props {
  showDot?: boolean;
  maxDisplay?: number;
}

const props = withDefaults(defineProps<Props>(), {
  showDot: false,
  maxDisplay: 5,
});

const router = useRouter();
const messageStore = useMessageStore();

const dropdownVisible = ref(false);
const activeTab = ref<string>("all");
const loading = ref(false);
const unreadMessages = ref<Record<string, UnifiedMessageVO[]>>({});

const totalUnread = computed(() => {
  const count = messageStore.totalUnreadCount;
  return typeof count === "number" ? Math.max(0, count) : 0;
});

const unreadCount = computed(() => messageStore.unreadCounts || {});

const currentMessages = computed(() => {
  if (!unreadMessages.value || typeof unreadMessages.value !== "object") {
    return [];
  }
  const category = activeTab.value === "all" ? "all" : activeTab.value;
  const messages = unreadMessages.value[category] || [];
  const validMessages = Array.isArray(messages)
    ? messages.filter((msg) => msg && (msg.id || msg.title || msg.content))
    : [];
  return validMessages.slice(0, props.maxDisplay);
});

const handleMessageClick = async (msg: any) => {
  try {
    dropdownVisible.value = false;
    if (msg && msg.id && msg.status === 0) {
      await messageStore.markAsRead(msg.id);
    }
    await router.push("/message/center");
  } catch {
    // ignore navigation error
  }
};

const markAsRead = async (msg: any) => {
  try {
    if (msg && msg.id) {
      await messageStore.markAsRead(msg.id);
      await loadUnreadMessages(
        activeTab.value === "all"
          ? undefined
          : (activeTab.value as MessageCategory)
      );
    }
  } catch {
    // ignore error
  }
};

const formatMessageTimeDisplay = (time?: string): string => {
  if (!time) return "刚刚";
  return formatMessageTime(time);
};

const loadUnreadMessages = async (category?: MessageCategory) => {
  try {
    loading.value = true;
    const messages = await messageStore.fetchUnreadMessages({
      category,
      limit: props.maxDisplay * 2,
    });
    const key = category || "all";
    unreadMessages.value = {
      ...unreadMessages.value,
      [key]: Array.isArray(messages) ? messages : [],
    };
  } catch {
    const key = category || "all";
    unreadMessages.value = {
      ...unreadMessages.value,
      [key]: [],
    };
  } finally {
    loading.value = false;
  }
};

const goToMessageCenter = () => {
  dropdownVisible.value = false;
  router.push("/message/center");
};

watch(
  unreadCount,
  () => {
    if (dropdownVisible.value) {
      loadUnreadMessages(
        activeTab.value === "all"
          ? undefined
          : (activeTab.value as MessageCategory)
      );
    }
  },
  { deep: true }
);

watch(dropdownVisible, (visible) => {
  if (visible) {
    loadUnreadMessages();
  }
});

onMounted(async () => {
  try {
    await messageStore.updateUnreadCount();
  } catch {
    // silent fallback
  }
});

onUnmounted(() => {
  dropdownVisible.value = false;
  unreadMessages.value = {};
});
</script>

<style scoped lang="less">
.message-badge {
  display: inline-flex;
  align-items: center;
}

.badge-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--soj-radius-sm);
  border: 1px solid transparent;
  background-color: transparent;
  color: var(--soj-ink-secondary);
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover,
  &.active {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }

  &.has-unread {
    color: var(--soj-accent);
  }
}

.message-dropdown {
  width: 340px;
  max-height: 420px;
  background-color: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  box-shadow: var(--soj-shadow-md);
  overflow: hidden;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid var(--soj-border);
  background-color: var(--soj-bg-subtle);

  .title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--soj-ink-primary);
  }
}

.unread-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background-color: var(--soj-accent-soft);
  color: var(--soj-accent);
  font-size: 11px;
  font-weight: 600;
}

.message-list {
  max-height: 320px;
  overflow-y: auto;
}

.state-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 36px 16px;
  color: var(--soj-ink-muted);
  font-size: 13px;

  .empty-icon {
    font-size: 28px;
    color: var(--soj-border-strong);
  }
}

.message-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--soj-border-subtle);
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: var(--soj-bg-hover);
  }

  &.unread {
    background-color: var(--soj-accent-soft);
  }
}

.message-info {
  flex: 1;
  min-width: 0;
}

.message-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-primary);
  margin-bottom: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.message-content {
  font-size: 12px;
  color: var(--soj-ink-secondary);
  line-height: 1.45;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.message-time {
  font-size: 11px;
  color: var(--soj-ink-muted);
}

.read-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: var(--soj-radius-sm);
  background: transparent;
  color: var(--soj-ac);
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: var(--soj-ac-bg);
  }
}
</style>
