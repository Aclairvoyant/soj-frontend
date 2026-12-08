<template>
  <div class="add-announcement-container">
    <div class="page-container">
      <!-- Page Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">
            <icon-notification class="title-icon" />
            <span>{{ updatePage ? "修改公告" : "发布公告" }}</span>
          </h1>
          <p class="page-subtitle">撰写系统公告并实时预览 Markdown 排版效果</p>
        </div>
        <div class="header-actions">
          <a-button v-if="!updatePage" @click="saveDraft">
            <template #icon><icon-save /></template>
            保存草稿
          </a-button>
          <a-button v-if="!updatePage" @click="loadDraft(true)">
            <template #icon><icon-folder /></template>
            恢复草稿
          </a-button>
          <a-button @click="router.push('/manage/announcement')">
            返回列表
          </a-button>
        </div>
      </header>

      <a-row :gutter="[20, 20]">
        <!-- Form Panel -->
        <a-col :xs="24" :lg="15">
          <section class="surface-panel">
            <div class="panel-header">
              <div class="panel-title">
                <icon-edit class="heading-icon" />
                <span>公告内容</span>
              </div>
              <span class="panel-tip">支持 Markdown 语法</span>
            </div>

            <a-form :model="form" layout="vertical">
              <a-form-item field="title" label="公告标题" required>
                <a-input
                  v-model="form.title"
                  placeholder="请输入公告标题..."
                  size="large"
                  allow-clear
                />
              </a-form-item>

              <a-form-item field="content" label="公告正文" required>
                <div class="editor-box">
                  <div class="editor-toolbar">
                    <span class="toolbar-label">快捷模板：</span>
                    <a-space size="mini">
                      <a-button type="text" size="mini" @click="insertTemplate('notice')">
                        <template #icon><icon-notification /></template>
                        系统通知
                      </a-button>
                      <a-button type="text" size="mini" @click="insertTemplate('maintenance')">
                        <template #icon><icon-tool /></template>
                        维护公告
                      </a-button>
                      <a-button type="text" size="mini" @click="insertTemplate('activity')">
                        <template #icon><icon-trophy /></template>
                        竞赛活动
                      </a-button>
                    </a-space>
                  </div>
                  <MdEditorV3 v-model="form.content" />
                </div>
              </a-form-item>

              <a-form-item field="status" label="可见状态" required>
                <a-radio-group v-model="form.status" class="status-group">
                  <a-radio :value="0" class="status-option">
                    <div class="option-body">
                      <div class="option-title">公开展示</div>
                      <div class="option-desc">所有用户均可在首页与公告列表查看</div>
                    </div>
                  </a-radio>
                  <a-radio :value="1" class="status-option">
                    <div class="option-body">
                      <div class="option-title">暂时隐藏</div>
                      <div class="option-desc">仅管理员在后台可见，前台不展示</div>
                    </div>
                  </a-radio>
                </a-radio-group>
              </a-form-item>

              <div class="form-footer">
                <a-button v-if="!updatePage" @click="doCleanDraft" :disabled="submitting">
                  <template #icon><icon-delete /></template>
                  清除草稿
                </a-button>
                <a-button type="primary" :loading="submitting" @click="doSubmit">
                  <template #icon><icon-send /></template>
                  {{ updatePage ? "保存修改" : "发布公告" }}
                </a-button>
              </div>
            </a-form>
          </section>
        </a-col>

        <!-- Preview Panel -->
        <a-col :xs="24" :lg="9">
          <aside class="surface-panel preview-panel">
            <div class="panel-header">
              <div class="panel-title">
                <icon-eye class="heading-icon" />
                <span>实时预览</span>
              </div>
              <a-tag :color="form.status === 0 ? 'green' : 'orangered'" size="small">
                {{ form.status === 0 ? "公开" : "隐藏" }}
              </a-tag>
            </div>

            <div class="preview-card">
              <h3 class="preview-title">{{ form.title || "未填写公告标题" }}</h3>
              <div class="preview-meta tabular-nums">
                <span><icon-clock-circle /> {{ dayjs().format("YYYY-MM-DD HH:mm") }}</span>
                <span><icon-user /> 管理员</span>
              </div>
              <div class="preview-content">
                <MdViewerV3 v-if="form.content" :value="form.content" />
                <p v-else class="empty-preview">在左侧输入 Markdown 内容后，此处将实时渲染预览。</p>
              </div>
            </div>
          </aside>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useUserStore } from "@/stores";
import { accountDraft } from "@/utils/accountDraft";
import { useRoute, useRouter } from "vue-router";
import { Modal } from "@arco-design/web-vue";
import message from "@arco-design/web-vue/es/message";
import {
  IconClockCircle,
  IconDelete,
  IconEdit,
  IconEye,
  IconFolder,
  IconNotification,
  IconSave,
  IconSend,
  IconTool,
  IconTrophy,
  IconUser,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import { Service } from "../../../generated";
import MdEditorV3 from "@/components/MdEditorV3.vue";
import MdViewerV3 from "@/components/MdViewerV3.vue";

const DRAFT_KEY = "announcementFormDraft";
const userStore = useUserStore();
const draftStore = computed(() => accountDraft(DRAFT_KEY, userStore.loginUser.id));

const route = useRoute();
const router = useRouter();
const submitting = ref(false);
const updatePage = route.path.includes("update");

const form = ref({
  id: undefined as number | undefined,
  title: "",
  content: "",
  status: 0,
});

watch(
  () => form.value,
  (newValue) => {
    if (!updatePage) {
      if (newValue.title || newValue.content) draftStore.value.write(newValue);
      else draftStore.value.clear();
    }
  },
  { deep: true }
);

const loadData = async () => {
  const id = route.query.id;
  if (!id) return;
  try {
    const res = await Service.getManagedAnnouncement(String(id));
    if (res.code === 200 && res.data) {
      form.value = {
        id: res.data.id,
        title: res.data.title || "",
        content: res.data.content || "",
        status: res.data.status ?? 0,
      };
    } else {
      message.error("加载失败：" + (res.message || "未知错误"));
    }
  } catch {
    message.error("加载公告数据失败");
  }
};

const saveDraft = () => {
  draftStore.value.write(form.value);
  message.success("草稿已保存");
};

const loadDraft = (notify = false) => {
  const draft = draftStore.value.read();
  if (!draft) {
    if (notify) message.info("暂无本地草稿");
    return;
  }
  try {
    const parsed = JSON.parse(draft);
    form.value = {
      id: undefined,
      title: parsed.title || "",
      content: parsed.content || "",
      status: parsed.status ?? 0,
    };
    if (notify) message.success("草稿已恢复");
  } catch {
    draftStore.value.clear();
  }
};

const doCleanDraft = () => {
  Modal.confirm({
    title: "确认清除草稿",
    content: "清除后当前未发布的内容与本地草稿将被重置，确定继续吗？",
    onOk() {
      draftStore.value.clear();
      form.value = {
        id: undefined,
        title: "",
        content: "",
        status: 0,
      };
      message.success("草稿已清除");
    },
  });
};

const doSubmit = async () => {
  if (!form.value.title.trim() || !form.value.content.trim()) {
    message.warning("请填写完整的公告标题和正文内容");
    return;
  }

  const submittedDraft = draftStore.value;
  submitting.value = true;
  try {
    const res = updatePage
      ? await Service.updateAnnouncementUsingPost(form.value)
      : await Service.addAnnouncementUsingPost(form.value);

    if (res.code === 200) {
      message.success(updatePage ? "公告更新成功" : "公告发布成功");
      if (!updatePage) submittedDraft.clear();
      await router.push({ path: "/manage/announcement" });
    } else {
      message.error((updatePage ? "更新失败：" : "发布失败：") + (res.message || ""));
    }
  } catch (error) {
    console.error("提交公告失败:", error);
    message.error("操作失败，请稍后重试");
  } finally {
    submitting.value = false;
  }
};

const insertTemplate = (type: "notice" | "maintenance" | "activity") => {
  const dateStr = dayjs().format("YYYY-MM-DD");
  let title = "";
  let template = "";

  if (type === "notice") {
    title = "系统通知";
    template = `# 系统通知

## 重要说明

各位用户：

现将平台近期重要事项通知如下：

### 主要内容
- **事项一**：详细说明...
- **事项二**：详细说明...

### 注意事项
1. 请留意相关时间节点；
2. 如有疑问请联系平台管理员。

---
*发布日期：${dateStr}*`;
  } else if (type === "maintenance") {
    title = "系统维护通知";
    template = `# 系统维护通知

## 维护窗口

- **维护时间**：${dateStr} 02:00 - 06:00
- **预计时长**：4 小时

## 更新内容

### 功能升级
- 新增与优化核心功能项

### 问题修复
- 修复已知稳定性与评测队列问题

## 影响说明
维护期间评测服务将短暂不可用，请提前保存正在编辑的代码。维护完成后系统自动恢复。`;
  } else {
    title = "算法竞赛活动公告";
    template = `# 算法竞赛活动公告

## 赛事概览

- **赛事名称**：[填写竞赛名称]
- **比赛时间**：${dateStr} - [结束时间]
- **赛制说明**：ACM / OI 赛制

## 参赛规则
1. 所有注册用户均可报名参加；
2. 请遵守竞赛诚信准则，禁止抄袭或恶意提交；
3. 赛后将公布榜单与官方题解。`;
  }

  if (!form.value.title.trim()) {
    form.value.title = title;
  }
  form.value.content = template;
  message.success("已插入模板");
};

onMounted(() => { if (updatePage) loadData(); });
watch(draftStore, () => {
  if (!updatePage) {
    form.value = { id: undefined, title: "", content: "", status: 0 };
    loadDraft(false);
  }
}, { immediate: true, flush: "sync" });
</script>

<style lang="less" scoped>
.add-announcement-container {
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
  gap: 8px;
}

.surface-panel {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 20px 22px;
}

.preview-panel {
  position: sticky;
  top: 20px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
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

  .heading-icon {
    color: var(--soj-accent);
  }
}

.panel-tip {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.editor-box {
  width: 100%;
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--soj-bg-subtle);
  border-bottom: 1px solid var(--soj-border);

  .toolbar-label {
    font-size: 12px;
    color: var(--soj-ink-muted);
  }
}

.status-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  width: 100%;
}

.status-option {
  margin-right: 0;
  padding: 12px 14px;
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);

  .option-title {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--soj-ink-primary);
    margin-bottom: 2px;
  }

  .option-desc {
    font-size: 12px;
    color: var(--soj-ink-muted);
  }
}

.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid var(--soj-border);
}

.preview-card {
  padding: 16px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  border: 1px solid var(--soj-border);
}

.preview-title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
  color: var(--soj-ink-primary);
}

.preview-meta {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  color: var(--soj-ink-muted);
  padding-bottom: 10px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--soj-border);
}

.preview-content {
  :deep(.md-editor) {
    background: transparent;
    color: var(--soj-ink-primary);
  }

  :deep(.md-editor-preview-wrapper) {
    padding: 0;
  }

  .empty-preview {
    margin: 0;
    font-size: 13px;
    color: var(--soj-ink-muted);
  }
}

@media (max-width: 768px) {
  .add-announcement-container {
    padding: 16px 12px 28px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .status-group {
    grid-template-columns: 1fr;
  }

  .preview-panel {
    position: static;
  }
}
</style>
