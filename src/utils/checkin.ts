import dayjs from "@/utils/dayjs";

export function consecutiveDays(days: readonly string[], today = dayjs()): number {
  const checked = new Set(days);
  let date = checked.has(today.format("YYYY-MM-DD")) ? today : today.subtract(1, "day");
  let count = 0;
  while (checked.has(date.format("YYYY-MM-DD"))) {
    count++;
    date = date.subtract(1, "day");
  }
  return count;
}
