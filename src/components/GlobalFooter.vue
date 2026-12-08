<template>
  <footer class="soj-footer">
    <div class="footer-inner">
      <div class="footer-row footer-top">
        <div class="footer-brand">
          <span class="brand-mark">
            <icon-code-square class="brand-icon" />
          </span>
          <span class="brand-name">SOJ</span>
          <span class="brand-sep">·</span>
          <span class="brand-tagline">在线编程评测与竞赛平台</span>
        </div>

        <nav class="footer-nav" aria-label="页脚链接">
          <router-link to="/questions" class="footer-link">题库</router-link>
          <router-link to="/problemSets" class="footer-link">题单</router-link>
          <router-link to="/contests" class="footer-link">竞赛</router-link>
          <router-link to="/announcements" class="footer-link">公告</router-link>
        </nav>
      </div>

      <div class="footer-row footer-bottom">
        <span class="copyright">&copy; 2026 SOJ. All rights reserved.</span>
        <span class="platform-note">Built for algorithmic practice &amp; competitive programming</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { IconCodeSquare } from "@arco-design/web-vue/es/icon";
</script>

<style lang="less" scoped>
.soj-footer {
  background-color: var(--soj-bg-surface);
  border-top: 1px solid var(--soj-border);
  color: var(--soj-ink-secondary);
}

.footer-inner {
  max-width: var(--soj-content-max-width);
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-top {
  padding-bottom: 14px;
  border-bottom: 1px solid var(--soj-border-subtle);
}

.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  background-color: var(--soj-accent);
  color: #ffffff;
}

.brand-icon {
  font-size: 13px;
}

.brand-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--soj-ink-primary);
}

.brand-sep {
  color: var(--soj-border-strong);
}

.brand-tagline {
  font-size: 13px;
  color: var(--soj-ink-muted);
}

.footer-nav {
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--soj-ink-secondary);
  text-decoration: none;
  transition: color 0.15s ease;

  &:hover {
    color: var(--soj-accent);
  }
}

.footer-bottom {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

@media (max-width: 640px) {
  .footer-inner {
    padding: 16px;
  }

  .footer-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
