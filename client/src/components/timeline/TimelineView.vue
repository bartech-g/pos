<template>
  <div class="timeline-container">
    <!-- Controls bar -->
    <div class="timeline-controls">
      <div class="flex items-center gap-4">
        <button
          @click="previousDay"
          class="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          ← Previous
        </button>

        <div class="flex items-center gap-2">
          <button
            @click="goToToday"
            class="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Today
          </button>
          <span class="text-sm font-semibold text-gray-900">
            {{ currentDateFormatted }}
          </span>
        </div>

        <button
          @click="nextDay"
          class="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Next →
        </button>
      </div>

      <div class="flex items-center gap-4">
        <!-- Zoom controls -->
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-600">Zoom:</label>
          <button
            @click="zoomOut"
            class="px-2 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
            :disabled="hourWidth <= 30"
          >
            -
          </button>
          <span class="text-sm text-gray-600 w-12 text-center">{{ hourWidth }}px</span>
          <button
            @click="zoomIn"
            class="px-2 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
            :disabled="hourWidth >= 120"
          >
            +
          </button>
        </div>

        <!-- Refresh button -->
        <button
          @click="refreshData"
          :disabled="isLoading"
          class="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="!isLoading">Refresh</span>
          <span v-else class="flex items-center gap-2">
            <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Loading...
          </span>
        </button>
      </div>
    </div>

    <!-- Main timeline content -->
    <div class="timeline-content">
      <TaskQueue
        :tasks="queueTasks"
        @task-drag-start="handleTaskDragStart"
        @task-drag-end="handleTaskDragEnd"
        @task-click="handleTaskClick"
      />

      <TimelineGrid
        :machines="filteredMachines"
        :tasks="scheduledTasks"
        :day-start="dayStart"
        :hour-width="hourWidth"
        :total-hours="24"
        @task-drop="handleTaskDrop"
        @task-click="handleTaskClick"
        @task-drag-start="handleTaskDragStart"
      />
    </div>

    <!-- Task details modal (placeholder) -->
    <Teleport to="body">
      <div
        v-if="selectedTask"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        @click="selectedTask = null"
      >
        <div
          class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 p-6"
          @click.stop
        >
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-xl font-semibold">Task Details</h2>
            <button
              @click="selectedTask = null"
              class="text-gray-400 hover:text-gray-600"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <div class="space-y-3">
            <div>
              <span class="text-sm text-gray-600">Code:</span>
              <span class="ml-2 font-medium">{{ selectedTask.montir?.code }}</span>
            </div>
            <div>
              <span class="text-sm text-gray-600">Name:</span>
              <span class="ml-2 font-medium">{{ selectedTask.montir?.name }}</span>
            </div>
            <div>
              <span class="text-sm text-gray-600">Material:</span>
              <span class="ml-2 font-medium">{{ selectedTask.montir?.material?.name }}</span>
            </div>
            <div>
              <span class="text-sm text-gray-600">Quantity:</span>
              <span class="ml-2 font-medium">{{ selectedTask.quantity }} {{ selectedTask.quantityUnit }}</span>
            </div>
            <div>
              <span class="text-sm text-gray-600">Duration:</span>
              <span class="ml-2 font-medium">{{ formatDuration(selectedTask.estimatedDuration) }}</span>
            </div>
            <div>
              <span class="text-sm text-gray-600">Status:</span>
              <span class="ml-2 font-medium">{{ selectedTask.status }}</span>
            </div>
            <div v-if="selectedTask.scheduledStart">
              <span class="text-sm text-gray-600">Scheduled:</span>
              <span class="ml-2 font-medium">
                {{ formatDateTime(selectedTask.scheduledStart) }} → {{ formatDateTime(selectedTask.scheduledEnd!) }}
              </span>
            </div>
            <div v-if="selectedTask.machine">
              <span class="text-sm text-gray-600">Machine:</span>
              <span class="ml-2 font-medium">{{ selectedTask.machine.name }}</span>
            </div>
          </div>

          <div v-if="selectedTask.machineId" class="mt-6 pt-4 border-t">
            <button
              @click="handleUnschedule(selectedTask)"
              class="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Move to Queue
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Error toast -->
    <Teleport to="body">
      <div
        v-if="errorMessage"
        class="fixed bottom-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up"
      >
        <div class="flex items-center gap-3">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <span>{{ errorMessage }}</span>
          <button @click="errorMessage = null" class="ml-2 hover:text-gray-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, provide, watch } from 'vue';
import { startOfDay, addDays, subDays, format } from 'date-fns';
import type { MontirTask, Machine } from '@/types';
import { useTasksStore } from '@/stores/tasks';
import { useMachinesStore } from '@/stores/machines';
import { useScheduling } from '@/composables/useScheduling';
import { useDragDrop } from '@/composables/useDragDrop';
import TaskQueue from './TaskQueue.vue';
import TimelineGrid from './TimelineGrid.vue';
import { formatDuration, formatDateTime } from '@/utils/dates';

const props = defineProps<{
  processType: 'PRINT' | 'CUT' | 'PRECUT';
}>();

const tasksStore = useTasksStore();
const machinesStore = useMachinesStore();
const { scheduleTask, unscheduleTask, isScheduling, schedulingTaskId, error: schedulingError } = useScheduling();
const { startDrag, endDrag, draggedTask } = useDragDrop();

const currentDate = ref(new Date());
const hourWidth = ref(60);
const isLoading = ref(false);
const selectedTask = ref<MontirTask | null>(null);
const errorMessage = ref<string | null>(null);

const dayStart = computed(() => startOfDay(currentDate.value));

const currentDateFormatted = computed(() => {
  return format(currentDate.value, 'EEEE, MMMM d, yyyy');
});

const filteredMachines = computed(() => {
  const typeMap: Record<string, Machine['type']> = {
    PRINT: 'PRINTER',
    CUT: 'CUTTER',
    PRECUT: 'PRECUT',
  };

  const machineType = typeMap[props.processType];
  return machinesStore.machines.filter((m) => m.type === machineType);
});

const queueTasks = computed(() => {
  return tasksStore.queueTasks.filter((t) => t.processType === props.processType);
});

const scheduledTasks = computed(() => {
  return tasksStore.scheduledTasks.filter((t) => t.processType === props.processType);
});

// Provide drag state to child components
provide('draggedTask', draggedTask);
provide('schedulingTaskId', schedulingTaskId);

function previousDay() {
  currentDate.value = subDays(currentDate.value, 1);
}

function nextDay() {
  currentDate.value = addDays(currentDate.value, 1);
}

function goToToday() {
  currentDate.value = new Date();
}

function zoomIn() {
  hourWidth.value = Math.min(hourWidth.value + 10, 120);
}

function zoomOut() {
  hourWidth.value = Math.max(hourWidth.value - 10, 30);
}

async function refreshData() {
  isLoading.value = true;
  try {
    await Promise.all([
      machinesStore.fetchMachines(),
      tasksStore.fetchQueueTasks(props.processType),
      tasksStore.fetchScheduledTasks(props.processType),
    ]);
  } catch (err) {
    showError('Failed to load data');
  } finally {
    isLoading.value = false;
  }
}

function handleTaskDragStart(task: MontirTask, event: DragEvent) {
  startDrag(task, event);
}

function handleTaskDragEnd(event: DragEvent) {
  endDrag();
}

async function handleTaskDrop(task: MontirTask, machine: Machine, dropTime: Date) {
  const success = await scheduleTask(task, machine, dropTime);

  if (!success && schedulingError.value) {
    showError(schedulingError.value);
  }

  endDrag();
}

function handleTaskClick(task: MontirTask) {
  selectedTask.value = task;
}

async function handleUnschedule(task: MontirTask) {
  const success = await unscheduleTask(task);

  if (success) {
    selectedTask.value = null;
  } else if (schedulingError.value) {
    showError(schedulingError.value);
  }
}

function showError(message: string) {
  errorMessage.value = message;
  setTimeout(() => {
    errorMessage.value = null;
  }, 5000);
}

// Watch for scheduling errors
watch(schedulingError, (error) => {
  if (error) {
    showError(error);
  }
});

onMounted(async () => {
  await refreshData();
});
</script>

<style scoped>
.timeline-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 128px); /* viewport - navbar - main padding */
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
}

.timeline-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #e5e7eb;
  background-color: white;
  z-index: 20;
  flex-shrink: 0;
}

.timeline-content {
  display: flex;
  flex: 1;
  overflow: hidden;
  min-height: 0; /* Important for flex children with overflow */
}

@keyframes slide-up {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.animate-slide-up {
  animation: slide-up 0.3s ease-out;
}
</style>
