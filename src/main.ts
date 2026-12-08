import { createApp } from "vue";
import ArcoVue from "@arco-design/web-vue";
import ArcoVueIcon from "@arco-design/web-vue/es/icon";
import "@arco-design/web-vue/dist/arco.css";
import "@/styles/tokens.less";
import "@/styles/global.less";
import "@/styles/distributed.less";
import "@/utils/dayjs";
import "@/plugins/axios";
import App from "./App.vue";
import router from "./router";
import pinia, { useThemeStore } from "./stores";
import "@/access/index";

const app = createApp(App);

app.use(pinia);
useThemeStore(pinia).initTheme();

app.use(ArcoVue).use(ArcoVueIcon).use(router).mount("#app");
