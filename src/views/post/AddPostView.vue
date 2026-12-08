<template>
  <div class="add-post-view">
    <div class="page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">
            <icon-edit class="title-icon" />
            <span>发布帖子</span>
          </h1>
          <p class="page-subtitle">分享解题思路、算法笔记与工程经验，支持 Markdown 排版</p>
        </div>
        <div class="header-actions">
          <a-button @click="handleSaveDraft">
            <template #icon><icon-save /></template>
            保存草稿
          </a-button>
          <a-button type="primary" :loading="submitting" @click="submitPost">
            <template #icon><icon-send /></template>
            发布帖子
          </a-button>
        </div>
      </header>

      <a-row :gutter="[20, 20]">
        <!-- Author Sidebar -->
        <a-col :xs="24" :lg="6">
          <aside class="author-card">
            <div class="card-heading">
              <icon-user class="heading-icon" />
              <span>当前作者</span>
            </div>

            <div class="author-profile">
              <a-avatar :size="64" shape="circle" class="author-avatar">
                <img v-if="userAvatarImg" alt="头像" :src="userAvatarImg" />
                <span v-else>{{ (loginUser.userName || "用").slice(0, 1) }}</span>
              </a-avatar>
              <div class="author-name">{{ loginUser.userName || "未登录" }}</div>
              <span class="role-badge">{{ formatRole(loginUser.userRole) }}</span>
            </div>

            <div class="author-meta-list">
              <div class="meta-row">
                <span class="meta-label">简介</span>
                <span class="meta-val">{{ loginUser.userProfile || "暂无简介" }}</span>
              </div>
              <div class="meta-row" v-if="loginUser.createTime">
                <span class="meta-label">注册时间</span>
                <span class="meta-val tabular-nums">
                  {{ dayjs(loginUser.createTime).format("YYYY-MM-DD") }}
                </span>
              </div>
            </div>
          </aside>
        </a-col>

        <!-- Post Editor -->
        <a-col :xs="24" :lg="18">
          <section class="editor-panel">
            <a-form :model="postContent" layout="vertical" class="post-form">
              <a-form-item field="title" label="帖子标题" required>
                <a-input
                  v-model="postContent.title"
                  placeholder="请输入清晰、具体的帖子标题..."
                  size="large"
                  allow-clear
                  @update:modelValue="saveDraftSilent"
                />
              </a-form-item>

              <a-form-item field="tags" label="话题标签">
                <a-input-tag
                  v-model="postContent.tags"
                  placeholder="输入标签后按回车确认（例如：动态规划、图论、题解）"
                  allow-clear
                  @change="saveDraftSilent"
                />
              </a-form-item>

              <a-form-item field="content" label="正文内容" required>
                <div class="editor-wrapper">
                  <MdEditorV3
                    v-model="postContent.content"
                    @update:modelValue="saveDraftSilent"
                  />
                </div>
              </a-form-item>

              <div class="form-footer">
                <a-button @click="handleSaveDraft">
                  <template #icon><icon-save /></template>
                  保存草稿
                </a-button>
                <a-button type="primary" :loading="submitting" @click="submitPost">
                  <template #icon><icon-send /></template>
                  发布帖子
                </a-button>
              </div>
            </a-form>
          </section>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { accountDraft } from "@/utils/accountDraft";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import {
  IconEdit,
  IconSave,
  IconSend,
  IconUser,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import { useUserStore } from "@/stores";
import { LoginUserVO, Service } from "../../../generated";
import MdEditorV3 from "@/components/MdEditorV3.vue";

const DRAFT_KEY = "postContentFormDraft";

const router = useRouter();
const userStore = useUserStore();
const draftStore = computed(() => accountDraft(DRAFT_KEY, userStore.loginUser.id));
const submitting = ref(false);

const loginUser = computed(
  () => userStore.loginUser as unknown as LoginUserVO
);
const userAvatarImg = computed(() => userStore.loginUser.userAvatar);

const postContent = ref({
  title: "",
  content: "",
  tags: [] as string[],
});

const formatRole = (role?: string) => {
  if (role === "super_admin") return "超级管理员";
  if (role === "admin") return "管理员";
  if (role === "user") return "社区成员";
  return role || "访客";
};

const saveDraftSilent = () => {
  draftStore.value.write(postContent.value);
};

const handleSaveDraft = () => {
  saveDraftSilent();
  Message.success("草稿已保存至本地");
};

const loadDraft = () => {
  const draft = draftStore.value.read();
  if (draft) {
    try {
      const parsed = JSON.parse(draft);
      postContent.value = {
        title: parsed.title || "",
        content: parsed.content || "",
        tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      };
    } catch {
      draftStore.value.clear();
    }
  }
};

const submitPost = async () => {
  if (!postContent.value.title.trim()) {
    Message.warning("请输入帖子标题");
    return;
  }
  if (!postContent.value.content.trim()) {
    Message.warning("请输入帖子正文内容");
    return;
  }

  const submittedDraft = draftStore.value;
  submitting.value = true;
  try {
    const res = await Service.addPostUsingPost(postContent.value);
    if (res.code === 200) {
      Message.success("帖子发布成功");
      submittedDraft.clear();
      router.push("/");
    } else {
      Message.error(res.message || "发布失败");
    }
  } catch {
    Message.error("发布失败，请稍后重试");
  } finally {
    submitting.value = false;
  }
};

watch(draftStore, () => {
  postContent.value = { title: "", content: "", tags: [] };
  loadDraft();
}, { immediate: true });
</script>

<style lang="less" scoped>
.add-post-view {
  min-height: calc(100vh - var(--soj-header-height));
  background: var(--soj-bg-page);
  padding: 20px 24px 40px;
}

.page-container {
  max-width: var(--soj-content-max-width);
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  margin-bottom: 20px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
}

.page-title {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 700;
  color: var(--soj-ink-primary);
  display: flex;
  align-items: center;
  gap: 8px;

  .title-icon {
    color: var(--soj-accent);
  }
}

.page-subtitle {
  margin: 0;
  font-size: 13px;
  color: var(--soj-ink-secondary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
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

  .heading-icon {
    color: var(--soj-accent);
  }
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

  .meta-row {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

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

.editor-panel {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 22px 24px;
}

.editor-wrapper {
  width: 100%;
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  overflow: hidden;

  :deep(.md-editor) {
    min-height: 420px;
  }
}

.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid var(--soj-border);
}

@media (max-width: 768px) {
  .add-post-view {
    padding: 16px 12px 28px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .author-card {
    position: static;
  }

  .editor-panel {
    padding: 16px;
  }
}
</style>
