<template>
  <div class="post-detail-view">
    <div class="page-container">
      <!-- Mock Mode Banner（仅在 URL 含 ?mock=1 时出现，方便离线测试与演示） -->
      <div v-if="isMockMode" class="mock-banner">
        <div class="mock-banner-text">
          <span class="mock-tag">Mock 模式</span>
          <span>
            当前使用本地模拟数据（帖子 ID: <code>{{ postIdStr }}</code>，当前身份:
            <strong>{{ effectiveUserName }}</strong>），支持发评论、多级回复与级联删除验证。
          </span>
        </div>
        <a-button size="mini" @click="handleResetMock">重置模拟数据</a-button>
      </div>

      <!-- Top Bar -->
      <header class="page-header">
        <div class="header-top">
          <a-button type="text" size="small" class="back-btn" @click="router.push('/')">
            <template #icon><icon-left /></template>
            返回社区
          </a-button>
          <div class="post-tags" v-if="postDetail?.tagList?.length">
            <span v-for="tag in postDetail.tagList" :key="tag" class="tag-chip">{{ tag }}</span>
          </div>
        </div>

        <h1 class="page-title">{{ postDetail?.title || "帖子详情" }}</h1>

        <div class="post-meta tabular-nums">
          <span class="meta-item">
            <icon-user />
            <span>{{ postDetail?.user?.userName || "匿名用户" }}</span>
          </span>
          <span class="meta-item" v-if="postDetail?.createTime">
            <icon-clock-circle />
            <span>{{ dayjs(postDetail.createTime).format("YYYY-MM-DD HH:mm") }}</span>
          </span>
          <span class="meta-item">
            <icon-message />
            <span>{{ commentList.length }} 条评论</span>
          </span>
        </div>
      </header>

      <a-row :gutter="[20, 20]">
        <!-- Author Sidebar -->
        <a-col :xs="24" :lg="6">
          <aside class="author-card">
            <div class="card-heading">
              <icon-user class="heading-icon" />
              <span>作者信息</span>
            </div>

            <div class="author-profile">
              <a-avatar :size="64" shape="circle" class="author-avatar">
                <img v-if="userAvatarImg" alt="头像" :src="userAvatarImg" />
                <span v-else>{{ (postDetail?.user?.userName || "匿").slice(0, 1) }}</span>
              </a-avatar>
              <div class="author-name">{{ postDetail?.user?.userName || "匿名用户" }}</div>
              <span class="role-badge">
                {{ formatRole(postDetail?.user?.userRole) }}
              </span>
            </div>

            <div class="author-meta-list" v-if="postDetail?.user">
              <div class="author-meta-row">
                <span class="meta-label">简介</span>
                <span class="meta-val">{{ postDetail.user.userProfile || "暂无简介" }}</span>
              </div>
              <div class="author-meta-row" v-if="postDetail.user.createTime">
                <span class="meta-label">加入时间</span>
                <span class="meta-val tabular-nums">
                  {{ dayjs(postDetail.user.createTime).format("YYYY-MM-DD") }}
                </span>
              </div>
            </div>
          </aside>
        </a-col>

        <!-- Post Body + Comments -->
        <a-col :xs="24" :lg="18">
          <div class="main-stack">
            <article class="surface-panel content-panel">
              <div class="panel-header">
                <div class="panel-title">
                  <icon-file class="heading-icon" />
                  <span>正文内容</span>
                </div>
              </div>
              <div class="post-body">
                <a-skeleton v-if="postLoading" animation>
                  <a-skeleton-line :rows="5" />
                </a-skeleton>
                <MdViewerV3 v-else :value="postDetail?.content || ''" />
              </div>
            </article>

            <section class="surface-panel comment-panel">
              <div class="panel-header">
                <div class="panel-title">
                  <icon-message class="heading-icon" />
                  <span>评论区</span>
                  <span class="count-pill tabular-nums">{{ commentList.length }}</span>
                </div>

                <div v-if="commentThreads.length > 1" class="sort-tabs" role="group" aria-label="评论排序">
                  <button
                    type="button"
                    class="sort-tab"
                    :class="{ active: sortOrder === 'asc' }"
                    @click="sortOrder = 'asc'"
                  >
                    最早
                  </button>
                  <button
                    type="button"
                    class="sort-tab"
                    :class="{ active: sortOrder === 'desc' }"
                    @click="sortOrder = 'desc'"
                  >
                    最新
                  </button>
                </div>
              </div>

              <!-- Comment List -->
              <div class="comment-list">
                <a-skeleton v-if="commentsLoading" animation>
                  <a-skeleton-line :rows="3" />
                </a-skeleton>
                <div v-else-if="commentThreads.length === 0" class="empty-comments">
                  <icon-message class="empty-icon" />
                  <p>暂无评论，欢迎发表第一条观点</p>
                </div>
                <div v-else>
                  <PostCommentItem
                    v-for="thread in commentThreads"
                    :key="thread.id"
                    :thread="thread"
                    :post-author-id="postAuthorId"
                    :current-user-id="effectiveUserId"
                    :is-admin="effectiveIsAdmin"
                    :on-reply-submit="handleReplySubmit"
                    :on-delete-comment="handleDeleteComment"
                  />
                </div>
              </div>

              <!-- New Comment Form -->
              <div class="comment-form">
                <div class="form-header">
                  <icon-edit class="heading-icon" />
                  <span>发表评论</span>
                </div>
                <div v-if="!canPostComment" class="guest-notice">
                  <span>登录后即可参与评论和回复讨论</span>
                  <a-button type="primary" size="small" @click="router.push('/user/login')">
                    去登录
                  </a-button>
                </div>
                <template v-else>
                  <div class="editor-wrapper">
                    <MdEditorV3 v-model="commentContent" />
                  </div>
                  <div class="form-actions">
                    <a-button
                      type="primary"
                      :loading="commentLoading"
                      @click="submitComment"
                    >
                      <template #icon><icon-send /></template>
                      发布评论
                    </a-button>
                  </div>
                </template>
              </div>
            </section>
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import {
  IconClockCircle,
  IconEdit,
  IconFile,
  IconLeft,
  IconMessage,
  IconSend,
  IconUser,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import MdViewerV3 from "@/components/MdViewerV3.vue";
import MdEditorV3 from "@/components/MdEditorV3.vue";
import PostCommentItem from "@/components/PostCommentItem.vue";
import { useUserStore } from "@/stores";
import {
  buildCommentThreads,
  normalizeCommentId,
  type CommentSortOrder,
} from "@/utils/commentTree";
import {
  MOCK_LOGIN_USER,
  addMockComment,
  createMockPostDetail,
  deleteMockComment,
  getMockComments,
  resetMockComments,
} from "@/mocks/postCommentMock";
import { Service, type PostCommentVO, type PostVO } from "../../../generated";

interface Props {
  postId: number | string;
}

const props = defineProps<Props>();
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const postDetail = ref<PostVO>();
const postLoading = ref(false);
const commentList = ref<PostCommentVO[]>([]);
const commentsLoading = ref(false);
const commentContent = ref("");
const commentLoading = ref(false);
const sortOrder = ref<CommentSortOrder>("asc");

// 始终保留字符串形式的雪花 ID，杜绝 Number() 精度丢失
const postIdStr = computed(() => normalizeCommentId(props.postId));
const isMockMode = computed(() => route.query.mock === "1" || route.query.mock === "true");

const userAvatarImg = computed(() => postDetail.value?.user?.userAvatar);
const postAuthorId = computed(() =>
  normalizeCommentId(postDetail.value?.user?.id ?? postDetail.value?.userId)
);

const effectiveUserId = computed(() => {
  if (userStore.isLoggedIn && userStore.loginUser.id !== undefined) {
    return normalizeCommentId(userStore.loginUser.id);
  }
  return isMockMode.value ? normalizeCommentId(MOCK_LOGIN_USER.id) : "";
});

const effectiveUserName = computed(() => {
  if (userStore.isLoggedIn && userStore.loginUser.userName) {
    return userStore.loginUser.userName;
  }
  return isMockMode.value ? MOCK_LOGIN_USER.userName : "未登录";
});

const effectiveIsAdmin = computed(() => userStore.isAdmin);
const canPostComment = computed(() => isMockMode.value || userStore.isLoggedIn);

const commentThreads = computed(() => buildCommentThreads(commentList.value, sortOrder.value));

const loadPostDetail = async () => {
  if (!postIdStr.value) return;
  postLoading.value = true;
  try {
    if (isMockMode.value) {
      postDetail.value = createMockPostDetail(postIdStr.value);
      return;
    }
    const res = await Service.getPostVoByIdUsingGet(postIdStr.value);
    if (res.code === 200) {
      postDetail.value = res.data;
    } else {
      Message.error(res.message || "获取帖子详情失败");
    }
  } catch {
    Message.error("获取帖子详情失败");
  } finally {
    postLoading.value = false;
  }
};

const loadComments = async () => {
  if (!postIdStr.value) return;
  commentsLoading.value = true;
  try {
    if (isMockMode.value) {
      commentList.value = getMockComments(postIdStr.value);
      return;
    }
    const commentRes = await Service.getCommentUsingGet(postIdStr.value);
    if (commentRes.code === 200) {
      commentList.value = (commentRes.data as PostCommentVO[]) || [];
    } else {
      Message.error(commentRes.message || "获取评论失败");
    }
  } catch {
    Message.error("获取评论失败");
  } finally {
    commentsLoading.value = false;
  }
};

const submitComment = async () => {
  if (!canPostComment.value) {
    Message.warning("请先登录后再发表评论");
    return;
  }
  const trimmed = commentContent.value.trim();
  if (!trimmed) {
    Message.warning("评论内容不能为空");
    return;
  }

  commentLoading.value = true;
  try {
    if (isMockMode.value) {
      const res = addMockComment({
        postId: postIdStr.value,
        parentId: null,
        content: trimmed,
        user: userStore.isLoggedIn ? userStore.loginUser : MOCK_LOGIN_USER,
      });
      if (res.ok) {
        Message.success("评论发布成功");
        commentContent.value = "";
        commentList.value = getMockComments(postIdStr.value);
        await nextTick();
      } else {
        Message.error(res.message || "评论发布失败");
      }
      return;
    }

    const res = await Service.addCommentUsingPost({
      content: trimmed,
      postId: postIdStr.value,
    });
    if (res.code === 200) {
      Message.success("评论发布成功");
      commentContent.value = "";
      await loadComments();
      await nextTick();
    } else {
      Message.error(res.message || "评论发布失败");
    }
  } catch {
    Message.error("评论发布失败");
  } finally {
    commentLoading.value = false;
  }
};

const handleReplySubmit = async (payload: {
  parentId: string;
  content: string;
  replyToUserName: string;
}): Promise<boolean> => {
  if (!canPostComment.value) {
    Message.warning("请先登录后再回复评论");
    return false;
  }

  try {
    if (isMockMode.value) {
      const res = addMockComment({
        postId: postIdStr.value,
        parentId: payload.parentId,
        content: payload.content,
        user: userStore.isLoggedIn ? userStore.loginUser : MOCK_LOGIN_USER,
      });
      if (res.ok) {
        Message.success(`已回复 @${payload.replyToUserName}`);
        commentList.value = getMockComments(postIdStr.value);
        return true;
      }
      Message.error(res.message || "回复失败");
      return false;
    }

    const res = await Service.addCommentUsingPost({
      content: payload.content,
      parentId: payload.parentId,
      postId: postIdStr.value,
    });
    if (res.code === 200) {
      Message.success("回复成功");
      await loadComments();
      return true;
    }
    Message.error(res.message || "回复失败");
    return false;
  } catch {
    Message.error("回复失败");
    return false;
  }
};

const handleDeleteComment = async (commentId: string): Promise<boolean> => {
  try {
    if (isMockMode.value) {
      const res = deleteMockComment(postIdStr.value, commentId);
      if (res.ok) {
        Message.success(
          res.deletedCount > 1
            ? `已删除评论及 ${res.deletedCount - 1} 条子回复`
            : "评论已删除"
        );
        commentList.value = getMockComments(postIdStr.value);
        return true;
      }
      Message.error("删除失败，评论不存在");
      return false;
    }

    const res = await Service.deleteCommentUsingPost({ id: commentId });
    if (res.code === 200 && res.data) {
      Message.success("评论已删除");
      await loadComments();
      return true;
    }
    Message.error(res.message || "删除评论失败");
    return false;
  } catch {
    Message.error("删除评论失败");
    return false;
  }
};

const handleResetMock = () => {
  commentList.value = resetMockComments(postIdStr.value);
  Message.info("已重置模拟评论数据");
};

function formatRole(role: string | undefined): string {
  if (role === "super_admin") return "超级管理员";
  if (role === "admin") return "管理员";
  if (role === "user") return "社区成员";
  return role || "用户";
}

watch(
  [postIdStr, isMockMode],
  async () => {
    await loadPostDetail();
    await loadComments();
  },
  { immediate: true }
);
</script>

<style lang="less" scoped>
.post-detail-view {
  min-height: calc(100vh - var(--soj-header-height));
  background: var(--soj-bg-page);
  padding: 20px 24px 40px;
}

.page-container {
  max-width: var(--soj-content-max-width);
  margin: 0 auto;
}

.mock-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  margin-bottom: 16px;
  border-radius: var(--soj-radius-md);
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border-strong);
  font-size: 13px;
  color: var(--soj-ink-secondary);

  .mock-banner-text {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .mock-tag {
    display: inline-flex;
    align-items: center;
    padding: 1px 8px;
    border-radius: 4px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--soj-accent);
    background: var(--soj-accent-soft);
  }

  code {
    font-family: var(--soj-font-mono);
    font-size: 12px;
    color: var(--soj-ink-primary);
    background: var(--soj-bg-subtle);
    padding: 1px 5px;
    border-radius: 4px;
  }

  strong {
    color: var(--soj-ink-primary);
  }
}

.page-header {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 20px 24px;
  margin-bottom: 20px;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.back-btn {
  padding-left: 4px;
  color: var(--soj-ink-secondary);
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-chip {
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: var(--soj-radius-sm);
  color: var(--soj-accent);
  background: var(--soj-accent-soft);
}

.page-title {
  margin: 0 0 12px;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--soj-ink-primary);
}

.post-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
  font-size: 13px;
  color: var(--soj-ink-secondary);

  .meta-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
}

.author-card {
  position: sticky;
  top: 20px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 18px;
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--soj-ink-primary);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--soj-border);
  margin-bottom: 16px;
}

.heading-icon {
  color: var(--soj-accent);
  font-size: 15px;
}

.author-profile {
  text-align: center;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--soj-border);
  margin-bottom: 14px;
}

.author-avatar {
  margin-bottom: 10px;
  border: 1px solid var(--soj-border);
  background: var(--soj-accent-soft);
  color: var(--soj-accent);
  font-weight: 600;
}

.author-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--soj-ink-primary);
  margin-bottom: 6px;
}

.role-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--soj-radius-sm);
  color: var(--soj-accent);
  background: var(--soj-accent-soft);
}

.author-meta-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.author-meta-row {
  display: flex;
  flex-direction: column;
  gap: 2px;

  .meta-label {
    font-size: 12px;
    color: var(--soj-ink-muted);
  }

  .meta-val {
    font-size: 13px;
    color: var(--soj-ink-primary);
    line-height: 1.5;
  }
}

.main-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.surface-panel {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 20px 24px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--soj-border);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: var(--soj-ink-primary);
}

.count-pill {
  font-size: 12px;
  font-weight: 600;
  padding: 1px 8px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  color: var(--soj-ink-secondary);
}

.sort-tabs {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
}

.sort-tab {
  border: none;
  background: transparent;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
  cursor: pointer;
  color: var(--soj-ink-secondary);
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    color: var(--soj-ink-primary);
  }

  &.active {
    background: var(--soj-bg-surface);
    color: var(--soj-ink-primary);
    font-weight: 600;
    box-shadow: var(--soj-shadow-sm);
  }
}

.post-body {
  min-height: 220px;
  color: var(--soj-ink-primary);

  :deep(.md-editor-preview-wrapper) {
    padding: 0;
  }

  :deep(.md-editor) {
    background: transparent;
    color: var(--soj-ink-primary);
  }
}

.comment-list {
  margin-bottom: 20px;
}

.empty-comments {
  text-align: center;
  padding: 32px 16px;
  color: var(--soj-ink-muted);
  font-size: 13.5px;

  .empty-icon {
    font-size: 28px;
    margin-bottom: 8px;
  }

  p {
    margin: 0;
  }
}

.comment-form {
  padding-top: 16px;
  border-top: 1px solid var(--soj-border);
}

.form-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--soj-ink-primary);
  margin-bottom: 12px;
}

.guest-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  font-size: 13.5px;
  color: var(--soj-ink-secondary);
}

.editor-wrapper {
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  overflow: hidden;
  margin-bottom: 12px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .post-detail-view {
    padding: 16px 12px 28px;
  }

  .author-card {
    position: static;
  }

  .surface-panel,
  .page-header {
    padding: 16px;
  }
}
</style>
