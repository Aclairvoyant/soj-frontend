<template>
  <article class="comment-thread" :data-comment-id="thread.id">
    <!-- 顶级评论主体 -->
    <div class="comment-row is-root">
      <div class="comment-avatar">
        <a-avatar :size="36" shape="circle" class="avatar-el">
          <img v-if="thread.userAvatar" :src="thread.userAvatar" :alt="thread.userName" />
          <span v-else>{{ getInitial(thread.userName) }}</span>
        </a-avatar>
      </div>

      <div class="comment-body-col">
        <div class="comment-meta">
          <span class="comment-author">{{ thread.userName }}</span>
          <span v-if="isPostAuthor(thread.userId)" class="author-badge">作者</span>
          <span class="comment-time tabular-nums" :title="formatFullTime(thread.createTime)">
            {{ formatTime(thread.createTime) }}
          </span>
        </div>

        <div class="comment-markdown">
          <MdViewerV3 :value="thread.content" />
        </div>

        <div class="comment-actions">
          <a-button
            type="text"
            size="mini"
            class="action-btn"
            :class="{ active: activeReplyTargetId === thread.id }"
            @click="openReplyForm(thread)"
          >
            <template #icon><icon-message /></template>
            {{ activeReplyTargetId === thread.id ? "取消回复" : "回复" }}
          </a-button>

          <a-button
            v-if="thread.totalReplyCount > 0"
            type="text"
            size="mini"
            class="action-btn"
            @click="toggleCollapse"
          >
            <template #icon>
              <icon-down class="collapse-chevron" :class="{ rotated: !isCollapsed }" />
            </template>
            {{ isCollapsed ? "展开" : "收起" }} {{ thread.totalReplyCount }} 条回复
          </a-button>

          <a-popconfirm
            v-if="canDelete(thread)"
            :content="deleteConfirmText(thread)"
            type="warning"
            ok-text="确认删除"
            cancel-text="取消"
            @ok="handleDelete(thread.id)"
          >
            <a-button
              type="text"
              size="mini"
              class="action-btn danger-btn"
              :loading="deletingId === thread.id"
            >
              <template #icon><icon-delete /></template>
              删除
            </a-button>
          </a-popconfirm>
        </div>

        <!-- 顶级评论内联回复框 -->
        <div v-if="activeReplyTargetId === thread.id" class="inline-reply-box">
          <div class="reply-box-header">
            <span class="reply-box-label">回复 @{{ activeReplyTargetName }}</span>
            <a-button type="text" size="mini" class="preview-toggle" @click="previewMode = !previewMode">
              {{ previewMode ? "返回编辑" : "预览 Markdown" }}
            </a-button>
          </div>
          <div v-if="previewMode" class="reply-preview-pane">
            <MdViewerV3 :value="replyContent || '*暂无内容*'" />
          </div>
          <a-textarea
            v-else
            v-model="replyContent"
            :placeholder="`回复 @${activeReplyTargetName}...（支持 Markdown，Ctrl/⌘ + Enter 发送）`"
            :auto-size="{ minRows: 2, maxRows: 6 }"
            :max-length="2000"
            show-word-limit
            @keydown.ctrl.enter.prevent="handleSubmitReply"
            @keydown.meta.enter.prevent="handleSubmitReply"
          />
          <div class="reply-box-actions">
            <a-button size="small" @click="closeReplyForm">取消</a-button>
            <a-button
              type="primary"
              size="small"
              :loading="replySubmitting"
              @click="handleSubmitReply"
            >
              <template #icon><icon-send /></template>
              发布回复
            </a-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 2 层扁平子评论区（容纳任意深度的嵌套回复，避免深层缩进挤压页面） -->
    <div v-if="thread.totalReplyCount > 0 && !isCollapsed" class="sub-comments-panel">
      <div
        v-for="reply in visibleReplies"
        :key="reply.id"
        class="sub-comment-item"
        :data-comment-id="reply.id"
        :data-parent-id="reply.parentId || ''"
        :data-depth="reply.depth"
      >
        <div class="comment-row is-reply">
          <div class="comment-avatar">
            <a-avatar :size="28" shape="circle" class="avatar-el is-small">
              <img v-if="reply.userAvatar" :src="reply.userAvatar" :alt="reply.userName" />
              <span v-else>{{ getInitial(reply.userName) }}</span>
            </a-avatar>
          </div>

          <div class="comment-body-col">
            <div class="comment-meta">
              <span class="comment-author">{{ reply.userName }}</span>
              <span v-if="isPostAuthor(reply.userId)" class="author-badge">作者</span>
              <span
                v-if="!reply.isDirectReplyToRoot && reply.replyToUserName"
                class="reply-target"
              >
                回复 <span class="reply-mention">@{{ reply.replyToUserName }}</span>
              </span>
              <span class="comment-time tabular-nums" :title="formatFullTime(reply.createTime)">
                {{ formatTime(reply.createTime) }}
              </span>
            </div>

            <div class="comment-markdown">
              <MdViewerV3 :value="reply.content" />
            </div>

            <div class="comment-actions">
              <a-button
                type="text"
                size="mini"
                class="action-btn"
                :class="{ active: activeReplyTargetId === reply.id }"
                @click="openReplyForm(reply)"
              >
                <template #icon><icon-message /></template>
                {{ activeReplyTargetId === reply.id ? "取消回复" : "回复" }}
              </a-button>

              <a-popconfirm
                v-if="canDelete(reply)"
                :content="deleteConfirmText(reply)"
                type="warning"
                ok-text="确认删除"
                cancel-text="取消"
                @ok="handleDelete(reply.id)"
              >
                <a-button
                  type="text"
                  size="mini"
                  class="action-btn danger-btn"
                  :loading="deletingId === reply.id"
                >
                  <template #icon><icon-delete /></template>
                  删除
                </a-button>
              </a-popconfirm>
            </div>

            <!-- 子评论内联回复框（提交时携带该子评论的精确 parentId） -->
            <div v-if="activeReplyTargetId === reply.id" class="inline-reply-box">
              <div class="reply-box-header">
                <span class="reply-box-label">回复 @{{ activeReplyTargetName }}</span>
                <a-button
                  type="text"
                  size="mini"
                  class="preview-toggle"
                  @click="previewMode = !previewMode"
                >
                  {{ previewMode ? "返回编辑" : "预览 Markdown" }}
                </a-button>
              </div>
              <div v-if="previewMode" class="reply-preview-pane">
                <MdViewerV3 :value="replyContent || '*暂无内容*'" />
              </div>
              <a-textarea
                v-else
                v-model="replyContent"
                :placeholder="`回复 @${activeReplyTargetName}...（支持 Markdown，Ctrl/⌘ + Enter 发送）`"
                :auto-size="{ minRows: 2, maxRows: 6 }"
                :max-length="2000"
                show-word-limit
                @keydown.ctrl.enter.prevent="handleSubmitReply"
                @keydown.meta.enter.prevent="handleSubmitReply"
              />
              <div class="reply-box-actions">
                <a-button size="small" @click="closeReplyForm">取消</a-button>
                <a-button
                  type="primary"
                  size="small"
                  :loading="replySubmitting"
                  @click="handleSubmitReply"
                >
                  <template #icon><icon-send /></template>
                  发布回复
                </a-button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 超过默认展示条数时显示折叠/展开更多按钮 -->
      <div v-if="thread.totalReplyCount > DEFAULT_VISIBLE_REPLIES" class="replies-footer">
        <a-button
          type="text"
          size="mini"
          class="expand-more-btn"
          @click="showAllReplies = !showAllReplies"
        >
          {{
            showAllReplies
              ? "收起多余回复"
              : `展开其余 ${thread.totalReplyCount - DEFAULT_VISIBLE_REPLIES} 条回复`
          }}
        </a-button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { Message } from "@arco-design/web-vue";
import {
  IconDelete,
  IconDown,
  IconMessage,
  IconSend,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import MdViewerV3 from "@/components/MdViewerV3.vue";
import type { CommentThread, NormalizedPostComment } from "@/utils/commentTree";

const DEFAULT_VISIBLE_REPLIES = 3;

interface Props {
  thread: CommentThread;
  postAuthorId?: string;
  currentUserId?: string;
  isAdmin?: boolean;
  onReplySubmit: (payload: {
    parentId: string;
    content: string;
    replyToUserName: string;
  }) => Promise<boolean>;
  onDeleteComment: (commentId: string) => Promise<boolean>;
}

const props = withDefaults(defineProps<Props>(), {
  postAuthorId: "",
  currentUserId: "",
  isAdmin: false,
});

const isCollapsed = ref(false);
const showAllReplies = ref(false);
const activeReplyTargetId = ref<string | null>(null);
const activeReplyTargetName = ref("");
const replyContent = ref("");
const previewMode = ref(false);
const replySubmitting = ref(false);
const deletingId = ref<string | null>(null);

const visibleReplies = computed(() => {
  if (showAllReplies.value || props.thread.replies.length <= DEFAULT_VISIBLE_REPLIES) {
    return props.thread.replies;
  }
  return props.thread.replies.slice(0, DEFAULT_VISIBLE_REPLIES);
});

const getInitial = (name?: string) => (name || "匿").trim().slice(0, 1).toUpperCase();

const isPostAuthor = (userId?: string) =>
  Boolean(props.postAuthorId && userId && props.postAuthorId === userId);

const canDelete = (item: NormalizedPostComment) => {
  if (props.isAdmin) return true;
  if (!props.currentUserId) return false;
  if (item.userId && props.currentUserId === item.userId) return true;
  if (props.postAuthorId && props.currentUserId === props.postAuthorId) return true;
  return false;
};

const deleteConfirmText = (item: NormalizedPostComment) => {
  if (item.descendantCount > 0) {
    return `删除该评论将同时删除其下 ${item.descendantCount} 条子回复，确认继续？`;
  }
  return "确认删除这条评论？";
};

const formatFullTime = (time?: string) => {
  if (!time) return "";
  const parsed = dayjs(time);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : time;
};

const formatTime = (time?: string) => {
  if (!time) return "";
  const parsed = dayjs(time);
  if (!parsed.isValid()) return time;

  const diffMinutes = dayjs().diff(parsed, "minute");
  if (diffMinutes < 0) return parsed.format("YYYY-MM-DD HH:mm");
  if (diffMinutes < 1) return "刚刚";
  if (diffMinutes < 60) return `${diffMinutes} 分钟前`;
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} 小时前`;
  if (diffMinutes < 10080) return `${Math.floor(diffMinutes / 1440)} 天前`;
  return parsed.format("YYYY-MM-DD HH:mm");
};

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const openReplyForm = (target: NormalizedPostComment) => {
  if (activeReplyTargetId.value === target.id) {
    closeReplyForm();
    return;
  }
  activeReplyTargetId.value = target.id;
  activeReplyTargetName.value = target.userName || "匿名用户";
  replyContent.value = "";
  previewMode.value = false;
};

const closeReplyForm = () => {
  activeReplyTargetId.value = null;
  activeReplyTargetName.value = "";
  replyContent.value = "";
  previewMode.value = false;
};

const handleSubmitReply = async () => {
  if (!activeReplyTargetId.value) return;
  if (!replyContent.value.trim()) {
    Message.warning("回复内容不能为空");
    return;
  }

  replySubmitting.value = true;
  try {
    const ok = await props.onReplySubmit({
      parentId: activeReplyTargetId.value,
      content: replyContent.value.trim(),
      replyToUserName: activeReplyTargetName.value,
    });
    if (ok) {
      closeReplyForm();
      // 发布回复后自动展开当前线程，确保新回复立刻可见
      isCollapsed.value = false;
      showAllReplies.value = true;
    }
  } finally {
    replySubmitting.value = false;
  }
};

const handleDelete = async (commentId: string) => {
  deletingId.value = commentId;
  try {
    const ok = await props.onDeleteComment(commentId);
    if (ok && activeReplyTargetId.value === commentId) {
      closeReplyForm();
    }
  } finally {
    deletingId.value = null;
  }
};
</script>

<style lang="less" scoped>
.comment-thread {
  padding: 16px 0;
  border-bottom: 1px solid var(--soj-border);

  &:first-child {
    padding-top: 4px;
  }

  &:last-child {
    border-bottom: none;
    padding-bottom: 4px;
  }
}

.comment-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.comment-avatar {
  flex-shrink: 0;
  padding-top: 2px;

  .avatar-el {
    border: 1px solid var(--soj-border);
    background: var(--soj-accent-soft);
    color: var(--soj-accent);
    font-weight: 600;
    font-size: 14px;

    &.is-small {
      font-size: 12px;
    }
  }
}

.comment-body-col {
  flex: 1;
  min-width: 0;
}

.comment-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  line-height: 1.4;
}

.comment-author {
  font-size: 14px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.author-badge {
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  height: 18px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 4px;
  color: var(--soj-accent);
  background: var(--soj-accent-soft);
}

.reply-target {
  font-size: 12.5px;
  color: var(--soj-ink-muted);

  .reply-mention {
    color: var(--soj-accent);
    font-weight: 500;
  }
}

.comment-time {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.comment-markdown {
  margin-bottom: 6px;
  color: var(--soj-ink-primary);

  :deep(.md-editor) {
    background: transparent;
    color: var(--soj-ink-primary);
  }

  :deep(.md-editor-preview-wrapper) {
    padding: 0;
  }

  :deep(.md-editor-preview) {
    font-size: 14px;
    line-height: 1.65;
    color: var(--soj-ink-primary);

    p {
      margin: 0 0 6px;
      color: var(--soj-ink-primary);

      &:last-child {
        margin-bottom: 0;
      }
    }

    pre {
      margin: 8px 0;
      max-width: 100%;
      overflow-x: auto;
    }

    code {
      font-size: 13px;
    }
  }
}

.comment-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-left: -6px;
}

.action-btn {
  color: var(--soj-ink-secondary);
  padding: 0 6px;
  font-size: 12.5px;

  &:hover {
    color: var(--soj-ink-primary);
    background: var(--soj-bg-hover);
  }

  &.active {
    color: var(--soj-accent);
    background: var(--soj-accent-soft);
  }

  &.danger-btn:hover {
    color: var(--soj-wa);
    background: var(--soj-wa-bg);
  }

  .collapse-chevron {
    transition: transform 0.18s ease;

    &.rotated {
      transform: rotate(180deg);
    }
  }
}

.inline-reply-box {
  margin-top: 10px;
  padding: 12px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border-strong);
}

.reply-box-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.reply-box-label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--soj-ink-secondary);
}

.preview-toggle {
  font-size: 12px;
  color: var(--soj-accent);
  padding: 0 4px;
}

.reply-preview-pane {
  min-height: 60px;
  padding: 8px 10px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
}

.reply-box-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}

.sub-comments-panel {
  margin-top: 12px;
  margin-left: 48px;
  padding: 10px 14px;
  border-radius: var(--soj-radius-md);
  background: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
}

.sub-comment-item {
  padding: 10px 0;
  border-bottom: 1px solid var(--soj-border);

  &:first-child {
    padding-top: 2px;
  }

  &:last-of-type {
    border-bottom: none;
    padding-bottom: 2px;
  }
}

.replies-footer {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--soj-border);
}

.expand-more-btn {
  color: var(--soj-accent);
  padding: 0 4px;
  font-size: 12.5px;
  font-weight: 500;
}

@media (max-width: 768px) {
  .sub-comments-panel {
    margin-left: 16px;
    padding: 10px 12px;
  }
}
</style>
