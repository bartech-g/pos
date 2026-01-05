<template>
  <div class="timeline-grid-wrapper">
    <TimelineHeader
      :start-date="dayStart"
      :hour-width="hourWidth"
      :total-hours="totalHours"
    />

    <div class="timeline-grid">
      <MachineRow
        v-for="machine in machines"
        :key="machine.id"
        :machine="machine"
        :tasks="getTasksForMachine(machine.id)"
        :hour-width="hourWidth"
        :day-start="dayStart"
        @task-drop="handleTaskDrop"
        @task-click="handleTaskClick"
        @task-drag-start="handleTaskDragStart"
      />

      <div v-if="machines.length === 0" class="empty-state">
        <p class="text-gray-500 text-center py-8">No machines available</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { MontirTask, Machine } from '@/types';
import MachineRow from './MachineRow.vue';
import TimelineHeader from './TimelineHeader.vue';

const props = withDefaults(
  defineProps<{
    machines: Machine[];
    tasks: MontirTask[];
    dayStart: Date;
    hourWidth?: number;
    totalHours?: number;
  }>(),
  {
    hourWidth: 60,
    totalHours: 24,
  }
);

const emit = defineEmits<{
  taskDrop: [task: MontirTask, machine: Machine, dropTime: Date];
  taskClick: [task: MontirTask];
  taskDragStart: [task: MontirTask];
}>();

function getTasksForMachine(machineId: string): MontirTask[] {
  return props.tasks.filter((task) => task.machineId === machineId);
}

function handleTaskDrop(task: MontirTask, machine: Machine, dropTime: Date) {
  emit('taskDrop', task, machine, dropTime);
}

function handleTaskClick(task: MontirTask) {
  emit('taskClick', task);
}

function handleTaskDragStart(task: MontirTask) {
  emit('taskDragStart', task);
}
</script>

<style scoped>
.timeline-grid-wrapper {
  flex: 1;
  overflow: auto;
  background-color: white;
}

.timeline-grid {
  min-width: min-content;
}

.empty-state {
  padding: 2rem;
}
</style>
