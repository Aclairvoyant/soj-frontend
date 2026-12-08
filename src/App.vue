<template>
  <div id="app">
    <template v-if="route.path.startsWith('/user')">
      <router-view />
    </template>
    <template v-else>
      <BasicLayout />
    </template>
    <!-- 全局通知组件 -->
    <NotificationToast ref="notificationRef" />
  </div>
</template>

<script setup lang="ts">
import { onUnmounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import BasicLayout from "@/layouts/BasicLayout.vue";
import NotificationToast from "@/components/NotificationToast.vue";
import { useUserStore, useMessageStore } from "@/stores";
import {
  messageWebSocket,
  EnhancedMessageWebSocket,
} from "@/services/websocket/EnhancedWebSocketManager";

const route = useRoute();
const userStore = useUserStore();
const messageStore = useMessageStore();
const notificationRef = ref<InstanceType<typeof NotificationToast> | null>(null);

let listenersAttached = false;

const handleNewMessage = (messageData: any) => {
  if (notificationRef.value) {
    notificationRef.value.handleWebSocketMessage({
      type: "message",
      data: messageData,
    });
  }
  if (messageData) {
    messageStore.addIncomingMessage(messageData);
  }
  messageStore.loadUnreadCounts();
};

const handleConnected = () => {
  messageStore.setWsConnected(true);
  messageStore.setWsReconnecting(false);
};

const handleDisconnected = () => {
  messageStore.setWsConnected(false);
};

const handleConnectionError = () => {
  messageStore.setWsReconnecting(true);
};

const handleReconnectFailed = () => {
  messageStore.setWsReconnecting(false);
};

const handleSystemBroadcast = (data: any) => {
  if (notificationRef.value) {
    notificationRef.value.handleWebSocketMessage({
      type: "systemBroadcast",
      data,
    });
  }
};

const handleContestUpdate = (data: any) => {
  console.log("比赛更新:", data);
};

const attachWsListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;
  messageWebSocket.on("newMessage", handleNewMessage);
  messageWebSocket.on("connected", handleConnected);
  messageWebSocket.on("disconnected", handleDisconnected);
  messageWebSocket.on("connectionError", handleConnectionError);
  messageWebSocket.on("reconnectFailed", handleReconnectFailed);
  messageWebSocket.on("systemBroadcast", handleSystemBroadcast);
  messageWebSocket.on("contestUpdate", handleContestUpdate);
};

const detachWsListeners = () => {
  if (!listenersAttached) return;
  listenersAttached = false;
  messageWebSocket.off("newMessage", handleNewMessage);
  messageWebSocket.off("connected", handleConnected);
  messageWebSocket.off("disconnected", handleDisconnected);
  messageWebSocket.off("connectionError", handleConnectionError);
  messageWebSocket.off("reconnectFailed", handleReconnectFailed);
  messageWebSocket.off("systemBroadcast", handleSystemBroadcast);
  messageWebSocket.off("contestUpdate", handleContestUpdate);
};

const connectWebSocket = async (userId: number | string) => {
  try {
    attachWsListeners();
    messageWebSocket.connectGeneral(userId);
    void EnhancedMessageWebSocket.requestNotificationPermission().catch(() => {});
    await messageStore.loadUnreadCounts();
  } catch (error) {
    console.error("Failed to initialize WebSocket:", error);
  }
};

const disconnectWebSocket = () => {
  detachWsListeners();
  messageWebSocket.disconnect();
  messageStore.resetState();
};

watch(
  () => [userStore.isLoggedIn, userStore.loginUser.id] as const,
  ([loggedIn, userId]) => {
    if (loggedIn && userId !== undefined && userId !== null) {
      connectWebSocket(userId);
    } else {
      disconnectWebSocket();
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  detachWsListeners();
  messageWebSocket.disconnect();
});
</script>

<style scoped>
#app {
  min-height: 100vh;
}
</style>
