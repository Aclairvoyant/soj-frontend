<template>
  <div class="question-comments">
    <!-- Comment Composer -->
    <div class="composer-card">
      <a-textarea
        v-model="commentContent"
        placeholder="分享你的解题思路或疑问..."
        :auto-size="{ minRows: 3, maxRows: 6 }"
        :max-length="1000"
        show-word-limit
        class="composer-input"
      />
      <div class="composer-footer">
        <span class="composer-hint">支持交流算法思路与边界条件</span>
        <a-button
          type="primary"
          size="small"
          :loading="submitting"
          :disabled="!commentContent.trim()"
          @click="submitComment"
        >
          <template #icon><icon-send /></template>
          发表评论
        </a-button>
      </div>
    </div>

    <!-- Comment List -->
    <div class="comments-list">
      <div v-if="loading" class="state-box">
        <a-spin />
      </div>
      <div v-else-if="comments.length === 0" class="state-box">
        <a-empty description="暂无评论，来分享第一条解题思路吧" />
      </div>
      <div v-else class="comment-items">
        <div
          v-for="comment in comments"
          :key="comment.id"
          class="comment-card"
        >
          <div class="comment-header">
            <a-avatar :size="28" class="comment-avatar">
              <img
                v-if="comment.userAvatar"
                :src="comment.userAvatar"
                :alt="comment.userName || '用户'"
              />
              <span v-else>{{ getInitial(comment.userName) }}</span>
            </a-avatar>
            <div class="comment-author-meta">
              <span class="comment-author">
                {{ comment.userName || "匿名用户" }}
              </span>
              <span class="comment-time tabular-nums">
                {{ formatTime(comment.createTime) }}
              </span>
            </div>
          </div>
          <div class="comment-body">{{ comment.content }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import Message from "@arco-design/web-vue/es/message";
import { IconSend } from "@arco-design/web-vue/es/icon";
import { Service, type QuestionCommentVO } from "../../generated";
import dayjs from "@/utils/dayjs";

interface Props {
  questionId: number;
}

const props = defineProps<Props>();

const comments = ref<QuestionCommentVO[]>([]);
const commentContent = ref("");
const loading = ref(false);
const submitting = ref(false);

const getInitial = (name?: string) => {
  return (name || "U").slice(0, 1).toUpperCase();
};

const formatTime = (time?: string) => {
  if (!time) return "";
  return dayjs(time).format("YYYY-MM-DD HH:mm");
};

const loadComments = async () => {
  if (!props.questionId) return;
  loading.value = true;
  try {
    const res = await Service.getQuestionCommentUsingGet(props.questionId);
    if (res.code === 200) {
      comments.value = res.data || [];
    } else {
      comments.value = [];
    }
  } catch {
    comments.value = [];
  } finally {
    loading.value = false;
  }
};

const submitComment = async () => {
  const trimmed = commentContent.value.trim();
  if (!trimmed || !props.questionId) return;

  submitting.value = true;
  try {
    const res = await Service.addQuestionCommentUsingPost({
      questionId: props.questionId,
      content: trimmed,
    });
    if (res.code === 200) {
      commentContent.value = "";
      Message.success("评论已发布");
      await loadComments();
    } else {
      Message.error(res.message || "评论发布失败");
    }
  } catch {
    Message.error("评论发布失败，请稍后重试");
  } finally {
    submitting.value = false;
  }
};

watch(
  () => props.questionId,
  (id) => {
    if (id) {
      loadComments();
    }
  },
  { immediate: true }
);
</script>

<style lang="less" scoped>
.question-comments {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.composer-card {
  padding: 12px;
  background-color: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.composer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.composer-hint {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.comments-list {
  display: flex;
  flex-direction: column;
}

.state-box {
  padding: 32px 0;
  display: flex;
  justify-content: center;
}

.comment-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.comment-card {
  padding: 12px 14px;
  background-color: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.comment-avatar {
  background-color: var(--soj-accent-soft);
  color: var(--soj-accent);
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.comment-author-meta {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.comment-author {
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.comment-time {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.comment-body {
  font-size: 13px;
  line-height: 1.65;
  color: var(--soj-ink-secondary);
  white-space: pre-wrap;
  word-break: break-word;
  padding-left: 38px;
}
</style>
