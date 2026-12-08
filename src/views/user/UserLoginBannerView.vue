<template>
  <div class="banner">
    <div class="banner-inner">
      <div class="banner-eyebrow font-mono">SOJ · ONLINE JUDGE</div>
      <h1 class="banner-title">面向算法竞赛与日常刷题的<br />高性能在线评测平台</h1>
      <p class="banner-subtitle">
        支持多语言容器隔离评测、ACM / OI / IOI 三赛制实时榜单与分布式判题集群调度。
      </p>

      <div class="banner-highlights">
        <div class="highlight-card">
          <icon-code class="highlight-icon" />
          <div>
            <div class="highlight-title">沉浸式分栏 IDE</div>
            <div class="highlight-desc">Monaco 编辑器、多语言模板、本地草稿与实时自测控制台</div>
          </div>
        </div>
        <div class="highlight-card">
          <icon-trophy class="highlight-icon" />
          <div>
            <div class="highlight-title">多赛制竞赛系统</div>
            <div class="highlight-desc">完整覆盖 ACM 罚时榜、OI / IOI 子任务计分与虚拟参赛</div>
          </div>
        </div>
        <div class="highlight-card">
          <icon-cloud class="highlight-icon" />
          <div>
            <div class="highlight-title">分布式安全沙箱</div>
            <div class="highlight-desc">容器隔离执行与负载均衡调度，稳定支撑高并发评测</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { IconCode, IconTrophy, IconCloud } from "@arco-design/web-vue/es/icon";
</script>

<style lang="less" scoped>
.banner {
  width: 100%;
  padding: 12px 0;
}

.banner-inner {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.banner-eyebrow {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--soj-accent);
}

.banner-title {
  margin: 0;
  font-size: 32px;
  line-height: 1.28;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--soj-ink-primary);
}

.banner-subtitle {
  margin: 0;
  font-size: 15px;
  line-height: 1.65;
  color: var(--soj-ink-secondary);
}

.banner-highlights {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.highlight-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
}

.highlight-icon {
  flex-shrink: 0;
  margin-top: 2px;
  font-size: 18px;
  color: var(--soj-accent);
}

.highlight-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.highlight-desc {
  margin-top: 2px;
  font-size: 13px;
  color: var(--soj-ink-secondary);
  line-height: 1.5;
}
</style>
