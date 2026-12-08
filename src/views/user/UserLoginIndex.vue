<template>
  <div class="login-container">
    <header class="login-topbar">
      <router-link to="/" class="brand-link">
        <img alt="SOJ Logo" src="@/assets/oj-logow.png" width="28" height="28" class="brand-logo" />
        <span class="brand-name">SOJ</span>
        <span class="brand-divider">/</span>
        <span class="brand-sub">在线编程评测系统</span>
      </router-link>
      <a-button type="text" size="small" class="theme-toggle-btn" @click="themeStore.toggleTheme()">
        <template #icon>
          <icon-sun v-if="themeStore.isDark" />
          <icon-moon v-else />
        </template>
        {{ themeStore.isDark ? "浅色" : "暗色" }}
      </a-button>
    </header>

    <main class="main-content">
      <section class="banner-section">
        <LoginBanner />
      </section>
      <section class="form-section">
        <div class="form-container">
          <LoginForm />
        </div>
      </section>
    </main>

    <footer class="footer-section">
      <Footer />
    </footer>
  </div>
</template>

<script lang="ts" setup>
import Footer from "@/components/LoginFooter.vue";
import LoginBanner from "./UserLoginBannerView.vue";
import LoginForm from "./UserLoginFormView.vue";
import { useThemeStore } from "@/stores/theme";
import { IconSun, IconMoon } from "@arco-design/web-vue/es/icon";

const themeStore = useThemeStore();
</script>

<style lang="less" scoped>
.login-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--soj-bg-page);
  color: var(--soj-ink-primary);
}

.login-topbar {
  height: 56px;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--soj-bg-surface);
  border-bottom: 1px solid var(--soj-border);
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--soj-ink-primary);
}

.brand-logo {
  border-radius: 6px;
  background: #0f172a;
  padding: 2px;
}

.brand-name {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.brand-divider {
  color: var(--soj-border-strong);
}

.brand-sub {
  font-size: 13px;
  color: var(--soj-ink-secondary);
}

.theme-toggle-btn {
  color: var(--soj-ink-secondary);
}

.main-content {
  flex: 1;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 40px 24px;
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 48px;
  align-items: center;
}

.banner-section {
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-section {
  display: flex;
  justify-content: center;
}

.form-container {
  width: 100%;
  max-width: 420px;
}

.footer-section {
  padding: 16px 24px;
  text-align: center;
  border-top: 1px solid var(--soj-border);
  background: var(--soj-bg-surface);
}

@media (max-width: 900px) {
  .main-content {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 24px 16px;
  }

  .banner-section {
    display: none;
  }
}
</style>
