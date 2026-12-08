<template>
  <div class="notification-toast-container">
    <transition-group name="toast" tag="div" class="toast-list">
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="notification-toast"
        :class="[`type-${notification.type}`, `priority-${notification.priority}`]"
        @click="handleClick(notification)"
      >
        <div class="toast-icon">
          <component :is="getIcon(notification.type)" />
        </div>

        <div class="toast-content">
          <div class="toast-title">{{ notification.title }}</div>
          <div v-if="notification.message" class="toast-message">
            {{ notification.message }}
          </div>
          <div class="toast-time tabular-nums">
            {{ formatTime(notification.timestamp) }}
          </div>
        </div>

        <div class="toast-actions">
          <button
            type="button"
            class="close-btn"
            aria-label="关闭通知"
            @click.stop="dismissNotification(notification.id)"
          >
            <IconClose />
          </button>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { messageTarget } from "@/utils/messageTarget";
import {
  IconClose,
  IconMessage,
  IconNotification,
  IconExclamationCircle,
  IconCheckCircle,
  IconInfoCircle,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";

interface ToastNotification {
  id: string;
  type: "message" | "system" | "success" | "warning" | "error" | "info";
  priority: number;
  title: string;
  message?: string;
  timestamp: number;
  duration?: number;
  url?: string;
  data?: any;
}

const router = useRouter();

const notifications = ref<ToastNotification[]>([]);
const maxNotifications = 5;
const defaultDuration = 5000;

const getIcon = (type: string) => {
  const icons: Record<string, any> = {
    message: IconMessage,
    system: IconNotification,
    success: IconCheckCircle,
    warning: IconExclamationCircle,
    error: IconExclamationCircle,
    info: IconInfoCircle,
  };
  return icons[type] || IconNotification;
};

const formatTime = (timestamp: number): string => {
  return dayjs(timestamp).fromNow();
};

const addNotification = (
  notification: Omit<ToastNotification, "id" | "timestamp">
) => {
  const newNotification: ToastNotification = {
    ...notification,
    id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
    timestamp: Date.now(),
  };

  notifications.value.unshift(newNotification);
  if (notifications.value.length > maxNotifications) {
    notifications.value = notifications.value.slice(0, maxNotifications);
  }

  const duration = notification.duration ?? defaultDuration;
  if (duration > 0) {
    setTimeout(() => {
      dismissNotification(newNotification.id);
    }, duration);
  }

  return newNotification.id;
};

const dismissNotification = (id: string) => {
  const index = notifications.value.findIndex((n) => n.id === id);
  if (index > -1) {
    notifications.value.splice(index, 1);
  }
};

const clearAllNotifications = () => {
  notifications.value = [];
};

const handleClick = (notification: ToastNotification) => {
  if (notification.url) {
    router.push(messageTarget(notification) ?? "/message/center");
  }
  dismissNotification(notification.id);
};

const handleWebSocketMessage = (message: any) => {
  let type: ToastNotification["type"] = "message";
  let title = "新消息";

  switch (message.data?.category) {
    case "SYSTEM":
      type = "system";
      title = "系统通知";
      break;
    case "CONTEST":
      type = "info";
      title = "比赛通知";
      break;
    case "RATING":
      type = "success";
      title = "积分通知";
      break;
    case "JUDGE":
      type = "info";
      title = "判题结果";
      break;
    default:
      type = "message";
      title = "新消息";
  }

  let duration = defaultDuration;
  if (message.data?.priority >= 4) {
    duration = 10000;
  } else if (message.data?.priority >= 3) {
    duration = 8000;
  }

  addNotification({
    type,
    priority: message.data?.priority || 2,
    title: message.data?.title || title,
    message: message.data?.content,
    duration,
    url: message.data?.url,
    data: message.data,
  });
};

const handleContestMessage = (message: any) => {
  let type: ToastNotification["type"] = "info";
  let title = "比赛通知";

  switch (message.type) {
    case "submit_result":
      type = message.data?.status === "Accepted" ? "success" : "warning";
      title = message.data?.status === "Accepted" ? "提交通过" : "提交未通过";
      break;
    case "ranking_update":
      type = "info";
      title = "排名更新";
      break;
    case "contest_status_update":
      type = "warning";
      title = "比赛状态更新";
      break;
    case "contest_notification":
      type = message.data?.priority === "high" ? "warning" : "info";
      title = "比赛公告";
      break;
  }

  addNotification({
    type,
    priority: message.data?.priority === "high" ? 4 : 2,
    title: message.data?.title || title,
    message: message.data?.content || getMessage(message),
    duration: type === "success" ? 3000 : defaultDuration,
    data: message.data,
  });
};

const getMessage = (message: any): string => {
  switch (message.type) {
    case "submit_result":
      return `状态: ${message.data?.status}, 用时: ${message.data?.time}ms`;
    case "ranking_update":
      return "比赛排名已更新";
    case "contest_status_update":
      return `比赛状态: ${message.data?.status}`;
    default:
      return message.data?.content || "";
  }
};

defineExpose({
  addNotification,
  dismissNotification,
  clearAllNotifications,
  handleWebSocketMessage,
  handleContestMessage,
});

onMounted(() => {
  window.addEventListener("beforeunload", clearAllNotifications);
});

onUnmounted(() => {
  window.removeEventListener("beforeunload", clearAllNotifications);
  clearAllNotifications();
});
</script>

<style scoped lang="less">
.notification-toast-container {
  position: fixed;
  top: 68px;
  right: 20px;
  z-index: 2000;
  pointer-events: none;

  .toast-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .notification-toast {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-width: 300px;
    max-width: 380px;
    padding: 14px;
    background-color: var(--soj-bg-surface);
    border: 1px solid var(--soj-border);
    border-radius: var(--soj-radius-md);
    box-shadow: var(--soj-shadow-md);
    cursor: pointer;
    pointer-events: auto;
    transition: border-color 0.15s ease, transform 0.15s ease;

    &:hover {
      border-color: var(--soj-border-strong);
      transform: translateY(-1px);
    }

    &.type-message .toast-icon {
      color: var(--soj-accent);
    }

    &.type-system .toast-icon,
    &.type-success .toast-icon {
      color: var(--soj-ac);
    }

    &.type-warning .toast-icon {
      color: var(--soj-tle);
    }

    &.type-error .toast-icon {
      color: var(--soj-wa);
    }

    &.type-info .toast-icon {
      color: var(--soj-ce);
    }

    &.priority-4 {
      border-color: var(--soj-wa);
    }

    .toast-icon {
      font-size: 17px;
      margin-top: 1px;
      flex-shrink: 0;
    }

    .toast-content {
      flex: 1;
      min-width: 0;

      .toast-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--soj-ink-primary);
        margin-bottom: 3px;
        line-height: 1.4;
      }

      .toast-message {
        font-size: 12px;
        color: var(--soj-ink-secondary);
        margin-bottom: 4px;
        line-height: 1.45;
        word-break: break-word;
      }

      .toast-time {
        font-size: 11px;
        color: var(--soj-ink-muted);
      }
    }

    .close-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border: none;
      border-radius: var(--soj-radius-sm);
      background: transparent;
      color: var(--soj-ink-muted);
      cursor: pointer;

      &:hover {
        background-color: var(--soj-bg-hover);
        color: var(--soj-ink-primary);
      }
    }
  }
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

.toast-move {
  transition: transform 0.2s ease;
}

@media (max-width: 480px) {
  .notification-toast-container {
    left: 12px;
    right: 12px;
    top: 64px;

    .notification-toast {
      min-width: auto;
      max-width: none;
    }
  }
}
</style>
