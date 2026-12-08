<template>
  <div class="dist-page">
    <header class="dist-page-header">
      <div class="dist-header-main">
        <div class="dist-title-row">
          <h1 class="dist-page-title">判题节点管理</h1>
          <span class="dist-count-badge tabular-nums">共 {{ pagination.total }} 个节点</span>
        </div>
        <p class="dist-page-subtitle">注册、启停与实时监测分布式判题节点</p>
      </div>
      <div class="dist-header-actions">
        <a-button :loading="loading" @click="refreshNodes(true)"><template #icon><icon-refresh /></template>刷新</a-button>
        <a-button type="primary" @click="showAddModal"><template #icon><icon-plus /></template>添加节点</a-button>
      </div>
    </header>

    <section class="soj-surface dist-panel dist-table-shell" aria-label="节点列表">
      <div class="dist-toolbar">
        <a-input v-model="searchForm.nodeId" class="dist-control" placeholder="节点 ID" allow-clear
          @press-enter="searchNodes" @clear="searchNodes">
          <template #prefix><icon-search /></template>
        </a-input>
        <a-select v-model="searchForm.status" class="dist-control" placeholder="节点状态" allow-clear>
          <a-option value="1">在线</a-option>
          <a-option value="0">离线</a-option>
          <a-option value="2">异常</a-option>
          <a-option value="3">已禁用</a-option>
        </a-select>
        <a-select v-model="searchForm.region" class="dist-control" placeholder="区域或节点标签" allow-clear allow-create>
          <a-option value="beijing">北京</a-option>
          <a-option value="shanghai">上海</a-option>
          <a-option value="guangzhou">广州</a-option>
          <a-option value="shenzhen">深圳</a-option>
        </a-select>
        <div class="dist-toolbar-actions">
          <a-button type="primary" @click="searchNodes">搜索</a-button>
          <a-button @click="resetSearch">重置</a-button>
        </div>
      </div>
      <NodeList
        :nodes="nodes"
        :loading="loading"
        :pagination="pagination"
        @page-change="changePage"
        @page-size-change="changePageSize"
        @edit="handleEdit"
        @delete="handleDelete"
        @view-detail="handleViewDetail"
        @toggle-status="handleToggleStatus"
      />
    </section>

    <a-drawer v-model:visible="detailDrawerVisible" :width="760" :drawer-style="{ maxWidth: '100vw' }"
      :footer="false" unmount-on-close>
      <template #title>
        <div v-if="selectedNode" class="dist-title-row">
          <span>{{ selectedNode.nodeName || selectedNode.nodeId }}</span>
          <span class="dist-pill" :class="`dist-tone-${nodeStatusTone(selectedNode.status)}`">
            <span class="dist-pill-dot" />{{ nodeStatus[selectedNode.status ?? -1] ?? '未知' }}
          </span>
        </div>
      </template>
      <NodeDetail v-if="selectedNode" :node="selectedNode" @close="detailDrawerVisible = false" />
    </a-drawer>

    <a-modal v-model:visible="editModalVisible" :title="isEdit ? '编辑节点' : '添加节点'"
      :width="580" modal-class="dist-modal" ok-text="保存节点" cancel-text="取消"
      @before-ok="handleSaveNode" @cancel="handleCancelEdit">
      <NodeEditForm ref="nodeEditFormRef" :node="editingNode" :is-edit="isEdit" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import NodeList from '@/components/distributed/NodeList.vue';
import NodeDetail from '@/components/distributed/NodeDetail.vue';
import NodeEditForm from '@/components/distributed/NodeEditForm.vue';
import type { JudgeNodeVO, NodeQueryRequest } from '../../../generated';
import { nodeStatus, nodeStatusTone } from '@/utils/distributed';
import { Service } from '../../../generated/services/Service';

// 响应式数据
const loading = ref(false);
const route = useRoute();
const pagination = reactive({ current: 1, pageSize: 10, total: 0, showPageSize: true, showTotal: true, pageSizeOptions: [10, 20] });
const nodes = ref<JudgeNodeVO[]>([]);
const selectedNode = ref<JudgeNodeVO | null>(null);
const editingNode = ref<JudgeNodeVO | null>(null);

// 模态框和抽屉状态
const detailDrawerVisible = ref(false);
const editModalVisible = ref(false);
const isEdit = ref(false);

// 表单引用
const nodeEditFormRef = ref<InstanceType<typeof NodeEditForm>>();

// 搜索表单
const searchForm = reactive({
  nodeId: '',
  status: undefined as string | undefined,
  region: ''
});

let listRequest = 0;
const refreshNodes = async (notify = false) => {
  const request = ++listRequest;
  loading.value = true;
  try {
    const queryRequest: NodeQueryRequest = {
      current: pagination.current,
      pageSize: pagination.pageSize,
      sortField: 'createTime',
      sortOrder: 'desc'
    };

    if (searchForm.nodeId) queryRequest.nodeId = searchForm.nodeId;
    if (searchForm.status) queryRequest.status = Number(searchForm.status);
    if (searchForm.region) queryRequest.tag = searchForm.region;
    const response = await Service.listNodeByPageUsingPost(queryRequest);
    if (request !== listRequest) return;
    if (response.code === 200 && response.data?.records) {
      nodes.value = response.data.records;
      pagination.total = Number(response.data.total || 0);
      if (notify) Message.success('节点列表刷新成功');
    } else {
      throw new Error(response.message || '获取节点列表失败');
    }
  } catch (error) {
    if (request !== listRequest) return;
    console.error('刷新节点列表失败:', error);
    Message.error('刷新失败');
  } finally {
    if (request === listRequest) loading.value = false;
  }
};

function changePage(page: number) {
  pagination.current = page;
  void refreshNodes();
}

function changePageSize(size: number) {
  pagination.pageSize = size;
  searchNodes();
}

function searchNodes() {
  changePage(1);
}

const resetSearch = () => {
  searchForm.nodeId = '';
  searchForm.status = undefined;
  searchForm.region = '';
  searchNodes();
};

const showAddModal = () => {
  isEdit.value = false;
  editingNode.value = null;
  editModalVisible.value = true;
};

const handleEdit = (node: JudgeNodeVO) => {
  isEdit.value = true;
  editingNode.value = { ...node };
  editModalVisible.value = true;
};

const handleDelete = async (node: JudgeNodeVO) => {
  try {
    if (!node.id) {
      Message.error('节点ID不存在');
      return;
    }

    const response = await Service.deleteNodeUsingPost({ id: node.id });
    if (response.code === 200) {
      if (nodes.value.length === 1 && pagination.current > 1) pagination.current--;
      await refreshNodes();
      Message.success('节点删除成功');
    } else {
      throw new Error(response.message || '删除失败');
    }
  } catch (error) {
    console.error('删除节点失败:', error);
    Message.error('删除失败');
  }
};

const handleViewDetail = (node: JudgeNodeVO) => {
  selectedNode.value = node;
  detailDrawerVisible.value = true;
};

const handleToggleStatus = async (node: JudgeNodeVO) => {
  try {
    if (!node.id && !node.nodeId) {
      Message.error('节点ID不存在');
      return;
    }

    const nextEnabled = node.status !== 1;
    const response = node.status === 2
      ? await Service.recoverErrorNodeUsingPost(node.nodeId!)
      : await Service.toggleNodeUsingPost(nextEnabled, node.nodeId || String(node.id));
    if (response.code === 200 && response.data === true) {
      await refreshNodes();
      Message.success('节点状态更新成功');
    } else {
      throw new Error(response.message || '状态更新失败');
    }
  } catch (error) {
    console.error('切换节点状态失败:', error);
    Message.error('状态更新失败');
  }
};

const handleSaveNode = async () => {
  if (!nodeEditFormRef.value) return false;

  try {
    const formData = await nodeEditFormRef.value.validate();
    if (!formData) return false;

    if (isEdit.value && editingNode.value) {
      // 更新节点
      const updateData = { ...formData, id: editingNode.value.id };
      const response = await Service.updateNodeUsingPost(updateData);

      if (response.code === 200) {
        const index = nodes.value.findIndex(n => n.id === editingNode.value!.id);
        if (index !== -1) {
          nodes.value[index] = { ...editingNode.value, ...formData };
        }
        Message.success('节点更新成功');
      } else {
        throw new Error(response.message || '更新失败');
      }
    } else {
      // 添加节点
      const response = await Service.addNodeUsingPost(formData);

      if (response.code === 200) {
        Message.success('节点添加成功');
      } else {
        throw new Error(response.message || '添加失败');
      }
    }

    await refreshNodes();
    editModalVisible.value = false;
    return true;
  } catch (error) {
    console.error('保存节点失败:', error);
    Message.error('保存失败');
    return false;
  }
};

const handleCancelEdit = () => {
  editModalVisible.value = false;
  editingNode.value = null;
};

// 生命周期
onMounted(() => {
  searchForm.nodeId = String(route.query.nodeId || '');
  refreshNodes();
});
</script>
