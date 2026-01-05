import { ref } from 'vue';
import { roundTime, calculateEndTime } from '@/utils/dates';
import { tasksApi } from '@/api/tasks';
import { useTasksStore } from '@/stores/tasks';
import type { MontirTask, Machine } from '@/types';

export interface ScheduleTaskParams {
  task: MontirTask;
  machine: Machine;
  dropTime: Date;
}

export function useScheduling() {
  const tasksStore = useTasksStore();
  const isScheduling = ref(false);
  const schedulingTaskId = ref<string | null>(null);
  const error = ref<string | null>(null);

  /**
   * Schedule a task on a machine at a specific time
   * Uses pessimistic update - saves to DB first, then reloads
   */
  async function scheduleTask(
    task: MontirTask,
    machine: Machine,
    dropTime: Date
  ): Promise<boolean> {
    try {
      isScheduling.value = true;
      schedulingTaskId.value = task.id;
      error.value = null;

      // 1. Get working hours for this machine
      const workingHours = {
        start: machine.currentWorkStart,
        end: machine.currentWorkEnd,
      };

      // 2. Round drop time to nearest 30 minutes
      const roundedTime = roundTime(dropTime, 30);

      // 3. Snap to working hours (handled by calculateEndTime)
      const scheduledStart = roundedTime;

      // 4. Calculate end time (respects working hours, may span multiple days)
      const durationHours = parseFloat(task.estimatedDuration || '1');
      const scheduledEnd = calculateEndTime(
        scheduledStart,
        durationHours,
        workingHours
      );

      // 5. Call API to schedule task
      await tasksApi.scheduleTask(task.id, {
        machineId: machine.id,
        scheduledStart: scheduledStart.toISOString(),
        scheduledEnd: scheduledEnd.toISOString(),
        estimatedDuration: durationHours.toString(),
      });

      // 6. Reload data from server (pessimistic update)
      await refreshTimeline(task.processType);

      return true;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to schedule task';
      console.error('Failed to schedule task:', err);
      return false;
    } finally {
      isScheduling.value = false;
      schedulingTaskId.value = null;
    }
  }

  /**
   * Unschedule a task (move back to queue)
   */
  async function unscheduleTask(
    task: MontirTask,
    reason: string = 'Moved back to queue'
  ): Promise<boolean> {
    try {
      isScheduling.value = true;
      schedulingTaskId.value = task.id;
      error.value = null;

      await tasksApi.unscheduleTask(task.id, { reason });

      // Reload from server
      await refreshTimeline(task.processType);

      return true;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to unschedule task';
      console.error('Failed to unschedule task:', err);
      return false;
    } finally {
      isScheduling.value = false;
      schedulingTaskId.value = null;
    }
  }

  /**
   * Update task status and progress
   */
  async function updateTaskStatus(
    taskId: string,
    status: MontirTask['status'],
    progress: number,
    processType: MontirTask['processType']
  ): Promise<boolean> {
    try {
      error.value = null;

      await tasksApi.updateStatus(taskId, { status, progress });

      // Reload from server
      await refreshTimeline(processType);

      return true;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to update task status';
      console.error('Failed to update task status:', err);
      return false;
    }
  }

  /**
   * Refresh timeline data from server
   */
  async function refreshTimeline(
    processType: 'PRINT' | 'CUT' | 'PRECUT'
  ): Promise<void> {
    await Promise.all([
      tasksStore.fetchQueueTasks(processType),
      tasksStore.fetchScheduledTasks(processType),
    ]);
  }

  /**
   * Check if a specific task is currently being scheduled
   */
  function isTaskScheduling(taskId: string): boolean {
    return isScheduling.value && schedulingTaskId.value === taskId;
  }

  /**
   * Clear error state
   */
  function clearError() {
    error.value = null;
  }

  return {
    isScheduling,
    schedulingTaskId,
    error,
    scheduleTask,
    unscheduleTask,
    updateTaskStatus,
    refreshTimeline,
    isTaskScheduling,
    clearError,
  };
}
