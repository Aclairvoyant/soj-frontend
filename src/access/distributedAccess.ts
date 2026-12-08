import AccessEnum from "./accessEnum";
import type { LoginUserVO } from "../../generated";

/**
 * 分布式判题系统权限检查
 * @param loginUser 当前登录用户
 * @returns 是否有访问权限
 */
export const checkDistributedAccess = (
  loginUser: LoginUserVO | null | undefined
): boolean => {
  if (!loginUser || !loginUser.userRole) {
    return false;
  }

  // 只有 super_admin 可以访问分布式判题管理系统
  return loginUser.userRole === AccessEnum.SUPER_ADMIN;
};

/**
 * 检查是否是超级管理员
 */
export const isSuperAdmin = (
  loginUser: LoginUserVO | null | undefined
): boolean => {
  return checkDistributedAccess(loginUser);
};

/**
 * 获取分布式系统访问权限级别
 */
export const getDistributedAccessLevel = (
  loginUser: LoginUserVO | null | undefined
): string => {
  if (isSuperAdmin(loginUser)) {
    return "超级管理员 - 完全访问权限";
  }
  return "无访问权限";
};

/**
 * 分布式系统功能权限枚举
 */
export const DistributedPermissions = {
  NODE_VIEW: "distributed:node:view",
  NODE_MANAGE: "distributed:node:manage",
  NODE_CONFIG: "distributed:node:config",

  LOAD_BALANCE_VIEW: "distributed:loadbalance:view",
  LOAD_BALANCE_CONFIG: "distributed:loadbalance:config",

  QUEUE_VIEW: "distributed:queue:view",
  QUEUE_MANAGE: "distributed:queue:manage",

  SYSTEM_CONFIG_VIEW: "distributed:system:view",
  SYSTEM_CONFIG_MANAGE: "distributed:system:manage",

  MONITOR_VIEW: "distributed:monitor:view",
  MONITOR_MANAGE: "distributed:monitor:manage",

  ALERT_VIEW: "distributed:alert:view",
  ALERT_HANDLE: "distributed:alert:handle",
};

/**
 * 检查特定功能权限
 */
export const hasDistributedPermission = (
  loginUser: LoginUserVO | null | undefined,
  _permission: string
): boolean => {
  if (isSuperAdmin(loginUser)) {
    return true;
  }
  return false;
};
