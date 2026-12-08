<template>
  <div class="no-auth-container">
    <div class="error-card">
      <div class="error-badge">
        <icon-lock class="lock-icon" />
      </div>

      <h1 class="error-title">访问受限</h1>
      <p class="error-subtitle">当前账户暂无权限访问该页面，或页面不存在。</p>
      <p class="error-description">
        请确认已使用具备相应权限的账号登录；如需开通管理员或分布式控制台权限，请联系系统管理员。
      </p>

      <div class="action-buttons">
        <a-button type="primary" @click="goHome">
          <template #icon><icon-home /></template>
          回到首页
        </a-button>
        <a-button @click="goBack">
          <template #icon><icon-arrow-left /></template>
          返回上页
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { IconLock, IconArrowLeft, IconHome } from "@arco-design/web-vue/es/icon";

const router = useRouter();
const goBack = () => router.go(-1);
const goHome = () => router.push("/");
</script>

<style lang="less" scoped>
.no-auth-container {
  min-height: calc(100vh - var(--soj-header-height, 56px) - 120px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: var(--soj-bg-page);
}

.error-card {
  width: 100%;
  max-width: 460px;
  padding: 36px 32px;
  text-align: center;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-lg);
}

.error-badge {
  width: 56px;
  height: 56px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--soj-radius-md);
  background: var(--soj-wa-bg);
  color: var(--soj-wa);
}

.lock-icon {
  font-size: 26px;
}

.error-title {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 700;
  color: var(--soj-ink-primary);
}

.error-subtitle {
  margin: 0 0 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--soj-ink-secondary);
}

.error-description {
  margin: 0 0 24px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--soj-ink-muted);
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
}
</style>
