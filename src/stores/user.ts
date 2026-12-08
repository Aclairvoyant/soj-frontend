import { defineStore } from "pinia";
import { ref, computed } from "vue";
import AccessEnum from "@/access/accessEnum";
import { Service } from "../../generated";
import type { UserPermissionVO } from "../../generated";

export interface LoginUserState {
  userName: string;
  id?: number | string;
  userRole?: string;
  userAvatar?: string;
  userProfile?: string;
  email?: string;
  createTime?: string;
  updateTime?: string;
  roleId?: number;
  permissionVersion?: number;
}

const DEFAULT_USER: LoginUserState = {
  userName: "未登录",
};

const PERMISSION_CACHE_TTL_MS = 30 * 60 * 1000;

export const useUserStore = defineStore("user", () => {
  const loginUser = ref<LoginUserState>({ ...DEFAULT_USER });
  const userPermissions = ref<UserPermissionVO | null>(null);
  const permissionCacheTime = ref<number | null>(null);
  const permissionLoading = ref(false);

  const isLoggedIn = computed<boolean>(() => {
    return Boolean(
      loginUser.value.id &&
        loginUser.value.userName &&
        loginUser.value.userName !== "未登录"
    );
  });

  const userRole = computed<string>(() => {
    return loginUser.value.userRole || AccessEnum.NOT_LOGIN;
  });

  const isAdmin = computed<boolean>(() => {
    const role = loginUser.value.userRole;
    return role === AccessEnum.ADMIN || role === AccessEnum.SUPER_ADMIN;
  });

  const isSuperAdmin = computed<boolean>(() => {
    return loginUser.value.userRole === AccessEnum.SUPER_ADMIN;
  });

  const isBanned = computed<boolean>(() => {
    return loginUser.value.userRole === AccessEnum.BAN;
  });

  const isPermissionCacheValid = computed<boolean>(() => {
    if (!permissionCacheTime.value) {
      return false;
    }
    return Date.now() - permissionCacheTime.value < PERMISSION_CACHE_TTL_MS;
  });

  function updateUser(payload?: Partial<LoginUserState> | null): void {
    loginUser.value = payload ? { ...DEFAULT_USER, ...payload } : { ...DEFAULT_USER };
  }

  function clearPermissions(): void {
    userPermissions.value = null;
    permissionCacheTime.value = null;
    permissionLoading.value = false;
  }

  async function getUserPermissions(params: {
    userId: number | string;
    forceRefresh?: boolean;
  }): Promise<UserPermissionVO | null> {
    const { userId, forceRefresh = false } = params;
    if (!forceRefresh && isPermissionCacheValid.value && userPermissions.value) {
      return userPermissions.value;
    }
    if (!userId) {
      return null;
    }

    try {
      permissionLoading.value = true;
      const response = await Service.getUserPermissionsUsingGet(userId);
      if (response.code === 200 && response.data) {
        userPermissions.value = response.data;
        permissionCacheTime.value = Date.now();
        return response.data;
      }
      return null;
    } catch (error) {
      console.error("获取用户权限信息失败:", error);
      return null;
    } finally {
      permissionLoading.value = false;
    }
  }

  async function getLoginUser(payload?: any): Promise<void> {
    try {
      const res = payload === undefined ? await Service.getLoginUserUsingGet() : payload;
      if (res?.code === 200 && res.data) {
        updateUser(res.data);
        if (res.data.id && res.data.userName !== "未登录") {
          await getUserPermissions({ userId: res.data.id });
        }
      } else {
        updateUser({
          ...DEFAULT_USER,
          userRole: AccessEnum.NOT_LOGIN,
        });
        clearPermissions();
      }
    } catch (error) {
      console.error("获取用户信息失败:", error);
      updateUser({
        ...DEFAULT_USER,
        userRole: AccessEnum.NOT_LOGIN,
      });
      clearPermissions();
    }
  }

  async function refreshUserPermissions(): Promise<UserPermissionVO | null> {
    if (loginUser.value.id) {
      return await getUserPermissions({
        userId: loginUser.value.id,
        forceRefresh: true,
      });
    }
    return null;
  }

  async function logout(): Promise<void> {
    const response = await Service.userLogoutUsingPost();
    if (response.code !== 200 || response.data !== true) {
      throw new Error(response.message || "退出登录失败");
    }
    updateUser({ ...DEFAULT_USER, userRole: AccessEnum.NOT_LOGIN });
    clearPermissions();
  }

  async function updatePermissionVersion(newVersion: number): Promise<void> {
    if (loginUser.value.permissionVersion !== newVersion) {
      loginUser.value.permissionVersion = newVersion;
      await refreshUserPermissions();
    }
  }

  return {
    loginUser,
    userPermissions,
    permissionCacheTime,
    permissionLoading,
    isLoggedIn,
    userRole,
    isAdmin,
    isSuperAdmin,
    isBanned,
    isPermissionCacheValid,
    updateUser,
    clearPermissions,
    getLoginUser,
    getUserPermissions,
    refreshUserPermissions,
    logout,
    updatePermissionVersion,
  };
});
