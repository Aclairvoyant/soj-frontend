import type { RouteRecordRaw } from "vue-router";
import AccessEnum from "@/access/accessEnum";
import { distributedRoutes } from "./distributed";

export const routes: Array<RouteRecordRaw> = [
  {
    path: "/user",
    redirect: "/user/login",
    name: "用户",
    meta: {
      hideInMenu: true,
    },
    children: [
      {
        path: "/user/login",
        name: "登录注册",
        component: () => import("@/views/user/UserLoginIndex.vue"),
      },
    ],
  },
  {
    path: "/",
    name: "首页",
    component: () => import("@/views/home/HomeView.vue"),
  },
  {
    path: "/questions",
    name: "题目列表",
    component: () => import("@/views/question/QuestionsView.vue"),
  },
  {
    path: "/problemSets",
    name: "题单训练",
    component: () => import("@/views/question/ProblemSetsView.vue"),
  },
  {
    path: "/contests",
    name: "比赛列表",
    component: () => import("@/views/contest/ContestListView.vue"),
  },
  {
    path: "/contest/:id",
    name: "比赛详情",
    component: () => import("@/views/contest/ContestDetailView.vue"),
    props: true,
    meta: {
      hideInMenu: true,
    },
  },
  {
    path: "/contest/:contestId/problem/:problemId",
    name: "比赛做题",
    component: () => import("@/views/contest/ContestProblemView.vue"),
    props: true,
    meta: {
      access: AccessEnum.USER,
      hideInMenu: true,
    },
  },
  {
    path: "/contest/:id/ranking",
    name: "比赛排名",
    component: () => import("@/views/contest/ContestRankingView.vue"),
    props: true,
    meta: {
      hideInMenu: true,
    },
  },
  {
    path: "/contest/:id/submissions",
    name: "比赛提交记录",
    component: () => import("@/views/contest/ContestSubmissionView.vue"),
    props: true,
    meta: {
      hideInMenu: true,
    },
  },
  {
    path: "/add/contest",
    name: "创建比赛",
    component: () => import("@/views/contest/AddContestView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
    },
  },
  {
    path: "/update/contest",
    name: "更新比赛",
    component: () => import("@/views/contest/AddContestView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
      hideInMenu: true,
    },
  },
  {
    path: "/manage/contest",
    name: "管理比赛",
    component: () => import("@/views/contest/ContestManageView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
    },
  },
  {
    path: "/add/post",
    name: "发布帖子",
    component: () => import("@/views/post/AddPostView.vue"),
    meta: {
      access: AccessEnum.USER,
    },
  },
  {
    path: "/add/question",
    name: "创建题目",
    component: () => import("@/views/question/AddQuestionView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
    },
  },
  {
    path: "/update/question",
    name: "更新题目",
    component: () => import("@/views/question/AddQuestionView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
      hideInMenu: true,
    },
  },
  {
    path: "/manage/question/",
    name: "管理题目",
    component: () => import("@/views/question/ManageQuestionView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
    },
  },
  {
    path: "/view/question/:id",
    name: "在线做题",
    component: () => import("@/views/question/DoQuestionView.vue"),
    props: true,
    meta: {
      access: AccessEnum.USER,
      hideInMenu: true,
    },
  },
  {
    path: "/question_submit",
    name: "浏览题目提交",
    component: () => import("@/views/question/QuestionSubmitView.vue"),
  },
  {
    path: "/announcements",
    name: "公告列表",
    component: () => import("@/views/announcement/AnnouncementListView.vue"),
    meta: {
      hideInMenu: true,
    },
  },
  {
    path: "/add/announcement",
    name: "添加公告",
    component: () => import("@/views/announcement/AddAnnouncementView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
    },
  },
  {
    path: "/manage/announcement/",
    name: "管理公告",
    component: () => import("@/views/announcement/ManageAnnouncementView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
    },
  },
  {
    path: "/update/announcement",
    name: "更新公告",
    component: () => import("@/views/announcement/AddAnnouncementView.vue"),
    meta: {
      access: AccessEnum.ADMIN,
      hideInMenu: true,
    },
  },
  {
    path: "/manage/problemSets",
    name: "题单管理",
    component: () => import("@/views/question/ManageProblemSetsView.vue"),
    meta: {
      access: AccessEnum.USER,
    },
  },
  {
    path: "/message/center",
    name: "消息中心",
    component: () => import("@/views/message/MessageCenterView.vue"),
    meta: {
      access: AccessEnum.USER,
      hideInMenu: true,
    },
  },
  {
    path: "/admin/message/send",
    name: "发送管理消息",
    component: () => import("@/views/message/AdminMessageSendViewOptimized.vue"),
    meta: {
      access: AccessEnum.ADMIN,
    },
  },
  {
    path: "/permission",
    name: "权限管理",
    component: () => import("@/views/permission/PermissionManagement.vue"),
    meta: {
      access: AccessEnum.ADMIN,
      hideInMenu: true,
    },
    children: [
      {
        path: "/permission/users",
        name: "用户权限管理",
        component: () => import("@/views/permission/UserManagement.vue"),
        meta: {
          access: AccessEnum.ADMIN,
          hideInMenu: true,
        },
      },
      {
        path: "/permission/roles",
        name: "角色权限管理",
        component: () => import("@/views/permission/RoleManagement.vue"),
        meta: {
          access: AccessEnum.ADMIN,
          hideInMenu: true,
        },
      },
      {
        path: "/permission/config",
        name: "权限配置管理",
        component: () => import("@/views/permission/PermissionConfig.vue"),
        meta: {
          access: AccessEnum.ADMIN,
          hideInMenu: true,
        },
      },
      {
        path: "/permission/logs",
        name: "权限操作日志",
        component: () => import("@/views/permission/OperationLog.vue"),
        meta: {
          access: AccessEnum.ADMIN,
          hideInMenu: true,
        },
      },
      {
        path: "/permission/checker",
        name: "权限检查工具",
        component: () => import("@/views/permission/PermissionChecker.vue"),
        meta: {
          access: AccessEnum.ADMIN,
          hideInMenu: true,
        },
      },
      {
        path: "/permission/cache",
        name: "权限缓存管理",
        component: () => import("@/views/permission/CacheManagement.vue"),
        meta: {
          access: AccessEnum.ADMIN,
          hideInMenu: true,
        },
      },
    ],
  },
  {
    path: "/workplace",
    name: "个人数据总览",
    component: () => import("@/views/workplace/index.vue"),
    meta: {
      access: AccessEnum.USER,
      hideInMenu: true,
    },
  },
  {
    path: "/post/:postId",
    name: "PostDetail",
    props: true,
    component: () => import("@/views/post/PostDetailView.vue"),
    meta: {
      hideInMenu: true,
    },
  },
  // 分布式判题管理路由
  ...distributedRoutes,
  {
    path: "/noAuth",
    name: "无权限",
    component: () => import("@/views/NoAuthView.vue"),
    meta: {
      hideInMenu: true,
    },
  },
  {
    path: "/:pathMatch(.*)*",
    name: "404",
    component: () => import("@/views/NoAuthView.vue"),
    meta: {
      hideInMenu: true,
    },
  },
];
