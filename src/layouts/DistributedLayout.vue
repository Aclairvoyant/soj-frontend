<template>
  <div class="distributed-layout">
    <aside class="distributed-sidebar">
      <div class="sidebar-brand">
        <span class="sidebar-icon"><icon-cloud /></span>
        <div>
          <div class="sidebar-title">分布式判题中心</div>
          <div class="sidebar-subtitle">集群调度与实时监控</div>
        </div>
      </div>
      <nav class="distributed-menu" aria-label="分布式判题导航">
        <div v-for="group in groups" :key="group.label" class="sidebar-group">
          <div class="sidebar-group-title">{{ group.label }}</div>
          <router-link v-for="item in group.items" :key="item.path" :to="`/distributed/${item.path}`" class="sidebar-link">
            <component :is="item.icon" />
            {{ item.label }}
          </router-link>
        </div>
      </nav>
    </aside>

    <main class="distributed-main">
      <div class="distributed-canvas" :class="{ 'distributed-canvas--wide': route.path === '/distributed/monitor-screen' }">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
import {
  IconCloud, IconDashboard, IconComputer, IconSwap, IconOrderedList,
  IconBarChart, IconExclamationCircle, IconSettings,
} from "@arco-design/web-vue/es/icon";

const route = useRoute();
const groups = [
  {
    label: "监控与总览",
    items: [
      { path: "dashboard", label: "总览仪表盘", icon: IconDashboard },
      { path: "monitor-screen", label: "实时监控大屏", icon: IconBarChart },
    ],
  },
  {
    label: "集群与调度",
    items: [
      { path: "nodes", label: "判题节点管理", icon: IconComputer },
      { path: "task-queue", label: "任务队列管理", icon: IconOrderedList },
      { path: "alerts", label: "系统告警管理", icon: IconExclamationCircle },
    ],
  },
  {
    label: "策略与配置",
    items: [
      { path: "load-balance", label: "负载均衡配置", icon: IconSwap },
      { path: "system-config", label: "系统参数配置", icon: IconSettings },
    ],
  },
];
</script>

<style lang="less" scoped>
.distributed-layout { display: flex; background: var(--soj-bg-page); }
.distributed-sidebar {
  box-sizing: border-box;
  position: sticky;
  top: var(--soj-header-height);
  align-self: flex-start;
  width: 228px;
  height: calc(100vh - var(--soj-header-height));
  flex: none;
  overflow-y: auto;
  background: var(--soj-bg-surface);
  border-right: 1px solid var(--soj-border);
}
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 16px;
  border-bottom: 1px solid var(--soj-border);
}
.sidebar-icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-accent-soft);
  color: var(--soj-accent);
}
.sidebar-title { color: var(--soj-ink-primary); font-weight: 700; font-size: 14px; }
.sidebar-subtitle { color: var(--soj-ink-muted); font-size: 12px; margin-top: 3px; }
.distributed-menu { padding: 14px 10px; display: grid; gap: 16px; }
.sidebar-group { display: grid; gap: 3px; }
.sidebar-group-title { padding: 3px 10px; color: var(--soj-ink-muted); font-size: 11px; }
.sidebar-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  font-size: 13px;
  text-decoration: none;
  white-space: nowrap;
  color: var(--soj-ink-secondary);
  border-radius: var(--soj-radius-sm);
  &:hover { color: var(--soj-ink-primary); background: var(--soj-bg-hover); }
  &.router-link-exact-active { color: var(--soj-accent); background: var(--soj-accent-soft); font-weight: 600; }
}
.distributed-main { flex: 1; min-width: 0; padding: 24px 28px 36px; }
.distributed-canvas { max-width: 1440px; margin-inline: auto; }
.distributed-canvas--wide { max-width: none; }

@media (max-width: 960px) {
  .distributed-layout { flex-direction: column; }
  .distributed-sidebar {
    position: static;
    width: 100%;
    height: auto;
    border-right: 0;
    border-bottom: 1px solid var(--soj-border);
  }
  .sidebar-brand, .sidebar-group-title { display: none; }
  .distributed-menu { display: flex; gap: 6px; padding: 8px 12px; overflow-x: auto; scrollbar-width: none; }
  .sidebar-group { display: flex; gap: 6px; }
  .sidebar-link { border-radius: 999px; }
  .distributed-main { padding: 16px 16px 28px; }
}
</style>
