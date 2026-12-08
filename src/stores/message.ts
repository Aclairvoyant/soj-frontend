import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { MessageAPI } from "@/services/api/MessageAPI";
import type { UnifiedMessageVO } from "../../generated/models/UnifiedMessageVO";

export interface PushSettingsState {
  enableWebNotification: boolean;
  enableEmailNotification: boolean;
  enableSMSNotification: boolean;
  mutedCategories: string[];
  mutedUsers: number[];
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}

export const useMessageStore = defineStore("message", () => {
  const messages = ref<UnifiedMessageVO[]>([]);
  const currentPage = ref(1);
  const pageSize = ref(20);
  const total = ref(0);
  const hasMore = ref(true);
  const loading = ref(false);
  let listRequest = 0;

  const unreadCounts = ref<Record<string, number>>({
    INTERACTION: 0,
    SYSTEM: 0,
    CONTEST: 0,
    RATING: 0,
    JUDGE: 0,
  });

  const pushSettings = ref<PushSettingsState>({
    enableWebNotification: true,
    enableEmailNotification: false,
    enableSMSNotification: false,
    mutedCategories: [],
    mutedUsers: [],
    quietHours: {
      enabled: false,
      startTime: "22:00",
      endTime: "08:00",
    },
  });

  const activeCategory = ref("");
  const wsConnected = ref(false);
  const wsReconnecting = ref(false);

  const totalUnreadCount = computed<number>(() => {
    return Object.entries(unreadCounts.value).reduce((sum, [key, value]) => {
      if (key === "total" || typeof value !== "number") {
        return sum;
      }
      return sum + Math.max(0, value);
    }, 0);
  });

  const filteredMessages = computed<UnifiedMessageVO[]>(() => {
    if (!activeCategory.value) {
      return messages.value;
    }
    return messages.value.filter((msg) => msg.category === activeCategory.value);
  });

  const isQuietTime = computed<boolean>(() => {
    if (!pushSettings.value.quietHours.enabled) {
      return false;
    }
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [startH, startM] = pushSettings.value.quietHours.startTime.split(":").map(Number);
    const [endH, endM] = pushSettings.value.quietHours.endTime.split(":").map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    if (startMinutes < endMinutes) {
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    }
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  });

  function getCategoryUnreadCount(category: string): number {
    return unreadCounts.value[category] || 0;
  }

  function addIncomingMessage(message: UnifiedMessageVO): void {
    messages.value.unshift(message);
    if (message.category) {
      unreadCounts.value[message.category] = (unreadCounts.value[message.category] || 0) + 1;
    }
  }

  function setWsConnected(connected: boolean): void {
    wsConnected.value = connected;
  }

  function setWsReconnecting(reconnecting: boolean): void {
    wsReconnecting.value = reconnecting;
  }

  function resetState(): void {
    listRequest++;
    loading.value = false;
    messages.value = [];
    currentPage.value = 1;
    total.value = 0;
    hasMore.value = true;
    unreadCounts.value = {
      INTERACTION: 0,
      SYSTEM: 0,
      CONTEST: 0,
      RATING: 0,
      JUDGE: 0,
    };
    wsConnected.value = false;
    wsReconnecting.value = false;
  }

  async function loadUnreadCounts(): Promise<void> {
    try {
      const response = await MessageAPI.getUnreadCount();
      if (response?.code === 200 && response.data != null) {
        if (typeof response.data === "number" || typeof response.data === "string") {
          unreadCounts.value = {
            ...unreadCounts.value,
            SYSTEM: Number(response.data) || 0,
          };
        } else if (typeof response.data === "object") {
          unreadCounts.value = Object.fromEntries(
            Object.keys(unreadCounts.value).map(key => [key, Number(response.data[key]) || 0])
          );
        }
      }
    } catch (error) {
      console.error("获取未读数量失败:", error);
    }
  }

  async function updateUnreadCount(): Promise<void> {
    await loadUnreadCounts();
  }

  async function fetchUnreadMessages(
    options: { category?: string; limit?: number } = {}
  ): Promise<UnifiedMessageVO[]> {
    try {
      const response = await MessageAPI.getUnreadMessages({
        category: options.category,
        limit: options.limit || 20,
      });
      if (response?.code === 200 && Array.isArray(response.data)) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error("获取未读消息失败:", error);
      return [];
    }
  }

  async function loadMessages(
    options: {
      reset?: boolean;
      category?: string;
      pageNum?: number;
      pageSize?: number;
      status?: number;
    } = {}
  ): Promise<void> {
    const request = ++listRequest;
    loading.value = true;
    try {
      const { reset = true, category = "", pageNum, pageSize: reqPageSize, status } = options;
      const targetPage = pageNum ?? (reset ? 1 : currentPage.value + 1);
      const targetSize = reqPageSize ?? pageSize.value;

      const response = await MessageAPI.getMessages({
        pageNum: targetPage,
        pageSize: targetSize,
        category: category || undefined,
        status,
      });

      if (request !== listRequest) return;
      if (response?.code === 200 && response.data) {
        const records = response.data.records || [];
        const respTotal = Number(response.data.total || 0);
        const respCurrent = Number(response.data.current || targetPage);
        const respPages = Number(response.data.pages || 1);

        if (reset || pageNum !== undefined) {
          messages.value = records;
        } else {
          messages.value.push(...records);
        }
        currentPage.value = respCurrent;
        pageSize.value = targetSize;
        total.value = respTotal;
        hasMore.value = respCurrent < respPages;
      } else throw new Error(response?.message || "加载消息失败");
    } catch (error) {
      console.error("加载消息失败:", error);
      throw error;
    } finally {
      if (request === listRequest) loading.value = false;
    }
  }

  async function markAsRead(messageId: number): Promise<void> {
    const response = await MessageAPI.markAsRead(messageId);
    if (response?.code === 200) {
      const target = messages.value.find((msg) => msg.id === messageId);
      if (target && (target.status === 0 || target.unread === true || target.read === false)) {
        target.status = 1;
        target.read = true;
        target.unread = false;
        target.readTime = new Date().toISOString();
        if (target.category && (unreadCounts.value[target.category] || 0) > 0) {
          unreadCounts.value[target.category]--;
        }
      }
    }
  }

  async function markAsUnread(messageId: number): Promise<{ code: number; message: string }> {
    const response = await MessageAPI.markAsUnread(messageId);
    if (response?.code !== 200 || response.data !== true) throw new Error(response?.message || "标记未读失败");
    const target = messages.value.find((msg) => msg.id === messageId);
    if (target && target.status !== 0) {
      target.status = 0;
      target.read = false;
      target.unread = true;
      target.readTime = undefined;
      if (target.category) {
        unreadCounts.value[target.category] = (unreadCounts.value[target.category] || 0) + 1;
      }
    }
    return { code: 200, message: "success" };
  }

  async function markAllAsRead(category?: string): Promise<void> {
    const response = await MessageAPI.markAllAsRead(category);
    if (response?.code === 200) {
      const nowIso = new Date().toISOString();
      messages.value.forEach((msg) => {
        if (!category || msg.category === category) {
          if (msg.status === 0 || msg.unread === true || msg.read === false) {
            msg.status = 1;
            msg.read = true;
            msg.unread = false;
            msg.readTime = nowIso;
          }
        }
      });

      if (category) {
        unreadCounts.value[category] = 0;
      } else {
        Object.keys(unreadCounts.value).forEach((key) => {
          unreadCounts.value[key] = 0;
        });
      }
    }
  }

  async function deleteMessage(messageId: number): Promise<void> {
    const response = await MessageAPI.deleteMessage(messageId);
    if (response?.code !== 200 || response.data !== true) throw new Error("删除消息失败");
    const index = messages.value.findIndex((msg) => msg.id === messageId);
    if (index !== -1) {
      const [removed] = messages.value.splice(index, 1);
      total.value = Math.max(0, total.value - 1);
      if (removed?.category && (removed.status === 0 || removed.unread === true)
          && unreadCounts.value[removed.category] > 0) {
        unreadCounts.value[removed.category]--;
      }
    }
  }

  async function clearAllMessages(category?: string): Promise<void> {
    const response = await MessageAPI.clearAllMessages(category);
    if (response?.code === 200) {
      if (category) {
        messages.value = messages.value.filter((msg) => msg.category !== category);
        unreadCounts.value[category] = 0;
      } else {
        messages.value = [];
        total.value = 0;
        Object.keys(unreadCounts.value).forEach((key) => {
          unreadCounts.value[key] = 0;
        });
      }
    }
  }

  async function loadPushSettings(): Promise<any> {
    try {
      const response = await MessageAPI.getPushSettings();
      if (response?.code === 200 && response.data) {
        Object.assign(pushSettings.value, response.data);
        return response.data;
      }
      return null;
    } catch (error) {
      console.error("获取推送设置失败:", error);
      return null;
    }
  }

  async function fetchPushSettings(): Promise<any> {
    return await loadPushSettings();
  }

  async function savePushSettings(settings: Record<string, any>): Promise<any> {
    const response = await MessageAPI.updatePushSettings(settings);
    if (response?.code === 200) {
      Object.assign(pushSettings.value, settings);
    }
    return response;
  }

  async function updatePushSettings(settings: Record<string, any>): Promise<any> {
    return await savePushSettings(settings);
  }

  async function initialize(_userId?: number | string): Promise<void> {
    try {
      await Promise.all([loadUnreadCounts(), loadPushSettings()]);
    } catch (error) {
      console.error("消息模块初始化失败:", error);
    }
  }

  async function switchCategory(category: string): Promise<void> {
    activeCategory.value = category;
    await loadMessages({ reset: true, category });
  }

  async function refresh(): Promise<void> {
    await Promise.all([
      loadMessages({ reset: true, category: activeCategory.value }),
      loadUnreadCounts(),
    ]);
  }

  return {
    messages,
    currentPage,
    pageSize,
    total,
    hasMore,
    loading,
    unreadCounts,
    pushSettings,
    activeCategory,
    wsConnected,
    wsReconnecting,
    totalUnreadCount,
    filteredMessages,
    isQuietTime,
    getCategoryUnreadCount,
    addIncomingMessage,
    setWsConnected,
    setWsReconnecting,
    resetState,
    initialize,
    loadMessages,
    loadUnreadCounts,
    updateUnreadCount,
    fetchUnreadMessages,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteMessage,
    clearAllMessages,
    loadPushSettings,
    fetchPushSettings,
    savePushSettings,
    updatePushSettings,
    switchCategory,
    refresh,
  };
});
