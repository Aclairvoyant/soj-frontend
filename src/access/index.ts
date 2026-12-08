import router from "@/router";
import pinia, { useUserStore } from "@/stores";
import AccessEnum from "@/access/accessEnum";
import checkAccess from "@/access/checkAccess";
import { Message } from "@arco-design/web-vue";

router.beforeEach(async (to, _from, next) => {
  const userStore = useUserStore(pinia);
  let loginUser = userStore.loginUser;

  // 自动获取当前登录用户信息
  if (!loginUser || !loginUser.userRole) {
    await userStore.getLoginUser();
    loginUser = userStore.loginUser;
  }

  const needAccess = (to.meta?.access as string) ?? AccessEnum.NOT_LOGIN;

  if (needAccess !== AccessEnum.NOT_LOGIN) {
    // 如果未登录，跳转到登录页
    if (
      !loginUser ||
      !loginUser.userRole ||
      loginUser.userRole === AccessEnum.NOT_LOGIN
    ) {
      Message.info("请先登录");
      next({ path: "/user/login", query: { redirect: to.fullPath } });
      return;
    }

    // 被封禁用户禁止访问任何认证路由
    if (loginUser.userRole === AccessEnum.BAN) {
      Message.error("您的账号已被封禁，无法访问该页面");
      next("/noAuth");
      return;
    }

    // 检查角色权限
    if (!checkAccess(loginUser, needAccess)) {
      Message.error("您没有权限访问");
      next("/noAuth");
      return;
    }
  }

  next();
});
