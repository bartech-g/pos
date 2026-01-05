<template>
  <div class="task-queue">
    <div class="queue-header">
      <h3 class="text-lg font-semibold text-gray-900">Queue</h3>
      <span class="text-sm text-gray-500">{{ filteredTasks.length }} tasks</span>
    </div>

    <!-- Search input -->
    <input
      v-model="searchQuery"
      type="text"
      placeholder="Search tasks..."
      class="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    />

    <!-- Filter by material (optional) -->
    <select
      v-if="materials.length > 0"
      v-model="selectedMaterial"
      class="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="">All Materials</option>
      <option v-for="material in materials" :key="material" :value="material">
        {{ material }}
      </option>
    </select>

    <!-- Task list -->
    <div class="queue-list">
      <div
        v-for="task in filteredTasks"
        :key="task.id"
        class="queue-item mb-2"
      >
        <TaskCard
          :task="task"
          @drag-start="handleTaskDragStart"
          @drag-end="handleTaskDragEnd"
          @click="handleTaskClick(task)"
        />
      </div>

      <div v-if="filteredTasks.length === 0" class="empty-queue">
        <svg
          class="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p class="text-center text-gray-500 mt-4">
          {{ searchQuery ? 'No tasks match your search' : 'No tasks in queue' }}
        </p>
      </div>
    </div>

    <!-- Stats footer -->
    <div v-if="tasks.length > 0" class="queue-footer">
      <div class="text-xs text-gray-600">
        <div class="flex justify-between mb-1">
          <span>Total Hours:</span>
          <span class="font-medium">{{ totalHours }}h</span>
        </div>
        <div class="flex justify-between">
          <span>Avg Duration:</span>
          <span class="font-medium">{{ avgDuration }}h</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { MontirTask } from '@/types';
import TaskCard from './TaskCard.vue';

const props = defineProps<{
  tasks: MontirTask[];
}>();

const emit = defineEmits<{
  taskDragStart: [task: MontirTask, event: DragEvent];
  taskDragEnd: [event: DragEvent];
  taskClick: [task: MontirTask];
}>();

const searchQuery = ref('');
const selectedMaterial = ref('');

const materials = computed(() => {
  const materialSet = new Set<string>();
  props.tasks.forEach((task) => {
    const materialName = task.montir?.material?.name;
    if (materialName) {
      materialSet.add(materialName);
    }
  });
  return Array.from(materialSet).sort();
});

const filteredTasks = computed(() => {
  let result = [...props.tasks];

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(
      (task) =>
        task.montir?.code.toLowerCase().includes(query) ||
        task.montir?.name.toLowerCase().includes(query) ||
        task.montir?.material?.name.toLowerCase().includes(query)
    );
  }

  // Filter by material
  if (selectedMaterial.value) {
    result = result.filter(
      (task) => task.montir?.material?.name === selectedMaterial.value
    );
  }

  // Sort by queue position
  result.sort((a, b) => {
    const posA = a.queuePosition ?? Infinity;
    const posB = b.queuePosition ?? Infinity;
    return posA - posB;
  });

  return result;
});

const totalHours = computed(() => {
  const total = props.tasks.reduce((sum, task) => {
    const hours = parseFloat(task.estimatedDuration || '0');
    return sum + (isNaN(hours) ? 0 : hours);
  }, 0);
  return total.toFixed(1);
});

const avgDuration = computed(() => {
  if (props.tasks.length === 0) return '0';
  const avg = parseFloat(totalHours.value) / props.tasks.length;
  return avg.toFixed(1);
});

function handleTaskDragStart(task: MontirTask, event: DragEvent) {
  emit('taskDragStart', task, event);
}

function handleTaskDragEnd(event: DragEvent) {
  emit('taskDragEnd', event);
}

function handleTaskClick(task: MontirTask) {
  emit('taskClick', task);
}
</script>

<style scoped>
.task-queue {
  width: 320px;
  border-right: 1px solid #e5e7eb;
  background-color: #f9fafb;
  padding: 16px;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.queue-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.queue-list {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 16px;
}

.queue-list::-webkit-scrollbar {
  width: 6px;
}

.queue-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.queue-list::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.queue-list::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.empty-queue {
  padding: 32px 16px;
}

.queue-footer {
  border-top: 1px solid #e5e7eb;
  padding-top: 12px;
}
</style>
