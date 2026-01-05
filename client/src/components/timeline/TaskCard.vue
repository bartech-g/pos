<template>
  <div
    :draggable="isDraggable"
    :class="cardClasses"
    :style="cardStyle"
    @dragstart="handleDragStart"
    @dragend="handleDragEnd"
    @click="handleClick"
  >
    <div class="task-header">
      <span class="task-code font-semibold text-sm">{{ task.montir?.code || 'N/A' }}</span>
      <span class="task-duration text-xs font-medium">{{ formattedDuration }}</span>
    </div>

    <div class="task-name text-xs font-medium truncate">
      {{ task.montir?.name || 'Unnamed Task' }}
    </div>

    <div class="task-meta text-xs text-gray-600 mt-1">
      <div class="truncate">{{ task.montir?.material?.name || 'N/A' }}</div>
      <div>{{ task.quantity }} {{ task.quantityUnit }}</div>
    </div>

    <div v-if="task.scheduledStart && task.scheduledEnd" class="task-time text-xs mt-1 font-medium">
      {{ formattedStartTime }} → {{ formattedEndTime }}
    </div>

    <div v-if="task.status === 'IN_PROGRESS'" class="task-progress mt-2">
      <div class="w-full bg-gray-200 rounded-full h-1.5">
        <div
          class="bg-green-600 h-1.5 rounded-full transition-all duration-300"
          :style="{ width: `${task.progress}%` }"
        ></div>
      </div>
      <span class="text-xs text-gray-600 mt-0.5">{{ task.progress }}%</span>
    </div>

    <!-- Loading overlay -->
    <div
      v-if="isLoading"
      class="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center rounded-lg"
    >
      <svg
        class="animate-spin h-5 w-5 text-blue-600"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { MontirTask } from '@/types';
import { formatDuration, formatTime } from '@/utils/dates';

const props = withDefaults(
  defineProps<{
    task: MontirTask;
    isDragging?: boolean;
    isLoading?: boolean;
    customStyle?: Record<string, string>;
  }>(),
  {
    isDragging: false,
    isLoading: false,
    customStyle: () => ({}),
  }
);

const emit = defineEmits<{
  dragStart: [task: MontirTask, event: DragEvent];
  dragEnd: [event: DragEvent];
  click: [task: MontirTask];
}>();

const isDraggable = computed(() => {
  // Only allow dragging tasks that are in queue (no machine assigned) and pending
  return !props.task.machineId && props.task.status === 'PENDING';
});

const formattedDuration = computed(() => formatDuration(props.task.estimatedDuration));
const formattedStartTime = computed(() => formatTime(props.task.scheduledStart));
const formattedEndTime = computed(() => formatTime(props.task.scheduledEnd));

const cardClasses = computed(() => [
  'task-card relative rounded-lg shadow-md p-3 transition-all duration-200 border-l-4',
  {
    // Status-based styling
    'bg-gray-100 border-gray-400': props.task.status === 'PENDING',
    'bg-blue-100 border-blue-500': props.task.status === 'SCHEDULED',
    'bg-green-100 border-green-500': props.task.status === 'IN_PROGRESS',
    'bg-yellow-100 border-yellow-500': props.task.status === 'STOPPED',
    'bg-gray-200 border-gray-500 opacity-70': props.task.status === 'COMPLETED',

    // Interaction states
    'cursor-move hover:shadow-lg hover:z-10': isDraggable.value,
    'cursor-pointer': !isDraggable.value,
    'opacity-50 scale-95': props.isDragging,
    'opacity-60 pointer-events-none': props.isLoading,
  },
]);

const cardStyle = computed(() => ({
  ...props.customStyle,
}));

function handleDragStart(event: DragEvent) {
  if (!isDraggable.value) {
    event.preventDefault();
    return;
  }
  emit('dragStart', props.task, event);
}

function handleDragEnd(event: DragEvent) {
  emit('dragEnd', event);
}

function handleClick() {
  emit('click', props.task);
}
</script>

<style scoped>
.task-card {
  min-height: 72px;
  user-select: none;
}

.task-card:hover {
  transform: translateY(-1px);
}

.task-card.opacity-50 {
  transform: scale(0.95);
}
</style>
