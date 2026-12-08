<template>
  <div class="soj-page catalog-page">
    <div class="soj-container">
      <header class="catalog-header">
        <h1>{{ title }}</h1>
        <span v-if="!error && !(loading && empty)" class="catalog-count tabular-nums">{{ countLabel }}</span>
        <div v-if="$slots.actions" class="catalog-actions"><slot name="actions" /></div>
      </header>

      <section class="soj-surface catalog-list" :aria-label="title">
        <slot name="tools" />
        <a-spin class="catalog-results" :loading="loading" :aria-busy="loading">
          <div v-if="error" class="catalog-state" role="alert">
            <span>{{ error }}</span>
            <a-button size="small" @click="$emit('retry')">
              <template #icon><icon-refresh /></template>重新加载
            </a-button>
          </div>
          <div v-else-if="empty" class="catalog-state">
            <a-empty v-if="!loading" :description="emptyLabel" />
          </div>
          <slot v-else />
        </a-spin>
        <footer v-if="$slots.pagination && !error && !empty" class="catalog-pagination">
          <slot name="pagination" />
        </footer>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  countLabel: string
  loading: boolean
  empty: boolean
  emptyLabel: string
  error: string
}>()
defineEmits<{ retry: [] }>()
</script>

<style lang="less">
.catalog-page {
  .catalog-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    min-height: 34px;
    margin-bottom: 18px;

    h1 {
      margin: 0;
      color: var(--soj-ink-primary);
      font-size: 22px;
      line-height: 1.4;
    }
  }
  .catalog-count {
    color: var(--soj-ink-secondary);
    font-size: 13px;
  }
  .catalog-actions { margin-left: auto; }
  .catalog-list { overflow: hidden; }
  .catalog-results { display: block; }
  .catalog-state {
    min-height: 180px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: var(--soj-ink-secondary);
  }
  .catalog-rows { margin: 0; padding: 0; list-style: none; }
  .catalog-rows > li + li { border-top: 1px solid var(--soj-border); }
  .catalog-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--detail-width) 96px;
    align-items: center;
    gap: 12px 28px;
    padding: 18px 20px;
    overflow-wrap: anywhere;
  }
  .catalog-row:hover, .catalog-row:focus-within { background: var(--soj-bg-hover); }
  .catalog-heading {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px 10px;
  }
  .catalog-title {
    color: var(--soj-ink-primary);
    font-size: 16px;
    font-weight: 600;
    line-height: 1.5;
    text-decoration: none;
  }
  .catalog-description, .catalog-meta {
    color: var(--soj-ink-secondary);
    font-size: 13px;
    line-height: 1.6;
  }
  .catalog-description { display: block; margin: 5px 0 0; }
  .catalog-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 16px;
    margin-top: 6px;
  }
  .catalog-meta > span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .catalog-type {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    color: var(--soj-ink-secondary);
    background: var(--soj-bg-subtle);
    font-size: 12px;
    font-weight: 500;
    line-height: 1.5;
  }
  .catalog-link {
    display: inline-flex;
    align-items: center;
    justify-self: end;
    gap: 5px;
    color: var(--soj-accent);
    font-size: 13px;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
  }
  a:focus-visible, button:focus-visible {
    outline: 2px solid var(--soj-accent);
    outline-offset: -2px;
  }
  .catalog-pagination {
    display: flex;
    justify-content: flex-end;
    padding: 12px 20px;
    border-top: 1px solid var(--soj-border);

    .arco-pagination { flex-wrap: wrap; justify-content: flex-end; row-gap: 8px; }
  }

  @media (max-width: 860px) {
    .catalog-row { grid-template-columns: minmax(0, 1fr) auto; gap: 12px; }
    .catalog-main { grid-column: 1 / -1; }
  }
  @media (max-width: 600px) {
    .catalog-row, .catalog-pagination { padding: 14px; }
  }
}
</style>
