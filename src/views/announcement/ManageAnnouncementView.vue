<template>
  <div class="manage-announcement-container">
    <div class="page-container">
      <!-- Page Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">
            <icon-notification class="title-icon" />
            <span>公告管理</span>
          </h1>
          <p class="page-subtitle">管理系统公告的发布、展示状态与历史记录</p>
        </div>
        <div class="header-actions">
          <a-button @click="loadData" :loading="loading">
            <template #icon><icon-refresh /></template>
            刷新
          </a-button>
          <a-button type="primary" @click="goToAddAnnouncement">
            <template #icon><icon-plus /></template>
            发布公告
          </a-button>
        </div>
      </header>

      <!-- Filter Bar -->
      <section class="filter-bar">
        <a-input
          v-model="searchParams.title"
          placeholder="公告标题"
          allow-clear
          class="filter-input"
          @press-enter="doSubmit"
        />
        <a-input
          v-model="searchParams.content"
          placeholder="内容关键词"
          allow-clear
          class="filter-input"
          @press-enter="doSubmit"
        />
        <a-select
          v-model="searchParams.status"
          placeholder="显示状态"
          allow-clear
          class="filter-select"
        >
          <a-option :value="0">已展示</a-option>
          <a-option :value="1">已隐藏</a-option>
        </a-select>
        <div class="filter-actions">
          <a-button type="primary" @click="doSubmit" :loading="loading">
            <template #icon><icon-search /></template>
            搜索
          </a-button>
          <a-button @click="resetFilters">重置</a-button>
        </div>
      </section>

      <!-- Table Panel -->
      <section class="table-panel">
        <div class="table-toolbar">
          <div class="table-title">
            <icon-list class="heading-icon" />
            <span>公告列表</span>
            <span class="count-pill tabular-nums">{{ total }}</span>
          </div>
        </div>

        <a-table
          :columns="columns"
          :data="dataList"
          :loading="loading"
          :pagination="{
            showTotal: true,
            pageSize: searchParams.pageSize,
            current: searchParams.current,
            total,
            showJumper: true,
            showPageSize: true,
            pageSizeOptions: [10, 20],
          }"
          @page-change="onPageChange"
          @page-size-change="onPageSizeChange"
          row-key="id"
          :bordered="false"
          :scroll="{ x: 960 }"
        >
          <template #status="{ record }">
            <a-tag :color="record.status === 0 ? 'green' : 'orangered'" size="small">
              {{ record.status === 0 ? "已展示" : "已隐藏" }}
            </a-tag>
          </template>

          <template #createTime="{ record }">
            <span class="time-text tabular-nums">
              {{ formatTime(record.createTime) }}
            </span>
          </template>

          <template #updateTime="{ record }">
            <span class="time-text tabular-nums">
              {{ formatTime(record.updateTime) }}
            </span>
          </template>

          <template #content="{ record }">
            <div class="content-cell">
              <span class="content-preview">{{ getContentPreview(record.content) }}</span>
              <a-button type="text" size="mini" @click="viewAnnouncement(record)">
                预览
              </a-button>
            </div>
          </template>

          <template #optional="{ record }">
            <a-space size="mini">
              <a-button type="text" size="mini" @click="viewAnnouncement(record)">
                查看
              </a-button>
              <a-button type="text" size="mini" @click="doUpdate(record)">
                修改
              </a-button>
              <a-button type="text" size="mini" @click="toggleStatus(record)">
                {{ record.status === 0 ? "隐藏" : "展示" }}
              </a-button>
              <a-popconfirm
                content="确定要删除此公告吗？"
                type="warning"
                ok-text="确定"
                cancel-text="取消"
                @ok="doDelete(record)"
              >
                <a-button type="text" size="mini" status="danger">删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </a-table>
      </section>
    </div>

    <!-- Announcement Detail Modal -->
    <a-modal
      v-model:visible="detailModalVisible"
      :title="currentAnnouncement?.title || '公告详情'"
      width="780px"
      :footer="false"
    >
      <div v-if="currentAnnouncement" class="detail-modal-body">
        <div class="detail-meta tabular-nums">
          <a-tag :color="currentAnnouncement.status === 0 ? 'green' : 'orangered'" size="small">
            {{ currentAnnouncement.status === 0 ? "已展示" : "已隐藏" }}
          </a-tag>
          <span>发布时间：{{ formatTime(currentAnnouncement.createTime) }}</span>
          <span v-if="currentAnnouncement.user?.userName">
            发布人：{{ currentAnnouncement.user.userName }}
          </span>
        </div>
        <div class="detail-markdown">
          <MdViewerV3 :value="currentAnnouncement.content || ''" />
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import type { TableColumnData } from "@arco-design/web-vue";
import {
  IconList,
  IconNotification,
  IconPlus,
  IconRefresh,
  IconSearch,
} from "@arco-design/web-vue/es/icon";
import dayjs from "@/utils/dayjs";
import { Announcement, Service } from "../../../generated";
import MdViewerV3 from "@/components/MdViewerV3.vue";

interface AnnouncementRow extends Announcement {
  user?: {
    userName?: string;
  };
}

const router = useRouter();
const loading = ref(false);
const detailModalVisible = ref(false);
const currentAnnouncement = ref<AnnouncementRow | null>(null);

const dataList = ref<AnnouncementRow[]>([]);
const total = ref(0);

const searchParams = ref({
  title: "",
  content: "",
  status: undefined as number | undefined,
  pageSize: 10,
  current: 1,
});

const columns: TableColumnData[] = [
  {
    title: "标题",
    dataIndex: "title",
    width: 200,
    ellipsis: true,
    tooltip: true,
  },
  {
    title: "内容摘要",
    slotName: "content",
    width: 280,
  },
  {
    title: "状态",
    slotName: "status",
    width: 96,
    align: "center",
  },
  {
    title: "发布人 ID",
    dataIndex: "userId",
    width: 100,
    align: "center",
  },
  {
    title: "创建时间",
    slotName: "createTime",
    width: 168,
    align: "center",
  },
  {
    title: "更新时间",
    slotName: "updateTime",
    width: 168,
    align: "center",
  },
  {
    title: "操作",
    slotName: "optional",
    width: 220,
    align: "center",
    fixed: "right",
  },
];

const loadData = async () => {
  loading.value = true;
  try {
    const res = await Service.listManagedAnnouncements(searchParams.value);
    if (res.code === 200) {
      dataList.value = (res.data?.records as AnnouncementRow[]) ?? [];
      total.value = Number(res.data?.total ?? 0);
    } else {
      Message.error("加载失败：" + (res.message || ""));
    }
  } catch {
    Message.error("加载公告列表失败");
  } finally {
    loading.value = false;
  }
};

const doSubmit = () => {
  searchParams.value.current = 1;
  loadData();
};

const resetFilters = () => {
  searchParams.value = {
    title: "",
    content: "",
    status: undefined,
    pageSize: 10,
    current: 1,
  };
  loadData();
};

const onPageChange = (page: number) => {
  searchParams.value.current = page;
  loadData();
};

const onPageSizeChange = (size: number) => {
  searchParams.value.pageSize = size;
  searchParams.value.current = 1;
  loadData();
};

const goToAddAnnouncement = () => {
  router.push({ path: "/add/announcement" });
};

const doUpdate = (announcement: AnnouncementRow) => {
  router.push({
    path: "/update/announcement",
    query: { id: announcement.id },
  });
};

const viewAnnouncement = (record: AnnouncementRow) => {
  currentAnnouncement.value = record;
  detailModalVisible.value = true;
};

const toggleStatus = async (record: AnnouncementRow) => {
  try {
    const newStatus = record.status === 0 ? 1 : 0;
    const res = await Service.updateAnnouncementUsingPost({
      ...record,
      status: newStatus,
    });
    if (res.code === 200) {
      Message.success(newStatus === 0 ? "公告已展示" : "公告已隐藏");
      await loadData();
    } else {
      Message.error(res.message || "操作失败");
    }
  } catch {
    Message.error("切换状态失败");
  }
};

const doDelete = async (announcement: AnnouncementRow) => {
  try {
    const res = await Service.deleteAnnouncementUsingPost({
      id: announcement.id,
    });
    if (res.code === 200) {
      Message.success("删除成功");
      await loadData();
    } else {
      Message.error(res.message || "删除失败");
    }
  } catch {
    Message.error("删除失败");
  }
};

const getContentPreview = (content?: string) => {
  if (!content) return "";
  const text = content
    .replace(/<[^>]*>/g, "")
    .replace(/[#*`_~>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 48 ? text.slice(0, 48) + "..." : text;
};

const formatTime = (time?: string) => {
  if (!time) return "-";
  return dayjs(time).format("YYYY-MM-DD HH:mm:ss");
};

onMounted(() => {
  loadData();
});
</script>

<style lang="less" scoped>
.manage-announcement-container {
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
  margin-bottom: 16px;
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
}

.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 18px;
  margin-bottom: 16px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);

  .filter-input {
    width: 220px;
  }

  .filter-select {
    width: 140px;
  }

  .filter-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }
}

.table-panel {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 16px 20px;
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.table-title {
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

.count-pill {
  font-size: 12px;
  font-weight: 600;
  padding: 1px 8px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  color: var(--soj-ink-secondary);
}

.time-text {
  font-size: 12.5px;
  color: var(--soj-ink-secondary);
}

.content-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  .content-preview {
    font-size: 13px;
    color: var(--soj-ink-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.detail-modal-body {
  .detail-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    padding-bottom: 12px;
    margin-bottom: 14px;
    border-bottom: 1px solid var(--soj-border);
    font-size: 13px;
    color: var(--soj-ink-secondary);
  }

  .detail-markdown {
    :deep(.md-editor) {
      background: transparent;
      color: var(--soj-ink-primary);
    }

    :deep(.md-editor-preview-wrapper) {
      padding: 0;
    }
  }
}

@media (max-width: 768px) {
  .manage-announcement-container {
    padding: 16px 12px 28px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-bar {
    .filter-input,
    .filter-select {
      width: 100%;
    }

    .filter-actions {
      margin-left: 0;
    }
  }
}
</style>
