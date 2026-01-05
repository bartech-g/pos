<template>
  <div class="timeline-header">
    <!-- Empty space for machine labels column -->
    <div class="header-label-space"></div>

    <!-- Time markers -->
    <div class="header-timeline">
      <div
        v-for="marker in hourMarkers"
        :key="marker.hour"
        class="hour-marker"
        :style="{ left: `${marker.hour * hourWidth}px` }"
      >
        <div class="hour-label text-xs font-medium text-gray-600">
          {{ marker.label }}
        </div>
        <div class="hour-line"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { addHours, format } from 'date-fns';

const props = withDefaults(
  defineProps<{
    startDate: Date;
    hourWidth: number;
    totalHours?: number;
  }>(),
  {
    totalHours: 24,
  }
);

const hourMarkers = computed(() => {
  const markers: Array<{ hour: number; time: Date; label: string }> = [];

  for (let i = 0; i < props.totalHours; i++) {
    const time = addHours(props.startDate, i);
    markers.push({
      hour: i,
      time,
      label: format(time, 'HH:mm'),
    });
  }

  return markers;
});
</script>

<style scoped>
.timeline-header {
  display: grid;
  grid-template-columns: 200px 1fr;
  background-color: #f9fafb;
  border-bottom: 2px solid #e5e7eb;
  height: 40px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-label-space {
  border-right: 1px solid #e5e7eb;
}

.header-timeline {
  position: relative;
  min-width: 1440px; /* 24 hours * 60px */
  overflow: hidden;
}

.hour-marker {
  position: absolute;
  top: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.hour-label {
  padding: 0 4px;
  white-space: nowrap;
}

.hour-line {
  position: absolute;
  left: 0;
  top: 100%;
  bottom: -1000px; /* Extend down to cover all rows */
  width: 1px;
  background-color: #e5e7eb;
  opacity: 0.5;
}
</style>
