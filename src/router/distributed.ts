import { RouteRecordRaw } from "vue-router";
import AccessEnum from "@/access/accessEnum";

/**
 * 分布式判题管理系统路由配置
 * 仅限super_admin用户访问
 */
export const distributedRoutes: Array<RouteRecordRaw> = [
  {
    path: "/distributed",
    name: "分布式判题管理",
    component: () => import("@/layouts/DistributedLayout.vue"),
    redirect: "/distributed/dashboard",
    meta: {
      access: AccessEnum.SUPER_ADMIN,
      hideInMenu: true
    },
    children: [
      {
        path: "/distributed/dashboard",
        name: "分布式判题总览",
        component: () => import("@/views/distributed/Dashboard.vue"),
        meta: {
          access: AccessEnum.SUPER_ADMIN,
          hideInMenu: false
        }
      },
      {
        path: "/distributed/nodes",
        name: "判题节点管理",
        component: () => import("@/views/distributed/NodeManagement.vue"),
        meta: {
          access: AccessEnum.SUPER_ADMIN,
          hideInMenu: false
        }
      },
      {
        path: "/distributed/load-balance",
        name: "负载均衡配置",
        component: () => import("@/views/distributed/LoadBalanceConfig.vue"),
        meta: {
          access: AccessEnum.SUPER_ADMIN,
          hideInMenu: false
        }
      },
      {
        path: "/distributed/task-queue",
        name: "任务队列管理",
        component: () => import("@/views/distributed/TaskQueue.vue"),
        meta: {
          access: AccessEnum.SUPER_ADMIN,
          hideInMenu: false
        }
      },
      {
        path: "/distributed/system-config",
        name: "系统配置管理",
        component: () => import("@/views/distributed/SystemConfig.vue"),
        meta: {
          access: AccessEnum.SUPER_ADMIN,
          hideInMenu: false
        }
      },
      {
        path: "/distributed/monitor-screen",
        name: "监控大屏",
        component: () => import("@/views/distributed/MonitorScreen.vue"),
        meta: {
          access: AccessEnum.SUPER_ADMIN,
          hideInMenu: false
        }
      },
      {
        path: "/distributed/alerts",
        name: "系统告警管理",
        component: () => import("@/views/distributed/AlertManagement.vue"),
        meta: {
          access: AccessEnum.SUPER_ADMIN,
          hideInMenu: false
        }
      }
    ]
  }
];