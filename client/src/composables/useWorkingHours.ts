import { computed, type Ref } from 'vue';
import {
  calculateEndTime,
  snapToWorkingHours,
  isWithinWorkingHours,
  getWorkingHoursDuration,
  setTimeOnDate,
} from '@/utils/dates';
import type { Machine } from '@/types';

export interface WorkingHours {
  start: string; // "HH:mm" format
  end: string; // "HH:mm" format
}

export function useWorkingHours(machine: Ref<Machine>) {
  const workingHours = computed<WorkingHours>(() => ({
    start: machine.value.currentWorkStart,
    end: machine.value.currentWorkEnd,
  }));

  const workingHoursDuration = computed(() =>
    getWorkingHoursDuration(workingHours.value)
  );

  /**
   * Calculate task end time respecting working hours
   */
  function calculateTaskEnd(startTime: Date, durationHours: number): Date {
    return calculateEndTime(startTime, durationHours, workingHours.value);
  }

  /**
   * Snap time to nearest valid working hours boundary
   */
  function snapToValidTime(time: Date): Date {
    return snapToWorkingHours(time, workingHours.value);
  }

  /**
   * Check if time is within working hours
   */
  function isValidTime(time: Date): boolean {
    return isWithinWorkingHours(time, workingHours.value);
  }

  /**
   * Get working hours as Date objects for a specific day
   */
  function getWorkingHoursForDay(day: Date): { start: Date; end: Date } {
    return {
      start: setTimeOnDate(day, workingHours.value.start),
      end: setTimeOnDate(day, workingHours.value.end),
    };
  }

  return {
    workingHours,
    workingHoursDuration,
    calculateTaskEnd,
    snapToValidTime,
    isValidTime,
    getWorkingHoursForDay,
  };
}
