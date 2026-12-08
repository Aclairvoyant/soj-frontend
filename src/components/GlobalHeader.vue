<template>
  <header id="globalHeader" class="soj-header">
    <div class="header-inner">
      <!-- Brand Mark -->
      <router-link to="/" class="brand-link" aria-label="SOJ 首页">
        <span class="brand-mark">
          <icon-code-square class="brand-icon" />
        </span>
        <span class="brand-name">SOJ</span>
      </router-link>

      <!-- Primary Navigation (6 core links) -->
      <nav class="primary-nav" aria-label="主导航">
        <router-link
          v-for="item in coreNavItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{ active: isNavActive(item.path) }"
        >
          <component :is="item.icon" class="nav-icon" />
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- Right Action Controls -->
      <div class="header-actions">
        <!-- Admin Console Dropdown -->
        <a-dropdown
          v-if="isLoggedIn && isAdmin"
          trigger="click"
          position="br"
        >
          <button type="button" class="action-pill admin-trigger">
            <icon-apps class="action-icon" />
            <span class="action-label">管理台</span>
            <icon-down class="caret-icon" />
          </button>
          <template #content>
            <div class="dropdown-group-label">内容与竞赛</div>
            <a-doption
              v-for="item in adminNavItems"
              :key="item.path"
              @click="navigateTo(item.path)"
            >
              <template #icon>
                <component :is="item.icon" />
              </template>
              {{ item.label }}
            </a-doption>
            <template v-if="isSuperAdminForDistributed">
              <a-divider style="margin:4px 0" />
              <div class="dropdown-group-label">系统运维</div>
              <a-doption @click="navigateTo('/distributed/dashboard')">
                <template #icon>
                  <icon-cloud />
                </template>
                分布式判题
              </a-doption>
            </template>
          </template>
        </a-dropdown>

        <!-- Theme Switcher -->
        <a-tooltip
          :content="themeStore.isDark ? '切换浅色模式' : '切换深色模式'"
          position="bottom"
        >
          <button
            type="button"
            class="icon-btn"
            :aria-label="themeStore.isDark ? '切换浅色模式' : '切换深色模式'"
            @click="themeStore.toggleTheme()"
          >
            <icon-sun v-if="themeStore.isDark" />
            <icon-moon v-else />
          </button>
        </a-tooltip>

        <!-- Messages -->
        <div v-if="isLoggedIn" class="message-slot">
          <MessageBadge />
        </div>

        <!-- User Account -->
        <template v-if="isLoggedIn">
          <a-dropdown trigger="click" position="br">
            <button type="button" class="user-trigger">
              <a-avatar :size="28" class="user-avatar">
                <img
                  v-if="loginUser.userAvatar"
                  :src="loginUser.userAvatar"
                  :alt="loginUser.userName"
                />
                <span v-else>{{ userInitial }}</span>
              </a-avatar>
              <span class="user-name">{{ loginUser.userName }}</span>
              <icon-down class="caret-icon" />
            </button>
            <template #content>
              <div class="user-menu-header">
                <div class="user-menu-name">{{ loginUser.userName }}</div>
                <div class="user-menu-role">{{ roleLabel }}</div>
              </div>
              <a-divider style="margin:4px 0" />
              <a-doption @click="navigateTo('/workplace')">
                <template #icon><icon-user /></template>
                个人中心
              </a-doption>
              <a-doption @click="navigateTo('/manage/problemSets')">
                <template #icon><icon-book /></template>
                我的题单
              </a-doption>
              <a-doption @click="navigateTo('/message/center')">
                <template #icon><icon-message /></template>
                消息中心
              </a-doption>
              <a-doption @click="navigateTo('/workplace')">
                <template #icon><icon-settings /></template>
                账户设置
              </a-doption>
              <a-divider style="margin:4px 0" />
              <a-doption class="logout-option" @click="openLogoutModal">
                <template #icon><icon-export /></template>
                退出登录
              </a-doption>
            </template>
          </a-dropdown>
        </template>

        <template v-else>
          <a-button
            type="primary"
            size="small"
            class="login-cta"
            @click="navigateTo('/user/login')"
          >
            登录 / 注册
          </a-button>
        </template>

        <!-- Mobile Menu Button (< 900px) -->
        <button
          type="button"
          class="icon-btn mobile-menu-btn"
          aria-label="打开导航菜单"
          @click="mobileDrawerVisible = true"
        >
          <icon-menu />
        </button>
      </div>
    </div>

    <!-- Mobile Responsive Drawer -->
    <a-drawer
      v-model:visible="mobileDrawerVisible"
      placement="right"
      :width="280"
      :footer="false"
      class="mobile-nav-drawer"
    >
      <template #title>
        <div class="drawer-brand">
          <span class="brand-mark small">
            <icon-code-square class="brand-icon" />
          </span>
          <span class="brand-name">SOJ</span>
        </div>
      </template>

      <div class="drawer-body">
        <div class="drawer-section">
          <div class="drawer-section-title">导航</div>
          <button
            v-for="item in coreNavItems"
            :key="item.path"
            type="button"
            class="drawer-nav-item"
            :class="{ active: isNavActive(item.path) }"
            @click="handleMobileNav(item.path)"
          >
            <component :is="item.icon" class="nav-icon" />
            <span>{{ item.label }}</span>
          </button>
        </div>

        <div v-if="isLoggedIn && isAdmin" class="drawer-section">
          <div class="drawer-section-title">管理台</div>
          <button
            v-for="item in adminNavItems"
            :key="item.path"
            type="button"
            class="drawer-nav-item"
            :class="{ active: route.path === item.path }"
            @click="handleMobileNav(item.path)"
          >
            <component :is="item.icon" class="nav-icon" />
            <span>{{ item.label }}</span>
          </button>
          <button
            v-if="isSuperAdminForDistributed"
            type="button"
            class="drawer-nav-item"
            :class="{ active: route.path.startsWith('/distributed') }"
            @click="handleMobileNav('/distributed/dashboard')"
          >
            <icon-cloud class="nav-icon" />
            <span>分布式判题</span>
          </button>
        </div>

        <div class="drawer-section">
          <div class="drawer-section-title">账户与外观</div>
          <button
            type="button"
            class="drawer-nav-item"
            @click="themeStore.toggleTheme()"
          >
            <icon-sun v-if="themeStore.isDark" class="nav-icon" />
            <icon-moon v-else class="nav-icon" />
            <span>{{ themeStore.isDark ? "切换浅色模式" : "切换深色模式" }}</span>
          </button>
          <template v-if="isLoggedIn">
            <button
              type="button"
              class="drawer-nav-item"
              @click="handleMobileNav('/workplace')"
            >
              <icon-user class="nav-icon" />
              <span>个人中心</span>
            </button>
            <button
              type="button"
              class="drawer-nav-item"
              @click="handleMobileNav('/message/center')"
            >
              <icon-message class="nav-icon" />
              <span>消息中心</span>
            </button>
            <button
              type="button"
              class="drawer-nav-item danger"
              @click="
                mobileDrawerVisible = false;
                openLogoutModal();
              "
            >
              <icon-export class="nav-icon" />
              <span>退出登录</span>
            </button>
          </template>
          <template v-else>
            <button
              type="button"
              class="drawer-nav-item primary"
              @click="handleMobileNav('/user/login')"
            >
              <icon-user class="nav-icon" />
              <span>登录 / 注册</span>
            </button>
          </template>
        </div>
      </div>
    </a-drawer>

    <!-- Logout Confirmation Modal -->
    <a-modal
      v-model:visible="logoutModalVisible"
      title="退出登录"
      ok-text="确认退出"
      cancel-text="取消"
      :ok-button-props="{ status: 'danger' }"
      :width="400"
      :on-before-ok="confirmLogout"
      @cancel="logoutModalVisible = false"
    >
      <div class="logout-modal-body">
        确定要退出当前账号 <strong>{{ loginUser.userName }}</strong> 吗？退出后需要重新登录以提交代码和访问个人数据。
      </div>
    </a-modal>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import message from "@arco-design/web-vue/es/message";
import { useMessageStore, useThemeStore, useUserStore } from "@/stores";
import { usePermission } from "@/hooks/usePermission";
import { isSuperAdmin as checkSuperAdmin } from "@/access/distributedAccess";
import MessageBadge from "@/components/MessageBadge.vue";
import {
  IconApps,
  IconBook,
  IconCloud,
  IconCode,
  IconCodeSquare,
  IconDown,
  IconExport,
  IconHistory,
  IconHome,
  IconList,
  IconMenu,
  IconMessage,
  IconMoon,
  IconNotification,
  IconPlus,
  IconPlusCircle,
  IconSafe,
  IconSend,
  IconSettings,
  IconSun,
  IconTrophy,
  IconUser,
} from "@arco-design/web-vue/es/icon";

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const messageStore = useMessageStore();
const themeStore = useThemeStore();
const { isAdmin } = usePermission();

const logoutModalVisible = ref(false);
const mobileDrawerVisible = ref(false);

const loginUser = computed(() => userStore.loginUser);
const isLoggedIn = computed(() => userStore.isLoggedIn);

const isSuperAdminForDistributed = computed(() => {
  return checkSuperAdmin(loginUser.value as any);
});

const userInitial = computed(() => {
  const name = loginUser.value.userName || "U";
  return name.slice(0, 1).toUpperCase();
});

const roleLabel = computed(() => {
  const role = loginUser.value.userRole;
  if (role === "super_admin") return "超级管理员";
  if (role === "admin") return "管理员";
  return "普通用户";
});

const coreNavItems = [
  { path: "/", label: "首页", icon: IconHome },
  { path: "/questions", label: "题库", icon: IconCode },
  { path: "/problemSets", label: "题单", icon: IconBook },
  { path: "/contests", label: "竞赛", icon: IconTrophy },
  { path: "/question_submit", label: "提交记录", icon: IconHistory },
  { path: "/announcements", label: "公告", icon: IconNotification },
];

const adminNavItems = [
  { path: "/manage/question/", label: "题目管理", icon: IconList },
  { path: "/add/question", label: "创建题目", icon: IconPlusCircle },
  { path: "/manage/contest", label: "竞赛管理", icon: IconTrophy },
  { path: "/add/contest", label: "创建竞赛", icon: IconPlus },
  { path: "/manage/announcement/", label: "公告管理", icon: IconNotification },
  { path: "/admin/message/send", label: "消息群发", icon: IconSend },
  { path: "/permission", label: "权限管理", icon: IconSafe },
];

const isNavActive = (itemPath: string) => {
  const current = route.path;
  if (itemPath === "/") {
    return current === "/";
  }
  if (itemPath === "/questions") {
    return current === "/questions" || current.startsWith("/view/question/");
  }
  if (itemPath === "/contests") {
    return current === "/contests" || current.startsWith("/contest/");
  }
  if (itemPath === "/problemSets") {
    return current === "/problemSets" || current === "/manage/problemSets";
  }
  return current === itemPath || current.startsWith(`${itemPath}/`);
};

const navigateTo = (path: string) => {
  router.push(path);
};

const handleMobileNav = (path: string) => {
  mobileDrawerVisible.value = false;
  router.push(path);
};

const openLogoutModal = () => {
  if (isLoggedIn.value) {
    logoutModalVisible.value = true;
  } else {
    router.push("/user/login");
  }
};

const confirmLogout = async () => {
  try {
    await userStore.logout();
    logoutModalVisible.value = false;
    message.success("已安全退出登录");
    await router.replace("/");
    return true;
  } catch {
    message.error("未能确认退出登录，请重试");
    return false;
  }
};

onMounted(async () => {
  const userId = loginUser.value?.id;
  if (userId && isLoggedIn.value) {
    await messageStore.initialize(userId);
  }
});
</script>

<style lang="less" scoped>
.soj-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  height: var(--soj-header-height);
  background-color: var(--soj-bg-surface);
  border-bottom: 1px solid var(--soj-border);
  width: 100%;
}

.header-inner {
  height: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--soj-ink-primary);
  flex-shrink: 0;
  padding: 4px 6px 4px 0;
  border-radius: var(--soj-radius-sm);
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 0.85;
  }
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--soj-radius-sm);
  background-color: var(--soj-accent);
  color: #ffffff;

  &.small {
    width: 24px;
    height: 24px;
  }
}

.brand-icon {
  font-size: 16px;
}

.brand-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--soj-ink-primary);
}

.primary-nav {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
  margin-left: 8px;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--soj-radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--soj-ink-secondary);
  text-decoration: none;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }

  &.active {
    background-color: var(--soj-accent-soft);
    color: var(--soj-accent);
    font-weight: 600;
  }
}

.nav-icon {
  font-size: 15px;
  flex-shrink: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.action-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border-radius: var(--soj-radius-sm);
  border: 1px solid var(--soj-border);
  background-color: var(--soj-bg-subtle);
  color: var(--soj-ink-primary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;

  &:hover {
    border-color: var(--soj-border-strong);
    background-color: var(--soj-bg-hover);
  }
}

.action-icon {
  font-size: 14px;
  color: var(--soj-accent);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--soj-radius-sm);
  border: 1px solid transparent;
  background-color: transparent;
  color: var(--soj-ink-secondary);
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }
}

.message-slot {
  display: flex;
  align-items: center;
}

.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 8px 0 4px;
  border-radius: var(--soj-radius-sm);
  border: 1px solid transparent;
  background-color: transparent;
  color: var(--soj-ink-primary);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;

  &:hover {
    background-color: var(--soj-bg-hover);
    border-color: var(--soj-border);
  }
}

.user-avatar {
  background-color: var(--soj-accent-soft);
  color: var(--soj-accent);
  font-size: 12px;
  font-weight: 600;
}

.user-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--soj-ink-primary);
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.caret-icon {
  font-size: 12px;
  color: var(--soj-ink-muted);
}

.login-cta {
  height: 32px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 500;
}

.dropdown-group-label {
  padding: 6px 12px 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--soj-ink-muted);
  letter-spacing: 0.04em;
}

.user-menu-header {
  padding: 6px 12px;
}

.user-menu-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.user-menu-role {
  font-size: 12px;
  color: var(--soj-ink-muted);
  margin-top: 2px;
}

.logout-option {
  color: var(--soj-wa);
}

.logout-modal-body {
  font-size: 14px;
  line-height: 1.6;
  color: var(--soj-ink-secondary);

  strong {
    color: var(--soj-ink-primary);
  }
}

.mobile-menu-btn {
  display: none;
}

/* Mobile Drawer Styles */
.drawer-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.drawer-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.drawer-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.drawer-section-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--soj-ink-muted);
  padding: 4px 8px;
  letter-spacing: 0.04em;
}

.drawer-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border: none;
  border-radius: var(--soj-radius-sm);
  background: transparent;
  color: var(--soj-ink-secondary);
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: var(--soj-bg-hover);
    color: var(--soj-ink-primary);
  }

  &.active {
    background-color: var(--soj-accent-soft);
    color: var(--soj-accent);
    font-weight: 600;
  }

  &.primary {
    color: var(--soj-accent);
    font-weight: 600;
  }

  &.danger {
    color: var(--soj-wa);
  }
}

@media (max-width: 900px) {
  .header-inner {
    padding: 0 14px;
  }

  .primary-nav,
  .admin-trigger,
  .user-name {
    display: none;
  }

  .mobile-menu-btn {
    display: inline-flex;
  }
}
</style>
