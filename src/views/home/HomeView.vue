<template>
  <div id="homeView">
    <div class="home-container">
      <!-- Compact Functional Welcome Strip -->
      <section class="welcome-strip">
        <div class="welcome-info">
          <div class="welcome-heading">
            <h1 class="welcome-title">
              {{ greetingText }}
            </h1>
            <span v-if="checkInStreak > 0 || todayChecked" class="streak-badge tabular-nums">
              <icon-fire class="streak-icon" />
              <span>连续打卡 {{ checkInStreak }} 天</span>
            </span>
            <span v-else-if="userStore.isLoggedIn" class="streak-badge streak-badge--idle">
              <icon-calendar class="streak-icon" />
              <span>今日待打卡</span>
            </span>
          </div>
          <p class="welcome-subtitle">
            算法训练、在线评测、竞赛竞技与技术讨论一体化工作区
          </p>
        </div>

        <div class="welcome-actions">
          <a-button type="primary" @click="router.push('/questions')">
            <template #icon><icon-code /></template>
            开始刷题
          </a-button>
          <a-button @click="router.push('/contests')">
            <template #icon><icon-trophy /></template>
            参加竞赛
          </a-button>
          <a-button @click="router.push('/add/post')">
            <template #icon><icon-edit /></template>
            发布帖子
          </a-button>
        </div>
      </section>

      <!-- Main 2-Column Workspace Grid (17 / 7) -->
      <a-row :gutter="[20, 20]" class="main-grid">
        <a-col :xs="24" :lg="17">
          <PostView :key="userStore.loginUser.id ?? 'guest'" />
        </a-col>

        <a-col :xs="24" :lg="7">
          <div class="right-rail">
            <AnnouncementView />
            <CheckInCalendar
              :checkInDays="checkInDays"
              :todayChecked="todayChecked"
            />
            <QuickNavigation />
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { consecutiveDays } from "@/utils/checkin";
import {
  IconCalendar,
  IconCode,
  IconEdit,
  IconFire,
  IconTrophy,
} from "@arco-design/web-vue/es/icon";
import PostView from "@/views/home/PostView.vue";
import AnnouncementView from "@/views/home/AnnouncementView.vue";
import CheckInCalendar from "@/components/CheckInCalendar.vue";
import QuickNavigation from "@/components/QuickNavigation.vue";
import { Service } from "@/../generated/services/Service";
import { useUserStore } from "@/stores";

const router = useRouter();
const userStore = useUserStore();

const checkInDays = ref<string[]>([]);
const todayChecked = ref(false);

const greetingText = computed(() => {
  if (userStore.isLoggedIn && userStore.loginUser.userName) {
    return `欢迎回来，${userStore.loginUser.userName}`;
  }
  return "SOJ 在线判题与算法社区";
});

const checkInStreak = computed(() => consecutiveDays(checkInDays.value));

watch(
  () => userStore.loginUser.id,
  async (userId, _previous, onCleanup) => {
    checkInDays.value = [];
    todayChecked.value = false;
    if (!userId) return;
    let active = true;
    onCleanup(() => { active = false; });
    try {
      const res = await Service.getCheckinListUsingGet();
      if (active && res.code === 200 && res.data) {
        checkInDays.value = res.data.checkInDays || [];
        todayChecked.value = Boolean(res.data.todayChecked);
      }
    } catch {
      // An unavailable record must never show the previous account's history.
    }
  },
  { immediate: true }
);
</script>

<style lang="less" scoped>
#homeView {
  width: 100%;
  min-height: calc(100vh - var(--soj-header-height));
  background: var(--soj-bg-page);
  padding: 20px 24px 36px;
}

.home-container {
  max-width: var(--soj-content-max-width);
  margin: 0 auto;
}

.welcome-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 18px 22px;
  margin-bottom: 20px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
}

.welcome-info {
  min-width: 0;
  flex: 1;
}

.welcome-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 4px;
}

.welcome-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--soj-ink-primary);
}

.streak-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  border-radius: var(--soj-radius-sm);
  font-size: 12px;
  font-weight: 600;
  color: var(--soj-ac);
  background: var(--soj-ac-bg);

  .streak-icon {
    font-size: 13px;
  }

  &--idle {
    color: var(--soj-ink-secondary);
    background: var(--soj-bg-subtle);
  }
}

.welcome-subtitle {
  margin: 0;
  font-size: 13px;
  color: var(--soj-ink-secondary);
}

.welcome-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

.right-rail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

@media (max-width: 768px) {
  #homeView {
    padding: 16px 12px 28px;
  }

  .welcome-strip {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
  }

  .welcome-actions {
    width: 100%;
  }
}
</style>
