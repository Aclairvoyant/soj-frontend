import { createPinia } from "pinia";

export const pinia = createPinia();

export { useUserStore } from "./user";
export { useMessageStore } from "./message";
export { useThemeStore } from "./theme";
export type { ThemeMode } from "./theme";
export type { LoginUserState } from "./user";

export default pinia;
