<template>
  <section class="about-card">
    <div class="panel-header">
      <div class="panel-title">
        <icon-user class="heading-icon" />
        <span>个人资料</span>
      </div>
      <a-button size="small" @click="openEditDrawer">
        <template #icon><icon-edit /></template>
        编辑资料
      </a-button>
    </div>

    <div class="user-profile-head">
      <a-avatar :size="76" shape="circle" class="user-avatar">
        <img v-if="userAvatarImg" alt="头像" :src="userAvatarImg" />
        <span v-else>{{ (userStore.loginUser.userName || "用").slice(0, 1) }}</span>
      </a-avatar>
      <div class="user-name">{{ userStore.loginUser.userName || "未登录" }}</div>
      <a-tag :color="roleInfo.color" size="small">
        {{ roleInfo.text }}
      </a-tag>
    </div>

    <div class="meta-list">
      <div class="meta-row" v-for="item in profileItems" :key="item.label">
        <span class="meta-label">{{ item.label }}</span>
        <span class="meta-value" :class="{ 'tabular-nums': item.numeric }">{{ item.value }}</span>
      </div>
    </div>

    <!-- Edit Drawer -->
    <a-drawer
      :width="420"
      :visible="visible"
      placement="right"
      unmount-on-close
      @ok="handleOk"
      @cancel="closeEditDrawer"
    >
      <template #title>
        <div class="drawer-title">
          <icon-edit class="heading-icon" />
          <span>编辑个人资料</span>
        </div>
      </template>

      <div class="avatar-upload-box">
        <a-upload
          action="/"
          :file-list="file ? [file] : []"
          :show-file-list="false"
          :custom-request="uploadAvatar"
          accept="image/*"
          @change="onChange"
        >
          <template #upload-button>
            <div class="upload-trigger">
              <a-avatar :size="72" shape="circle" class="upload-avatar">
                <img v-if="updateForm.userAvatar" alt="头像" :src="updateForm.userAvatar" />
                <span v-else>{{ (updateForm.userName || "用").slice(0, 1) }}</span>
              </a-avatar>
              <div class="upload-hint">
                <icon-camera />
                <span>点击更换头像</span>
              </div>
            </div>
          </template>
        </a-upload>
      </div>

      <a-form :model="updateForm" layout="vertical">
        <a-form-item field="userName" label="用户名称">
          <a-input v-model="updateForm.userName" placeholder="请输入用户名称" />
        </a-form-item>
        <a-form-item field="userProfile" label="个人简介">
          <a-textarea
            v-model="updateForm.userProfile"
            placeholder="介绍一下你的算法方向或开发经验..."
            :rows="4"
          />
        </a-form-item>
      </a-form>

      <template #footer>
        <a-space>
          <a-button @click="closeEditDrawer">取消</a-button>
          <a-button type="primary" :loading="saving" @click="handleOk">保存</a-button>
        </a-space>
      </template>
    </a-drawer>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { FileItem, Message, RequestOption } from "@arco-design/web-vue";
import { IconCamera, IconEdit, IconUser } from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import { useUserStore } from "@/stores";
import { Service, UserUpdateMyRequest } from "../../../../generated";

const userStore = useUserStore();
const visible = ref(false);
const saving = ref(false);
const file = ref<FileItem>();

const updateForm = ref<UserUpdateMyRequest>({
  userName: "",
  userAvatar: "",
  userProfile: "",
});

const roleMap: Record<string, { text: string; color: string }> = {
  super_admin: { text: "超级管理员", color: "red" },
  admin: { text: "管理员", color: "orangered" },
  user: { text: "社区成员", color: "arcoblue" },
  ban: { text: "已封禁", color: "gray" },
};

const roleInfo = computed(
  () => roleMap[userStore.loginUser.userRole || ""] || { text: "访客", color: "gray" }
);

const userAvatarImg = computed(() => userStore.loginUser.userAvatar);

const profileItems = computed(() => [
  {
    label: "用户名称",
    value: userStore.loginUser.userName || "-",
    numeric: false,
  },
  {
    label: "角色身份",
    value: roleInfo.value.text,
    numeric: false,
  },
  {
    label: "个人简介",
    value: userStore.loginUser.userProfile?.trim() || "暂无简介",
    numeric: false,
  },
  {
    label: "注册时间",
    value: userStore.loginUser.createTime
      ? dayjs(userStore.loginUser.createTime).format("YYYY-MM-DD HH:mm")
      : "-",
    numeric: true,
  },
  {
    label: "最近更新",
    value: userStore.loginUser.updateTime
      ? dayjs(userStore.loginUser.updateTime).format("YYYY-MM-DD HH:mm")
      : "-",
    numeric: true,
  },
]);

const openEditDrawer = () => {
  updateForm.value = {
    userName: userStore.loginUser.userName || "",
    userAvatar: userStore.loginUser.userAvatar || "",
    userProfile: userStore.loginUser.userProfile || "",
  };
  visible.value = true;
};

const closeEditDrawer = () => {
  visible.value = false;
};

const handleOk = async () => {
  saving.value = true;
  try {
    const res = await Service.updateMyUserUsingPost(updateForm.value);
    if (res.code === 200) {
      Message.success("个人资料更新成功");
      visible.value = false;
      await userStore.getLoginUser();
    } else {
      Message.error(res.message || "更新失败");
    }
  } catch {
    Message.error("更新失败");
  } finally {
    saving.value = false;
  }
};

const onChange = (fileList: FileItem[]) => {
  file.value = fileList[0];
};

const uploadAvatar = (option: RequestOption) => {
  let cancelled = false;
  void (async () => {
  const { fileItem } = option;
  if (!fileItem?.file) return;
  const formData = new FormData();
  formData.append("file", fileItem.file);
  try {
    const res = await Service.uploadUsingPost(formData as unknown as Blob);
    if (res.code === 200 && res.data) {
      if (cancelled) return;
      updateForm.value.userAvatar = res.data;
      Message.success("头像上传成功");
    } else {
      Message.error("头像上传失败");
    }
  } catch {
    Message.error("头像上传失败");
  }
  })();
  return { abort: () => { cancelled = true; } };
};
</script>

<style lang="less" scoped>
.about-card {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 18px 20px;
  height: 100%;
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
}

.heading-icon {
  color: var(--soj-accent);
  font-size: 16px;
}

.user-profile-head {
  text-align: center;
  padding: 8px 0 18px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--soj-border);

  .user-avatar {
    margin-bottom: 12px;
    border: 1px solid var(--soj-border);
    background: var(--soj-accent-soft);
    color: var(--soj-accent);
    font-size: 24px;
    font-weight: 600;
  }

  .user-name {
    font-size: 17px;
    font-weight: 700;
    color: var(--soj-ink-primary);
    margin-bottom: 6px;
  }
}

.meta-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  font-size: 13px;

  .meta-label {
    color: var(--soj-ink-muted);
    flex-shrink: 0;
  }

  .meta-value {
    color: var(--soj-ink-primary);
    text-align: right;
    word-break: break-word;
    line-height: 1.5;
  }
}

.drawer-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.avatar-upload-box {
  text-align: center;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: var(--soj-radius-md);
  background: var(--soj-bg-subtle);
  border: 1px dashed var(--soj-border-strong);
}

.upload-trigger {
  cursor: pointer;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.upload-avatar {
  border: 1px solid var(--soj-border);
  background: var(--soj-accent-soft);
  color: var(--soj-accent);
}

.upload-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--soj-accent);
}
</style>
