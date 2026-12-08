import { defineStore } from "pinia";
import { ref, computed } from "vue";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "soj-theme";

function readInitialTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "dark" ? "dark" : "light";
}

export const useThemeStore = defineStore("theme", () => {
  const mode = ref<ThemeMode>(readInitialTheme());

  const isDark = computed<boolean>(() => mode.value === "dark");

  function applyTheme(nextMode: ThemeMode): void {
    mode.value = nextMode;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    }
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = nextMode;
      if (nextMode === "dark") {
        document.body.setAttribute("arco-theme", "dark");
      } else {
        document.body.removeAttribute("arco-theme");
      }
    }
  }

  function initTheme(): void {
    applyTheme(mode.value);
  }

  function setTheme(nextMode: ThemeMode): void {
    applyTheme(nextMode);
  }

  function toggleTheme(): void {
    applyTheme(mode.value === "dark" ? "light" : "dark");
  }

  return {
    mode,
    isDark,
    initTheme,
    setTheme,
    toggleTheme,
  };
});
