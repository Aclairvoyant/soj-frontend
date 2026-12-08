<template>
  <section class="kpi-grid tabular-nums">
    <div class="kpi-card">
      <div class="kpi-icon kpi-icon--ac">
        <icon-check-circle />
      </div>
      <div class="kpi-body">
        <div class="kpi-label">已解决题目</div>
        <div class="kpi-value">
          {{ questionSolveCount.toLocaleString() }}
          <span class="kpi-unit">题</span>
        </div>
      </div>
    </div>

    <div class="kpi-card">
      <div class="kpi-icon kpi-icon--accent">
        <icon-code />
      </div>
      <div class="kpi-body">
        <div class="kpi-label">累计提交</div>
        <div class="kpi-value">
          {{ commitCount.toLocaleString() }}
          <span class="kpi-unit">次</span>
        </div>
      </div>
    </div>

    <div class="kpi-card">
      <div class="kpi-icon kpi-icon--ce">
        <icon-bar-chart />
      </div>
      <div class="kpi-body">
        <div class="kpi-label">通过率</div>
        <div class="kpi-value">
          {{ acceptanceRate }}
          <span class="kpi-unit">%</span>
        </div>
      </div>
    </div>

    <div class="kpi-card">
      <div class="kpi-icon kpi-icon--tle">
        <icon-calendar />
      </div>
      <div class="kpi-body">
        <div class="kpi-label">累计打卡</div>
        <div class="kpi-value">
          {{ checkInCount.toLocaleString() }}
          <span class="kpi-unit">天</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import message from "@arco-design/web-vue/es/message";
import {
  IconBarChart,
  IconCalendar,
  IconCheckCircle,
  IconCode,
} from "@arco-design/web-vue/es/icon";
import { Service } from "../../../../generated";

const commitCount = ref(0);
const questionSolveCount = ref(0);
const checkInCount = ref(0);

const acceptanceRate = computed(() => {
  if (commitCount.value <= 0) return "0.0";
  const ratio = Math.min(100, (questionSolveCount.value / commitCount.value) * 100);
  return ratio.toFixed(1);
});

const fetchData = async () => {
  const [personalRes, checkInRes] = await Promise.all([
    Service.getPersonalDataUsingGet(), Service.getCheckinListUsingGet()
  ]);
  if (personalRes.code !== 200 || !personalRes.data || checkInRes.code !== 200 || !checkInRes.data) throw new Error("个人统计数据请求失败");
  commitCount.value = Number(personalRes.data.commitCount) || 0;
  questionSolveCount.value = Number(personalRes.data.questionSolveCount) || 0;
  checkInCount.value = checkInRes.data.checkInDays?.length ?? 0;
};

defineExpose({ refresh: fetchData });

onMounted(() => {
  fetchData().catch(() => message.error("个人统计数据请求失败"));
});
</script>

<style lang="less" scoped>
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.kpi-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
}

.kpi-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--soj-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;

  &--ac {
    color: var(--soj-ac);
    background: var(--soj-ac-bg);
  }

  &--accent {
    color: var(--soj-accent);
    background: var(--soj-accent-soft);
  }

  &--ce {
    color: var(--soj-ce);
    background: var(--soj-ce-bg);
  }

  &--tle {
    color: var(--soj-tle);
    background: var(--soj-tle-bg);
  }
}

.kpi-body {
  min-width: 0;
}

.kpi-label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--soj-ink-secondary);
  margin-bottom: 4px;
}

.kpi-value {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--soj-ink-primary);
}

.kpi-unit {
  font-size: 12px;
  font-weight: 500;
  color: var(--soj-ink-muted);
  margin-left: 2px;
}

@media (max-width: 992px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}
</style>
