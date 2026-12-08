<template>
  <a-layout-footer class="footer">
    <span class="footer-copy">© 2026 SOJ Online Judge ·</span>
    <a
      href="https://github.com/Aclairvoyant"
      target="_blank"
      rel="noopener noreferrer"
      class="footer-link"
    >
      @Aclairvoyant
    </a>
  </a-layout-footer>
</template>

<script lang="ts" setup></script>

<style lang="less" scoped>
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  background: transparent;
  font-size: 13px;
  color: var(--soj-ink-muted);
}

.footer-link {
  color: var(--soj-ink-secondary);
  text-decoration: none;
  font-weight: 500;

  &:hover {
    color: var(--soj-accent);
  }
}
</style>
