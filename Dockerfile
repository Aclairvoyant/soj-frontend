# ==============================================================================
# SOJ Frontend Multi-Stage Dockerfile (Node 20 Vite Build -> Nginx 1.27 Alpine)
# ==============================================================================

FROM node:20-alpine AS builder
WORKDIR /build

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY . .

# 生产镜像默认使用空 BASE，由 Nginx 同源反代 /api 与 /api/websocket，免 CORS 烦恼
# 为 Vite 打包 monaco-editor / echarts / 中文字体 提高 V8 堆上限，避免容器默认 ~500MB OOM
ARG VITE_API_BASE_URL=""
ARG VITE_WS_BASE_URL=""
ARG NODE_MAX_OLD_SPACE_SIZE=3072
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_WS_BASE_URL=${VITE_WS_BASE_URL} \
    NODE_OPTIONS="--max-old-space-size=${NODE_MAX_OLD_SPACE_SIZE}"

RUN npm run build

FROM nginx:1.27-alpine AS runtime

RUN apk add --no-cache curl tzdata
ENV TZ=Asia/Shanghai

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /build/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -sf "http://127.0.0.1/nginx-health" > /dev/null || exit 1
