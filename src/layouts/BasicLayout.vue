<template>
  <div id="basicLayout" :class="{ 'ide-mode': isIdeMode }">
    <a-layout class="layout-shell">
      <a-layout-header class="header">
        <GlobalHeader />
      </a-layout-header>
      <a-layout-content class="content" :class="{ 'content-ide': isIdeMode }">
        <router-view />
      </a-layout-content>
      <a-layout-footer v-if="!isIdeMode" class="footer">
        <GlobalFooter />
      </a-layout-footer>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import GlobalHeader from "@/components/GlobalHeader.vue";
import GlobalFooter from "@/components/GlobalFooter.vue";

const route = useRoute();

const isIdeMode = computed(() => {
  const path = route.path;
  return (
    path.startsWith("/view/question/") ||
    /^\/contest\/[^/]+\/problem\/[^/]+/.test(path)
  );
});
</script>

<style lang="less" scoped>
#basicLayout {
  background-color: var(--soj-bg-page);
  color: var(--soj-ink-primary);
  min-height: 100vh;
}

.layout-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--soj-bg-page);
}

#basicLayout .header {
  background-color: transparent;
  line-height: 1;
  margin: 0;
  padding: 0;
  height: var(--soj-header-height);
  flex-shrink: 0;
}

#basicLayout .content {
  flex: 1;
  background-color: transparent;
  padding: 0;
  margin: 0;
  min-height: 0;
}

#basicLayout .content.content-ide {
  height: calc(100vh - var(--soj-header-height));
  overflow: hidden;
}

#basicLayout .footer {
  padding: 0;
  background-color: transparent;
  height: auto;
  flex-shrink: 0;
}

@media (max-width: 960px) {
  #basicLayout .content.content-ide {
    height: auto;
    min-height: calc(100vh - var(--soj-header-height));
    overflow: visible;
  }
}
</style>
