import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_BASE_URL || "http://localhost:8081";

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    css: {
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
        },
      },
    },
    server: {
      port: 8080,
      host: true,
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
        },
        "/websocket": {
          target: apiTarget,
          ws: true,
          changeOrigin: true,
        },
      },
    },
    build: {
      target: "es2020",
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("KaiShu-normal")) {
              return "pdf-font-kaishu";
            }
            if (id.includes("node_modules")) {
              if (id.includes("node_modules/@arco-design/")) {
                return "arco";
              }
              if (id.includes("node_modules/monaco-editor/")) {
                return "monaco";
              }
              if (
                id.includes("node_modules/echarts/") ||
                id.includes("node_modules/zrender/")
              ) {
                return "echarts";
              }
              if (id.includes("node_modules/md-editor-v3/")) {
                return "md-editor";
              }
            }
            return undefined;
          },
        },
      },
    },
  };
});
