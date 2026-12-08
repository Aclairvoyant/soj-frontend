<template>
  <section class="welcome-banner">
    <div class="welcome-left">
      <div class="welcome-icon">
        <icon-code-block />
      </div>
      <div class="welcome-text">
        <h2 class="welcome-title">
          你好，{{ userStore.loginUser.userName || "同学" }}
        </h2>
        <p class="welcome-quote">
          <span>{{ dailyQuote }}</span>
          <a-button
            type="text"
            size="mini"
            :loading="loading"
            class="quote-btn"
            title="换一句"
            @click="fetchDailyQuote"
          >
            <template #icon><icon-refresh /></template>
          </a-button>
        </p>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { IconCodeBlock, IconRefresh } from "@arco-design/web-vue/es/icon";
import { useUserStore } from "@/stores";

const FALLBACK_QUOTES = [
  "保持稳定节奏，每天解决一道有思考深度的算法题。",
  "写出正确代码只是起点，理解复杂度与边界才是工程力。",
  "把每一次 Wrong Answer 当作定位逻辑盲区的最佳反馈。",
  "持续积累数据结构模板与解题直觉，长期复利自然显现。",
];

const userStore = useUserStore();
const dailyQuote = ref(FALLBACK_QUOTES[0]);
const loading = ref(false);
let fallbackIndex = 0;

const pickFallbackQuote = () => {
  fallbackIndex = (fallbackIndex + 1) % FALLBACK_QUOTES.length;
  dailyQuote.value = FALLBACK_QUOTES[fallbackIndex];
};

const fetchDailyQuote = async () => {
  loading.value = true;
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3000);
    const response = await fetch("https://v1.hitokoto.cn/?c=i&encode=json", {
      method: "GET",
      mode: "cors",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    window.clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data?.hitokoto) {
        dailyQuote.value = data.hitokoto;
        return;
      }
    }
    pickFallbackQuote();
  } catch {
    pickFallbackQuote();
  } finally {
    loading.value = false;
  }
};

defineExpose({ refresh: fetchDailyQuote });

onMounted(() => {
  fetchDailyQuote();
});
</script>

<style lang="less" scoped>
.welcome-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
}

.welcome-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.welcome-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-accent-soft);
  color: var(--soj-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.welcome-text {
  min-width: 0;
}

.welcome-title {
  margin: 0 0 3px;
  font-size: 16px;
  font-weight: 700;
  color: var(--soj-ink-primary);
}

.welcome-quote {
  margin: 0;
  font-size: 13px;
  color: var(--soj-ink-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.quote-btn {
  color: var(--soj-ink-muted);
}
</style>
