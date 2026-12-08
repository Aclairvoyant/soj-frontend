<template>
  <div class="post-view">
    <!-- Top Bar: Section Title + Search -->
    <div class="feed-header">
      <div class="feed-heading">
        <h2 class="section-title">社区讨论</h2>
        <span class="post-count tabular-nums" v-if="total > 0">{{ total }} 篇帖子</span>
      </div>

      <div class="search-bar">
        <a-input
          v-model="searchParams.searchText"
          placeholder="搜索帖子标题或正文..."
          allow-clear
          @press-enter="doSubmit"
          @clear="doSubmit"
          class="search-input"
        >
          <template #prefix>
            <icon-search />
          </template>
        </a-input>
        <a-button type="primary" @click="doSubmit" :loading="searching">
          搜索
        </a-button>
      </div>
    </div>

    <!-- Feed List -->
    <a-spin :loading="loading" class="feed-spin">
      <div v-if="!loading && posts.length === 0" class="empty-feed">
        <icon-message class="empty-icon" />
        <p class="empty-title">暂无匹配的社区帖子</p>
        <p class="empty-desc">尝试切换搜索关键词，或发布一篇新的技术分享</p>
        <a-button type="primary" size="small" @click="router.push('/add/post')">
          发布帖子
        </a-button>
      </div>

      <div v-else class="feed-list">
        <article
          v-for="post in posts"
          :key="post.id"
          class="post-row"
        >
          <div class="post-row-header">
            <div class="author-block">
              <a-avatar :size="32" shape="circle" class="user-avatar">
                <img v-if="post.user?.userAvatar" alt="avatar" :src="post.user.userAvatar" />
                <span v-else>{{ (post.user?.userName || '匿').slice(0, 1) }}</span>
              </a-avatar>
              <span class="username">{{ post.user?.userName || "匿名用户" }}</span>
              <span class="meta-dot">·</span>
              <time class="post-time tabular-nums">{{ formatTime(post.createTime) }}</time>
            </div>

            <div class="post-tags" v-if="post.tagList && post.tagList.length > 0">
              <span
                v-for="tag in post.tagList.slice(0, 3)"
                :key="tag"
                class="tag-chip"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="post-body" @click="goToPostDetail(post)">
            <h3 class="post-title">{{ post.title || "无标题帖子" }}</h3>
            <p class="post-excerpt" :class="{ expanded: post.isExpanded }">
              {{ post.isExpanded ? stripMarkdown(post.content, false) : stripMarkdown(post.content, true) }}
            </p>
          </div>

          <div class="post-footer">
            <div class="post-metrics tabular-nums">
              <button
                type="button"
                class="metric-btn"
                :class="{ active: post.hasThumb, 'metric-btn--like': true }"
                :disabled="post._thumbPending"
                @click.stop="onLikeChange(post)"
              >
                <icon-heart-fill v-if="post.hasThumb" />
                <icon-heart v-else />
                <span>{{ post.thumbNum ?? 0 }}</span>
              </button>

              <button
                type="button"
                class="metric-btn"
                :class="{ active: post.hasFavour, 'metric-btn--star': true }"
                :disabled="post._favourPending"
                @click.stop="onStarChange(post)"
              >
                <icon-star-fill v-if="post.hasFavour" />
                <icon-star v-else />
                <span>{{ post.favourNum ?? 0 }}</span>
              </button>

              <button
                type="button"
                class="metric-btn"
                @click.stop="goToPostDetail(post)"
              >
                <icon-message />
                <span>{{ post.commentNum ?? 0 }}</span>
              </button>
            </div>

            <div class="row-actions">
              <a-button
                v-if="hasLongExcerpt(post.content)"
                type="text"
                size="mini"
                @click.stop="toggleContent(post)"
              >
                {{ post.isExpanded ? "收起" : "展开" }}
              </a-button>
              <a-button
                type="text"
                size="mini"
                @click.stop="goToPostDetail(post)"
              >
                查看详情
                <template #icon><icon-right /></template>
              </a-button>
            </div>
          </div>
        </article>
      </div>
    </a-spin>

    <!-- Pagination -->
    <div v-if="total > 0" class="feed-pagination">
      <a-pagination
        :current="searchParams.current"
        :page-size="searchParams.pageSize"
        :total="total"
        show-total
        show-jumper
        show-page-size
        :page-size-options="[10, 20]"
        @change="onPageChange"
        @page-size-change="onPageSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import dayjs from "@/utils/dayjs";
import { PostVO, Service } from "../../../generated";
import {
  IconHeart,
  IconHeartFill,
  IconMessage,
  IconRight,
  IconSearch,
  IconStar,
  IconStarFill,
} from "@arco-design/web-vue/es/icon";

interface PostListItem extends PostVO {
  isExpanded?: boolean;
  commentNum?: number;
  _thumbPending?: boolean;
  _favourPending?: boolean;
}

const router = useRouter();
const posts = ref<PostListItem[]>([]);
const loading = ref(false);
const searching = ref(false);
const total = ref(0);

const searchParams = ref({
  pageSize: 10,
  current: 1,
  title: "",
  content: "",
  searchText: "",
  tags: [] as string[],
});

/**
 * Strip raw Markdown syntax so feed list cards render clean plain-text excerpts.
 */
const stripMarkdown = (raw: string | undefined, truncate: boolean): string => {
  if (!raw) return "";
  const cleaned = raw
    .replace(/```[\s\S]*?```/g, " [代码片段] ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/\r?\n+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (truncate && cleaned.length > 180) {
    return cleaned.slice(0, 180) + "...";
  }
  return cleaned;
};

const hasLongExcerpt = (raw: string | undefined): boolean => {
  return stripMarkdown(raw, false).length > 180;
};

const toggleContent = (post: PostListItem) => {
  post.isExpanded = !post.isExpanded;
};

const fetchPosts = async (useSearchEndpoint = false) => {
  const activeSearch = useSearchEndpoint || Boolean(searchParams.value.searchText.trim());
  loading.value = true;
  if (useSearchEndpoint) searching.value = true;

  try {
    const res = activeSearch
      ? await Service.listPostVoByPageUsingPost(searchParams.value)
      : await Service.listPostVoByPageUsingPost(searchParams.value);

    if (res.code === 200) {
      total.value = res.data?.total ?? 0;
      const records: PostVO[] = res.data?.records ?? [];
      posts.value = records.map((post) => ({
        ...post,
        hasThumb: Boolean(post.hasThumb),
        hasFavour: Boolean(post.hasFavour),
        thumbNum: post.thumbNum ?? 0,
        favourNum: post.favourNum ?? 0,
        isExpanded: false,
      }));
    } else {
      Message.error(res.message || "加载帖子列表失败");
    }
  } catch (error) {
    console.error("加载帖子失败:", error);
    Message.error("加载帖子失败");
  } finally {
    loading.value = false;
    searching.value = false;
  }
};

const doSubmit = async () => {
  searchParams.value.current = 1;
  await fetchPosts(true);
};

const onPageChange = (page: number) => {
  searchParams.value.current = page;
  fetchPosts();
};

const onPageSizeChange = (pageSize: number) => {
  searchParams.value.pageSize = pageSize;
  searchParams.value.current = 1;
  fetchPosts();
};

const onLikeChange = async (post: PostListItem) => {
  if (!post.id || post._thumbPending) return;

  const prevLiked = Boolean(post.hasThumb);
  const prevCount = post.thumbNum ?? 0;

  post._thumbPending = true;
  post.hasThumb = !prevLiked;
  post.thumbNum = Math.max(0, prevCount + (post.hasThumb ? 1 : -1));

  try {
    const res = await Service.doThumbUsingPost({ postId: post.id });
    if (res.code !== 200) {
      post.hasThumb = prevLiked;
      post.thumbNum = prevCount;
      Message.warning(res.message || "点赞操作失败，请先登录");
    }
  } catch {
    post.hasThumb = prevLiked;
    post.thumbNum = prevCount;
    Message.error("点赞操作失败");
  } finally {
    post._thumbPending = false;
  }
};

const onStarChange = async (post: PostListItem) => {
  if (!post.id || post._favourPending) return;

  const prevFavour = Boolean(post.hasFavour);
  const prevCount = post.favourNum ?? 0;

  post._favourPending = true;
  post.hasFavour = !prevFavour;
  post.favourNum = Math.max(0, prevCount + (post.hasFavour ? 1 : -1));

  try {
    const res = await Service.doPostFavourUsingPost({ postId: post.id });
    if (res.code !== 200) {
      post.hasFavour = prevFavour;
      post.favourNum = prevCount;
      Message.warning(res.message || "收藏操作失败，请先登录");
    }
  } catch {
    post.hasFavour = prevFavour;
    post.favourNum = prevCount;
    Message.error("收藏操作失败");
  } finally {
    post._favourPending = false;
  }
};

const goToPostDetail = (post: PostListItem) => {
  if (!post.id) return;
  router.push({ path: `/post/${post.id}` });
};

const formatTime = (time?: string) => {
  if (!time) return "";
  const date = dayjs(time);
  const diffHours = dayjs().diff(date, "hour");
  if (diffHours < 1) return "刚刚";
  if (diffHours < 24) return `${diffHours} 小时前`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} 天前`;
  return date.format("YYYY-MM-DD");
};

onMounted(() => {
  fetchPosts();
});
</script>

<style lang="less" scoped>
.post-view {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  overflow: hidden;
}

.feed-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--soj-border);
}

.feed-heading {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-shrink: 0;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--soj-ink-primary);
}

.post-count {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  max-width: 380px;

  .search-input {
    flex: 1;
  }
}

.feed-spin {
  display: block;
  width: 100%;
}

.empty-feed {
  padding: 56px 24px;
  text-align: center;

  .empty-icon {
    font-size: 36px;
    color: var(--soj-ink-muted);
    margin-bottom: 10px;
  }

  .empty-title {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 600;
    color: var(--soj-ink-primary);
  }

  .empty-desc {
    margin: 0 0 16px;
    font-size: 13px;
    color: var(--soj-ink-secondary);
  }
}

.feed-list {
  display: flex;
  flex-direction: column;
}

.post-row {
  padding: 18px 20px;
  border-bottom: 1px solid var(--soj-border);
  transition: background-color 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--soj-bg-hover);
  }
}

.post-row-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.author-block {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;

  .user-avatar {
    flex-shrink: 0;
    border: 1px solid var(--soj-border);
    background: var(--soj-accent-soft);
    color: var(--soj-accent);
    font-weight: 600;
  }

  .username {
    font-size: 13px;
    font-weight: 600;
    color: var(--soj-ink-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .meta-dot {
    color: var(--soj-ink-muted);
  }

  .post-time {
    font-size: 12px;
    color: var(--soj-ink-muted);
    white-space: nowrap;
  }
}

.post-tags {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.tag-chip {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: var(--soj-radius-sm);
  color: var(--soj-accent);
  background: var(--soj-accent-soft);
}

.post-body {
  cursor: pointer;
  margin-bottom: 12px;
}

.post-title {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.45;
  color: var(--soj-ink-primary);
  transition: color 0.15s ease;

  .post-body:hover & {
    color: var(--soj-accent);
  }
}

.post-excerpt {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--soj-ink-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  &.expanded {
    display: block;
    -webkit-line-clamp: unset;
    overflow: visible;
  }
}

.post-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.post-metrics {
  display: flex;
  align-items: center;
  gap: 6px;
}

.metric-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border: 1px solid transparent;
  border-radius: var(--soj-radius-sm);
  background: transparent;
  color: var(--soj-ink-secondary);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;

  &:hover:not(:disabled) {
    background: var(--soj-bg-subtle);
    color: var(--soj-ink-primary);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &.metric-btn--like.active {
    color: var(--soj-wa);
    background: var(--soj-wa-bg);
  }

  &.metric-btn--star.active {
    color: var(--soj-tle);
    background: var(--soj-tle-bg);
  }
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.feed-pagination {
  display: flex;
  justify-content: center;
  padding: 16px 20px;
  border-top: 1px solid var(--soj-border);
}

@media (max-width: 768px) {
  .feed-header {
    flex-direction: column;
    align-items: stretch;
  }

  .search-bar {
    max-width: none;
  }

  .post-row {
    padding: 14px 16px;
  }

  .post-row-header {
    flex-wrap: wrap;
  }
}
</style>
