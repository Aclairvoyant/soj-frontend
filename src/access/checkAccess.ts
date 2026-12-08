import AccessEnum from "@/access/accessEnum";

/**
 * 检查权限（默认 fail-closed）
 * @param loginUser 当前登录用户
 * @param needAccess 需要的权限
 * @returns 是否有权限
 */
const checkAccess = (loginUser: any, needAccess: string = AccessEnum.NOT_LOGIN): boolean => {
  const loginUserAccess = loginUser?.userRole ?? AccessEnum.NOT_LOGIN;

  if (needAccess === AccessEnum.NOT_LOGIN) {
    return true;
  }

  // 被封禁用户拒绝访问任何需要登录的路由
  if (loginUserAccess === AccessEnum.BAN) {
    return false;
  }

  // 需要登录即可访问
  if (needAccess === AccessEnum.USER) {
    return (
      loginUserAccess === AccessEnum.USER ||
      loginUserAccess === AccessEnum.ADMIN ||
      loginUserAccess === AccessEnum.SUPER_ADMIN
    );
  }

  // 需要管理员权限
  if (needAccess === AccessEnum.ADMIN) {
    return (
      loginUserAccess === AccessEnum.ADMIN ||
      loginUserAccess === AccessEnum.SUPER_ADMIN
    );
  }

  // 需要超级管理员权限
  if (needAccess === AccessEnum.SUPER_ADMIN) {
    return loginUserAccess === AccessEnum.SUPER_ADMIN;
  }

  // 未知权限标识默认拒绝（fail-closed）
  return false;
};

/**
 * 检查用户角色权限（支持四角色系统）
 */
export const checkRoleAccess = (
  loginUser: any,
  requiredRoles: string | string[],
  logic: "AND" | "OR" = "OR"
): boolean => {
  if (!loginUser || !loginUser.userRole) {
    return false;
  }

  const userRole = loginUser.userRole as string;

  if (!requiredRoles) {
    return true;
  }

  if (typeof requiredRoles === "string") {
    return userRole === requiredRoles;
  }

  if (Array.isArray(requiredRoles)) {
    if (logic === "AND") {
      return requiredRoles.every((role) => userRole === role);
    }
    return requiredRoles.includes(userRole);
  }

  return false;
};

/**
 * 检查用户是否为管理员（admin 或 super_admin）
 */
export const isAdminUser = (loginUser: any): boolean => {
  return checkRoleAccess(loginUser, [AccessEnum.ADMIN, AccessEnum.SUPER_ADMIN], "OR");
};

/**
 * 检查用户是否为超级管理员
 */
export const isSuperAdminUser = (loginUser: any): boolean => {
  return checkRoleAccess(loginUser, AccessEnum.SUPER_ADMIN);
};

/**
 * 检查用户是否被封禁
 */
export const isBannedUser = (loginUser: any): boolean => {
  return checkRoleAccess(loginUser, AccessEnum.BAN);
};

export default checkAccess;
