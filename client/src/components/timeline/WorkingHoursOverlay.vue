<template>
  <div class="working-hours-overlay absolute inset-0 pointer-events-none">
    <!-- Working hours highlight -->
    <div
      class="working-hours-active absolute h-full bg-green-50 bg-opacity-30"
      :style="workingHoursStyle"
    ></div>

    <!-- Non-working hours (before) -->
    <div
      v-if="beforeWorkLeft >= 0"
      class="non-working-hours absolute h-full bg-gray-200 bg-opacity-40"
      :style="beforeWorkStyle"
    ></div>

    <!-- Non-working hours (after) -->
    <div
      class="non-working-hours absolute h-full bg-gray-200 bg-opacity-40"
      :style="afterWorkStyle"
    ></div>

    <!-- Working hours boundaries -->
    <div
      class="work-start-line absolute h-full border-l-2 border-green-500 border-dashed"
      :style="{ left: `${workStartLeft}px` }"
    ></div>
    <div
      class="work-end-line absolute h-full border-l-2 border-red-500 border-dashed"
      :style="{ left: `${workEndLeft}px` }"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { differenceInMinutes } from 'date-fns';
import { setTimeOnDate } from '@/utils/dates';

const props = defineProps<{
  startTime: string; // "HH:mm" format (e.g., "06:00")
  endTime: string; // "HH:mm" format (e.g., "14:00")
  dayStart: Date; // Reference point (start of day)
  hourWidth: number; // Pixels per hour
}>();

const workStart = computed(() => setTimeOnDate(props.dayStart, props.startTime));
const workEnd = computed(() => setTimeOnDate(props.dayStart, props.endTime));

// Calculate pixel positions
const workStartLeft = computed(() => {
  const minutesFromDayStart = differenceInMinutes(workStart.value, props.dayStart);
  return (minutesFromDayStart / 60) * props.hourWidth;
});

const workEndLeft = computed(() => {
  const minutesFromDayStart = differenceInMinutes(workEnd.value, props.dayStart);
  return (minutesFromDayStart / 60) * props.hourWidth;
});

const workingHoursWidth = computed(() => {
  return workEndLeft.value - workStartLeft.value;
});

// Before work hours (from midnight to work start)
const beforeWorkLeft = computed(() => 0);
const beforeWorkWidth = computed(() => workStartLeft.value);

// After work hours (from work end to midnight)
const afterWorkLeft = computed(() => workEndLeft.value);

const workingHoursStyle = computed(() => ({
  left: `${workStartLeft.value}px`,
  width: `${workingHoursWidth.value}px`,
}));

const beforeWorkStyle = computed(() => ({
  left: `${beforeWorkLeft.value}px`,
  width: `${beforeWorkWidth.value}px`,
}));

const afterWorkStyle = computed(() => ({
  left: `${afterWorkLeft.value}px`,
  width: '100%',
}));
</script>

<style scoped>
.working-hours-overlay {
  z-index: 0;
}

.work-start-line,
.work-end-line {
  opacity: 0.6;
}
</style>
