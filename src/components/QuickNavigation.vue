<template>
  <section class="quick-navigation">
    <div class="nav-header">
      <icon-compass class="header-icon" />
      <h3 class="title">快速导航</h3>
    </div>

    <div class="nav-list">
      <button
        v-for="item in navItems"
        :key="item.path"
        type="button"
        class="nav-item"
        @click="router.push(item.path)"
      >
        <div class="nav-icon">
          <component :is="item.icon" />
        </div>
        <div class="nav-info">
          <div class="nav-title">{{ item.title }}</div>
          <div class="nav-desc">{{ item.description }}</div>
        </div>
        <icon-right class="nav-arrow" />
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import {
  IconBook,
  IconCode,
  IconCompass,
  IconDashboard,
  IconRight,
  IconTrophy,
} from "@arco-design/web-vue/es/icon";

const router = useRouter();

const navItems = [
  {
    title: "题目列表",
    description: "按难度与标签刷题训练",
    icon: IconCode,
    path: "/questions",
  },
  {
    title: "题单训练",
    description: "系统化专题练习合集",
    icon: IconBook,
    path: "/problemSets",
  },
  {
    title: "比赛列表",
    description: "参加线上算法竞赛与排名",
    icon: IconTrophy,
    path: "/contests",
  },
  {
    title: "个人工作台",
    description: "查看提交统计与做题进度",
    icon: IconDashboard,
    path: "/workplace",
  },
];
</script>

<style lang="less" scoped>
.quick-navigation {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 16px;
}

.nav-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;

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

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.nav-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-surface);
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;

  &:hover {
    background: var(--soj-bg-hover);
    border-color: var(--soj-accent);

    .nav-arrow {
      color: var(--soj-accent);
      transform: translateX(2px);
    }
  }
}

.nav-icon {
  width: 34px;
  height: 34px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-accent-soft);
  color: var(--soj-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.nav-info {
  flex: 1;
  min-width: 0;

  .nav-title {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--soj-ink-primary);
    margin-bottom: 2px;
  }

  .nav-desc {
    font-size: 12px;
    color: var(--soj-ink-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.nav-arrow {
  font-size: 14px;
  color: var(--soj-ink-muted);
  flex-shrink: 0;
  transition: color 0.15s ease, transform 0.15s ease;
}
</style>
