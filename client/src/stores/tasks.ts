import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { tasksApi } from '@/api/tasks';
import type {
  MontirTask,
  ProcessType,
  ScheduleTaskDto,
  UpdateTaskStatusDto,
  UpdateTaskDto,
} from '@/types';

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<MontirTask[]>([]);
  const queueTasks = ref<MontirTask[]>([]);
  const scheduledTasks = ref<MontirTask[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const getTaskById = computed(() => (id: string) => tasks.value.find((t) => t.id === id));

  const getTasksByProcess = computed(() => (processType: ProcessType) =>
    tasks.value.filter((t) => t.processType === processType)
  );

  const getPendingTasks = computed(() => tasks.value.filter((t) => t.status === 'PENDING'));

  const getScheduledTasks = computed(() => tasks.value.filter((t) => t.status === 'SCHEDULED'));

  // Actions
  async function fetchTasks() {
    loading.value = true;
    error.value = null;
    try {
      tasks.value = await tasksApi.getAll();
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch tasks';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchQueueTasks(processType: ProcessType) {
    loading.value = true;
    error.value = null;
    try {
      const queue = await tasksApi.getQueue(processType);
      queueTasks.value = queue;
      return queue;
    } catch (err: any) {
      error.value = err.message || `Failed to fetch ${processType} queue`;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchScheduledTasks(processType: ProcessType) {
    loading.value = true;
    error.value = null;
    try {
      const timeline = await tasksApi.getTimeline(processType);
      scheduledTasks.value = timeline;
      return timeline;
    } catch (err: any) {
      error.value = err.message || `Failed to fetch ${processType} timeline`;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchTask(id: string) {
    loading.value = true;
    error.value = null;
    try {
      const task = await tasksApi.getById(id);
      const index = tasks.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks.value[index] = task;
      } else {
        tasks.value.push(task);
      }
      return task;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch task';
      throw err;
    } finally {
      loading.value = false;
    }
  }


  async function updateTaskStatus(id: string, data: UpdateTaskStatusDto) {
    loading.value = true;
    error.value = null;
    try {
      const task = await tasksApi.updateStatus(id, data);
      const index = tasks.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks.value[index] = task;
      }
      return task;
    } catch (err: any) {
      error.value = err.message || 'Failed to update task status';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateTask(id: string, data: UpdateTaskDto) {
    loading.value = true;
    error.value = null;
    try {
      const task = await tasksApi.update(id, data);
      const index = tasks.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks.value[index] = task;
      }
      return task;
    } catch (err: any) {
      error.value = err.message || 'Failed to update task';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function deleteTask(id: string) {
    loading.value = true;
    error.value = null;
    try {
      await tasksApi.delete(id);
      tasks.value = tasks.value.filter((t) => t.id !== id);
    } catch (err: any) {
      error.value = err.message || 'Failed to delete task';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    tasks,
    queueTasks,
    scheduledTasks,
    loading,
    error,
    getTaskById,
    getTasksByProcess,
    getPendingTasks,
    getScheduledTasks,
    fetchTasks,
    fetchQueueTasks,
    fetchScheduledTasks,
    fetchTask,
    updateTaskStatus,
    updateTask,
    deleteTask,
  };
});
