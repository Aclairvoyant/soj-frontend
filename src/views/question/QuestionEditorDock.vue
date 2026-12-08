<template>
  <div class="dock-workspace" :class="{ 'dock-side': sideOpen }">
    <div class="editor-stage"><slot name="editor" /></div>
    <section class="console-drawer" aria-label="测试面板">
      <header class="console-header" @click="emit('update:open', !open)">
        <details
          ref="menu"
          class="dock-menu"
          @click.stop
          @keydown.esc.prevent="closeMenu(true)"
          @focusout="onMenuFocusOut"
        >
          <summary
            ref="grip"
            draggable="true"
            title="拖动测试面板，或点击选择停靠位置"
            aria-label="测试面板布局"
            @dragstart="startDrag"
            @dragend="endDrag"
          ><icon-drag-dot-vertical /></summary>
          <div class="dock-options">
            <button v-for="item in positions" :key="item.key" type="button"
              :aria-pressed="position === item.key" @click="place(item.key)">
              <component :is="item.icon" />{{ item.label }}
              <icon-check v-if="position === item.key" class="selected" />
            </button>
            <button type="button" class="reset-layout" @click="reset">
              <icon-refresh />恢复默认布局
            </button>
          </div>
        </details>
        <slot name="tabs" />
        <button type="button" class="console-toggle" :aria-expanded="open"
          :aria-label="open ? '收起控制台' : '展开控制台'">
          <icon-down v-if="open" /><icon-up v-else />
        </button>
      </header>
      <div v-show="open" class="console-body"><slot /></div>
    </section>
    <div v-if="dragging" class="dock-targets" aria-hidden="true">
      <div v-for="item in positions" :key="item.key" class="dock-target"
        :class="[item.key, { active: hover === item.key }]"
        @dragover.prevent="hover = item.key" @dragleave="hover = null"
        @drop.prevent.stop="drop(item.key)">
        <span><component :is="item.icon" />{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  IconCheck, IconDown, IconDragDotVertical, IconRefresh, IconToBottom, IconToRight, IconUp,
} from "@arco-design/web-vue/es/icon";

const props = defineProps<{ position: "bottom" | "right"; open: boolean }>();
const emit = defineEmits<{
  (event: "update:position", value: "bottom" | "right"): void;
  (event: "update:open", value: boolean): void;
  (event: "reset"): void;
}>();
const positions = [
  { key: "bottom", label: "停靠在下方", icon: IconToBottom },
  { key: "right", label: "停靠在右侧", icon: IconToRight },
] as const;
const sideOpen = computed(() => props.position === "right" && props.open);
const menu = ref<HTMLDetailsElement>();
const grip = ref<HTMLElement>();
const dragging = ref(false);
const hover = ref<"bottom" | "right" | null>(null);

function closeMenu(focus = false) {
  if (menu.value) menu.value.open = false;
  if (focus) grip.value?.focus();
}
function onMenuFocusOut(e: FocusEvent) {
  if (!menu.value?.contains(e.relatedTarget as Node | null)) closeMenu();
}
function onOutsidePress(e: PointerEvent) {
  if (menu.value?.open && !menu.value.contains(e.target as Node)) closeMenu();
}
onMounted(() => document.addEventListener("pointerdown", onOutsidePress));
onBeforeUnmount(() => document.removeEventListener("pointerdown", onOutsidePress));

function place(position: "bottom" | "right") {
  emit("update:position", position);
  emit("update:open", true);
  closeMenu(true);
}
function reset() {
  emit("reset");
  closeMenu(true);
}
function startDrag(e: DragEvent) {
  if (!e.dataTransfer) return;
  closeMenu();
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("application/x-soj-test-panel", "console");
  dragging.value = true;
}
function endDrag() {
  dragging.value = false;
  hover.value = null;
}
function drop(position: "bottom" | "right") {
  place(position);
  endDrag();
}
</script>

<style scoped lang="less">
.dock-workspace {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.editor-stage { flex: 1; min-width: 0; min-height: 0; overflow: hidden; }
.editor-stage :deep(.soj-code-editor) { min-height: 0; }
.console-drawer {
  flex: none;
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--soj-border);
  background: var(--soj-bg-surface);
}
.console-header {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding: 0 8px;
  background: var(--soj-bg-subtle);
  cursor: pointer;
  user-select: none;
}
.console-toggle, .dock-menu summary {
  display: grid;
  place-items: center;
  padding: 0;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: var(--soj-radius-sm);
  background: transparent;
  color: var(--soj-ink-secondary);
  &:hover { background: var(--soj-bg-hover); color: var(--soj-ink-primary); }
}
.console-toggle { margin-left: auto; cursor: pointer; }
.dock-menu { position: relative; }
.dock-menu summary { cursor: grab; font-size: 16px; list-style: none; }
.dock-menu summary::-webkit-details-marker { display: none; }
.dock-options {
  position: absolute;
  z-index: 5;
  bottom: calc(100% + 4px);
  left: 0;
  padding: 4px;
  min-width: 154px;
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-surface);
  box-shadow: var(--soj-shadow-sm);
  button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 8px;
    border: 0;
    border-radius: 3px;
    background: transparent;
    color: var(--soj-ink-primary);
    font: inherit;
    font-size: 13px;
    cursor: pointer;
    &:hover, &:focus-visible { background: var(--soj-bg-hover); }
  }
  .selected { margin-left: auto; color: var(--soj-accent); }
  .reset-layout { margin-top: 3px; border-top: 1px solid var(--soj-border); }
}
.console-body {
  box-sizing: border-box;
  height: min(176px, 34vh);
  overflow: auto;
  padding: 10px 12px;
  border-top: 1px solid var(--soj-border);
}
.dock-targets { position: absolute; z-index: 8; inset: 0; pointer-events: none; }
.dock-target {
  position: absolute;
  display: grid;
  place-items: center;
  pointer-events: auto;
  border: 1px dashed var(--soj-accent);
  border-radius: var(--soj-radius-sm);
  background: color-mix(in srgb, var(--soj-bg-surface) 85%, transparent);
  color: var(--soj-accent);
  &.bottom { inset: 68% 6px 6px; }
  &.right { inset: 6px 6px calc(32% + 6px) 64%; }
  &.active { border-style: solid; background: var(--soj-accent-soft); }
  span { pointer-events: none; display: flex; align-items: center; gap: 6px; font-size: 13px; }
}
@media (min-width: 961px) {
  .dock-side {
    flex-direction: row;
    .console-drawer {
      width: clamp(220px, 36%, 360px);
      border-top: 0;
      border-left: 1px solid var(--soj-border);
    }
    .console-body { height: 0; flex: 1; }
    .dock-options { top: calc(100% + 4px); bottom: auto; }
    :slotted(.testcase-grid) { grid-template-columns: 1fr; }
  }
}
@media (max-width: 960px) {
  .dock-workspace { flex: none; }
  .editor-stage { height: 440px; flex: none; }
  .dock-menu, .dock-targets { display: none; }
}
</style>
