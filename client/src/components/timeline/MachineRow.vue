<template>
  <div class="machine-row">
    <!-- Machine label (fixed left column) -->
    <div class="machine-label">
      <div class="flex items-center gap-2">
        <div
          class="w-3 h-3 rounded-full flex-shrink-0"
          :style="{ backgroundColor: machine.color }"
        ></div>
        <span class="font-medium text-sm truncate">{{ machine.name }}</span>
      </div>
      <div class="text-xs text-gray-500 mt-1">
        {{ machine.currentWorkStart }} - {{ machine.currentWorkEnd }}
      </div>
    </div>

    <!-- Timeline track (scrollable right column) -->
    <div
      ref="dropZoneRef"
      :class="dropZoneClasses"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <!-- Working hours overlay -->
      <WorkingHoursOverlay
        :start-time="machine.currentWorkStart"
        :end-time="machine.currentWorkEnd"
        :day-start="dayStart"
        :hour-width="hourWidth"
      />

      <!-- Task cards -->
      <TaskCard
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        :is-loading="isTaskLoading(task.id)"
        :custom-style="getTaskPosition(task)"
        @drag-start="handleTaskDragStart"
        @drag-end="handleTaskDragEnd"
        @click="handleTaskClick(task)"
      />

      <!-- Drop preview indicator -->
      <div
        v-if="showDropPreview"
        class="drop-preview absolute rounded-lg border-2 border-dashed border-blue-500 bg-blue-100 bg-opacity-30 pointer-events-none"
        :style="dropPreviewStyle"
      >
        <div class="flex items-center justify-center h-full text-xs text-blue-700 font-medium">
          Drop here
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject } from 'vue';
import { differenceInMinutes } from 'date-fns';
import type { MontirTask, Machine } from '@/types';
import TaskCard from './TaskCard.vue';
import WorkingHoursOverlay from './WorkingHoursOverlay.vue';
import { calculateTimeFromPixel } from '@/utils/timeline';
import { roundTime } from '@/utils/dates';

const props = defineProps<{
  machine: Machine;
  tasks: MontirTask[];
  hourWidth: number;
  dayStart: Date;
}>();

const emit = defineEmits<{
  taskDrop: [task: MontirTask, machine: Machine, dropTime: Date];
  taskClick: [task: MontirTask];
  taskDragStart: [task: MontirTask];
}>();

const dropZoneRef = ref<HTMLElement>();
const isDragOver = ref(false);
const canDrop = ref(false);
const dropPreviewX = ref(0);
const showDropPreview = ref(false);

// Inject drag state from parent (if available)
const draggedTask = inject<{ value: MontirTask | null }>('draggedTask', { value: null });
const schedulingTaskId = inject<{ value: string | null }>('schedulingTaskId', { value: null });

const dropZoneClasses = computed(() => [
  'timeline-track relative bg-white overflow-hidden',
  {
    'bg-green-50': canDrop.value && isDragOver.value,
    'bg-red-50': !canDrop.value && isDragOver.value,
  },
]);

function getTaskPosition(task: MontirTask): Record<string, string> {
  if (!task.scheduledStart || !task.scheduledEnd) return {};

  const start = new Date(task.scheduledStart);
  const end = new Date(task.scheduledEnd);

  const left = (differenceInMinutes(start, props.dayStart) / 60) * props.hourWidth;
  const width = (differenceInMinutes(end, start) / 60) * props.hourWidth;

  return {
    position: 'absolute',
    left: `${left}px`,
    width: `${Math.max(width, 60)}px`, // Minimum 60px width
    top: '4px',
    height: 'calc(100% - 8px)',
  };
}

function isTaskLoading(taskId: string): boolean {
  return schedulingTaskId.value === taskId;
}

function checkMaterialCompatibility(): boolean {
  if (!draggedTask.value) return false;

  const taskMaterialId = draggedTask.value.montir?.materialId;
  if (!taskMaterialId) return false;

  const machineMaterials = props.machine.materials?.map((m) => m.materialId) || [];
  return machineMaterials.includes(taskMaterialId);
}

function handleDragOver(event: DragEvent) {
  isDragOver.value = true;
  canDrop.value = checkMaterialCompatibility();

  // Calculate drop preview position
  if (canDrop.value && dropZoneRef.value) {
    const rect = dropZoneRef.value.getBoundingClientRect();
    dropPreviewX.value = event.clientX - rect.left;
    showDropPreview.value = true;
  }
}

function handleDragLeave() {
  isDragOver.value = false;
  canDrop.value = false;
  showDropPreview.value = false;
}

function handleDrop(event: DragEvent) {
  event.preventDefault();

  if (!canDrop.value || !draggedTask.value || !dropZoneRef.value) {
    handleDragLeave();
    return;
  }

  const rect = dropZoneRef.value.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;

  // Convert pixel position to time
  const dropTime = calculateTimeFromPixel(mouseX, {
    hourWidth: props.hourWidth,
    dayStart: props.dayStart,
  });

  // Round to nearest 30 minutes
  const roundedTime = roundTime(dropTime, 30);

  emit('taskDrop', draggedTask.value, props.machine, roundedTime);

  // Reset drag state
  isDragOver.value = false;
  canDrop.value = false;
  showDropPreview.value = false;
}

function handleTaskDragStart(task: MontirTask, event: DragEvent) {
  emit('taskDragStart', task);
}

function handleTaskDragEnd() {
  // Clean up drag state
  isDragOver.value = false;
  canDrop.value = false;
  showDropPreview.value = false;
}

function handleTaskClick(task: MontirTask) {
  emit('taskClick', task);
}

const dropPreviewStyle = computed(() => {
  if (!draggedTask.value || !showDropPreview.value) return {};

  const durationHours = parseFloat(draggedTask.value.estimatedDuration || '1');
  const width = durationHours * props.hourWidth;

  return {
    left: `${dropPreviewX.value}px`,
    width: `${Math.max(width, 60)}px`,
    top: '4px',
    height: 'calc(100% - 8px)',
  };
});
</script>

<style scoped>
.machine-row {
  display: grid;
  grid-template-columns: 200px 1fr;
  border-bottom: 1px solid #e5e7eb;
  height: 80px;
}

.machine-label {
  padding: 12px 16px;
  background-color: #f9fafb;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.timeline-track {
  min-width: 1440px; /* 24 hours * 60px */
  transition: background-color 0.2s;
}

.drop-preview {
  z-index: 5;
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
