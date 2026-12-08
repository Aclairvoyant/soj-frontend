<template>
  <section class="checkin-calendar">
    <div class="checkin-header">
      <div class="header-title">
        <icon-calendar class="header-icon" />
        <h3 class="title">每日打卡</h3>
      </div>
      <span class="status-pill" :class="{ checked: todayChecked }">
        <icon-check-circle v-if="todayChecked" />
        <icon-clock-circle v-else />
        <span>{{ todayChecked ? "已打卡" : "未打卡" }}</span>
      </span>
    </div>

    <!-- Stats Row -->
    <div class="checkin-stats tabular-nums">
      <div class="stat-box">
        <div class="stat-value">{{ continuousDays }}</div>
        <div class="stat-label">连续天数</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">{{ totalDays }}</div>
        <div class="stat-label">累计打卡</div>
      </div>
    </div>

    <a-button
      type="primary"
      long
      :disabled="todayChecked"
      @click="goToQuestions"
      class="checkin-btn"
    >
      <template #icon>
        <icon-check-circle v-if="todayChecked" />
        <icon-code v-else />
      </template>
      {{ todayChecked ? "今日已完成打卡" : "去做题完成打卡" }}
    </a-button>

    <!-- Calendar Section -->
    <div class="calendar-section">
      <div class="calendar-nav">
        <a-button
          type="text"
          size="mini"
          aria-label="上个月"
          @click="previousMonth"
        >
          <icon-left />
        </a-button>
        <span class="month-text tabular-nums">{{ currentMonthText }}</span>
        <a-button
          type="text"
          size="mini"
          aria-label="下个月"
          @click="nextMonth"
        >
          <icon-right />
        </a-button>
      </div>

      <div class="weekdays">
        <div class="weekday" v-for="day in weekdays" :key="day">{{ day }}</div>
      </div>

      <div class="days-grid tabular-nums">
        <div
          v-for="day in calendarDays"
          :key="day.date"
          class="day-cell"
          :class="{
            'other-month': !day.isCurrentMonth,
            checked: day.isChecked,
            today: day.isToday,
          }"
          :title="day.date + (day.isChecked ? ' 已打卡' : '')"
        >
          <span class="day-number">{{ day.dayNumber }}</span>
          <span v-if="day.isChecked" class="checked-dot" />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import dayjs from "@/utils/dayjs";
import { consecutiveDays } from "@/utils/checkin";
import {
  IconCalendar,
  IconCheckCircle,
  IconClockCircle,
  IconCode,
  IconLeft,
  IconRight,
} from "@arco-design/web-vue/es/icon";

interface Props {
  checkInDays?: string[];
  todayChecked?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  checkInDays: () => [],
  todayChecked: false,
});

const router = useRouter();
const now = dayjs();
const currentMonth = ref(now.month()); // 0 - 11
const currentYear = ref(now.year());

const weekdays = ["日", "一", "二", "三", "四", "五", "六"];

const checkedSet = computed(() => new Set(props.checkInDays));

const currentMonthText = computed(() => {
  const monthNum = String(currentMonth.value + 1).padStart(2, "0");
  return `${currentYear.value} 年 ${monthNum} 月`;
});

const continuousDays = computed(() => consecutiveDays(props.checkInDays));

const totalDays = computed(() => props.checkInDays.length);

const calendarDays = computed(() => {
  const firstDay = dayjs(new Date(currentYear.value, currentMonth.value, 1));
  const startDate = firstDay.subtract(firstDay.day(), "day");
  const todayStr = dayjs().format("YYYY-MM-DD");

  const days = [];
  for (let i = 0; i < 42; i++) {
    const d = startDate.add(i, "day");
    const dateStr = d.format("YYYY-MM-DD");
    days.push({
      date: dateStr,
      dayNumber: d.date(),
      isCurrentMonth: d.month() === currentMonth.value && d.year() === currentYear.value,
      isChecked: checkedSet.value.has(dateStr),
      isToday: dateStr === todayStr,
    });
  }
  return days;
});

const goToQuestions = () => {
  if (!props.todayChecked) {
    router.push("/questions");
  }
};

const previousMonth = () => {
  if (currentMonth.value > 0) {
    currentMonth.value--;
  } else {
    currentMonth.value = 11;
    currentYear.value--;
  }
};

const nextMonth = () => {
  if (currentMonth.value < 11) {
    currentMonth.value++;
  } else {
    currentMonth.value = 0;
    currentYear.value++;
  }
};
</script>

<style lang="less" scoped>
.checkin-calendar {
  background: var(--soj-bg-surface);
  border: 1px solid var(--soj-border);
  border-radius: var(--soj-radius-md);
  padding: 16px;
}

.checkin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;

  .header-icon {
    font-size: 16px;
    color: var(--soj-accent);
  }

  .title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: var(--soj-ink-primary);
  }
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: var(--soj-radius-sm);
  font-size: 12px;
  font-weight: 600;
  color: var(--soj-ink-secondary);
  background: var(--soj-bg-subtle);

  &.checked {
    color: var(--soj-ac);
    background: var(--soj-ac-bg);
  }
}

.checkin-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}

.stat-box {
  padding: 10px 12px;
  border-radius: var(--soj-radius-sm);
  background: var(--soj-bg-subtle);
  text-align: center;

  .stat-value {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    color: var(--soj-ink-primary);
    margin-bottom: 2px;
  }

  .stat-label {
    font-size: 12px;
    color: var(--soj-ink-muted);
  }
}

.checkin-btn {
  margin-bottom: 14px;
}

.calendar-section {
  padding-top: 12px;
  border-top: 1px solid var(--soj-border);
}

.calendar-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;

  .month-text {
    font-size: 13px;
    font-weight: 600;
    color: var(--soj-ink-primary);
  }
}

.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  margin-bottom: 4px;

  .weekday {
    text-align: center;
    font-size: 11px;
    font-weight: 600;
    color: var(--soj-ink-muted);
    padding: 4px 0;
  }
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
}

.day-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  border-radius: var(--soj-radius-sm);
  font-size: 12px;
  color: var(--soj-ink-primary);
  transition: background-color 0.15s ease;

  &.other-month {
    color: var(--soj-ink-muted);
    opacity: 0.45;
  }

  &.checked {
    background: var(--soj-ac-bg);
    color: var(--soj-ac);
    font-weight: 600;
  }

  &.today {
    outline: 1.5px solid var(--soj-accent);
    outline-offset: -1.5px;
    font-weight: 700;
  }

  &.today.checked {
    background: var(--soj-accent);
    color: var(--soj-ink-inverse);
    outline-color: var(--soj-accent);

    .checked-dot {
      background: var(--soj-ink-inverse);
    }
  }
}

.checked-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--soj-ac);
  margin-top: 2px;
}
</style>
