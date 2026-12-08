<template>
  <div class="workplace-container">
    <div class="page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">
            <icon-dashboard class="title-icon" />
            <span>个人数据总览</span>
          </h1>
          <p class="page-subtitle">实时追踪你的刷题进度、提交统计与竞赛积分变化</p>
        </div>
        <div class="header-actions">
          <a-button @click="router.push('/questions')">
            <template #icon><icon-code /></template>
            去刷题
          </a-button>
          <a-button type="primary" :loading="refreshing" @click="handleRefresh">
            <template #icon><icon-refresh /></template>
            刷新数据
          </a-button>
        </div>
      </header>

      <!-- Welcome Strip + KPI Row -->
      <div class="top-stack">
        <Banner ref="bannerRef" />
        <DataPanel ref="dataPanelRef" />
      </div>

      <!-- Main Analytics Grid -->
      <a-row :gutter="[20, 20]" class="main-grid">
        <a-col :xs="24" :lg="8">
          <AboutView />
        </a-col>

        <a-col :xs="24" :lg="16">
          <div class="right-stack">
            <PopularContent ref="popularRef" />
            <CategoriesPercent ref="categoriesRef" />
          </div>
        </a-col>
      </a-row>

      <!-- Full-Width Rating & Points Analytics -->
      <section class="points-section">
        <PointsModule ref="pointsRef" />
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import { IconCode, IconDashboard, IconRefresh } from "@arco-design/web-vue/es/icon";
import { useUserStore } from "@/stores";
import { Service } from "../../../generated";
import Banner from "./components/bannerWorkPlace.vue";
import DataPanel from "./components/data-panel.vue";
import PopularContent from "./components/popular-content.vue";
import CategoriesPercent from "./components/categories-percent.vue";
import AboutView from "./components/aboutView.vue";
import PointsModule from "./components/points-module.vue";

const router = useRouter();
const userStore = useUserStore();
const refreshing = ref(false);

const bannerRef = ref<{ refresh?: () => Promise<void> }>();
const dataPanelRef = ref<{ refresh: () => Promise<void> }>();
const popularRef = ref<{ refresh: () => Promise<void> }>();
const categoriesRef = ref<{ refresh: () => Promise<void> }>();
const pointsRef = ref<{ refresh: () => Promise<void> }>();

const handleRefresh = async () => {
  if (refreshing.value) return;
  refreshing.value = true;
  try {
    const login = await Service.getLoginUserUsingGet();
    if (login.code !== 200 || !login.data?.id) throw new Error("无法刷新当前用户");
    await userStore.getLoginUser(login);
    await Promise.all([
      dataPanelRef.value!.refresh(),
      popularRef.value!.refresh(),
      categoriesRef.value!.refresh(),
      pointsRef.value!.refresh(),
    ]);
    Message.success("工作台数据已刷新");
  } catch {
    Message.error("部分数据刷新失败，请重试");
  } finally {
    refreshing.value = false;
  }
};
</script>

<script lang="ts">
export default {
  name: "DashboardWorkPlace",
};
</script>

<style lang="less" scoped>
.workplace-container {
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
  flex-shrink: 0;
}

.top-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
}

.right-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.points-section {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .workplace-container {
    padding: 16px 12px 28px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
