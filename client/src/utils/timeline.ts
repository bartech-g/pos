import { differenceInMinutes, startOfDay, addHours } from 'date-fns';

export interface TimelinePosition {
  left: number;
  width: number;
}

export interface TimelineConfig {
  hourWidth: number; // pixels per hour
  dayStart: Date; // reference point (start of day)
}

/**
 * Calculate pixel position for a task on the timeline
 *
 * @param scheduledStart - Task start time
 * @param scheduledEnd - Task end time
 * @param config - Timeline configuration
 * @returns Position object with left offset and width in pixels
 */
export function calculateTaskPosition(
  scheduledStart: Date | string,
  scheduledEnd: Date | string,
  config: TimelineConfig
): TimelinePosition {
  const start = typeof scheduledStart === 'string' ? new Date(scheduledStart) : scheduledStart;
  const end = typeof scheduledEnd === 'string' ? new Date(scheduledEnd) : scheduledEnd;

  // Calculate minutes from day start
  const minutesFromStart = differenceInMinutes(start, config.dayStart);
  const durationMinutes = differenceInMinutes(end, start);

  // Convert to pixels
  const left = (minutesFromStart / 60) * config.hourWidth;
  const width = (durationMinutes / 60) * config.hourWidth;

  return { left, width };
}

/**
 * Calculate time from pixel position on timeline
 *
 * @param pixelX - Horizontal pixel position
 * @param config - Timeline configuration
 * @returns Date representing the time at that position
 */
export function calculateTimeFromPixel(
  pixelX: number,
  config: TimelineConfig
): Date {
  const hoursPassed = pixelX / config.hourWidth;
  return addHours(config.dayStart, hoursPassed);
}

/**
 * Calculate pixel position from time
 *
 * @param time - Time to convert
 * @param config - Timeline configuration
 * @returns Pixel position from timeline start
 */
export function calculatePixelFromTime(
  time: Date | string,
  config: TimelineConfig
): number {
  const date = typeof time === 'string' ? new Date(time) : time;
  const minutesFromStart = differenceInMinutes(date, config.dayStart);
  return (minutesFromStart / 60) * config.hourWidth;
}

/**
 * Generate hour markers for timeline header
 *
 * @param startDate - Start of timeline
 * @param hours - Number of hours to display (default 24)
 * @returns Array of hour markers with label and position
 */
export function generateHourMarkers(
  startDate: Date,
  hours: number = 24
): Array<{ hour: number; time: Date; label: string }> {
  const markers: Array<{ hour: number; time: Date; label: string }> = [];

  for (let i = 0; i < hours; i++) {
    const time = addHours(startDate, i);
    markers.push({
      hour: i,
      time,
      label: time.getHours().toString().padStart(2, '0') + ':00',
    });
  }

  return markers;
}

/**
 * Check if two time ranges overlap
 *
 * @param start1 - Start of first range
 * @param end1 - End of first range
 * @param start2 - Start of second range
 * @param end2 - End of second range
 * @returns True if ranges overlap
 */
export function timeRangesOverlap(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean {
  return start1 < end2 && start2 < end1;
}

/**
 * Calculate grid columns for CSS Grid layout
 * Each hour gets one column
 *
 * @param hours - Number of hours
 * @param hourWidth - Width of each hour in pixels
 * @returns CSS grid-template-columns value
 */
export function calculateGridColumns(hours: number, hourWidth: number): string {
  return `repeat(${hours}, ${hourWidth}px)`;
}

/**
 * Get timeline width in pixels
 *
 * @param hours - Number of hours
 * @param hourWidth - Width per hour
 * @returns Total width in pixels
 */
export function getTimelineWidth(hours: number, hourWidth: number): number {
  return hours * hourWidth;
}

/**
 * Detect task conflicts (overlapping times on same machine)
 *
 * @param task - Task to check
 * @param existingTasks - Tasks already scheduled on the machine
 * @returns True if task conflicts with existing tasks
 */
export function hasTaskConflict(
  task: { scheduledStart: Date | string; scheduledEnd: Date | string },
  existingTasks: Array<{ scheduledStart: Date | string; scheduledEnd: Date | string }>
): boolean {
  const taskStart = typeof task.scheduledStart === 'string'
    ? new Date(task.scheduledStart)
    : task.scheduledStart;
  const taskEnd = typeof task.scheduledEnd === 'string'
    ? new Date(task.scheduledEnd)
    : task.scheduledEnd;

  return existingTasks.some((existing) => {
    const existingStart = typeof existing.scheduledStart === 'string'
      ? new Date(existing.scheduledStart)
      : existing.scheduledStart;
    const existingEnd = typeof existing.scheduledEnd === 'string'
      ? new Date(existing.scheduledEnd)
      : existing.scheduledEnd;

    return timeRangesOverlap(taskStart, taskEnd, existingStart, existingEnd);
  });
}

/**
 * Find next available slot on a machine
 *
 * @param durationHours - How long the task takes
 * @param existingTasks - Tasks already scheduled
 * @param config - Timeline configuration
 * @returns Suggested start time for the task
 */
export function findNextAvailableSlot(
  durationHours: number,
  existingTasks: Array<{ scheduledStart: Date | string; scheduledEnd: Date | string }>,
  config: TimelineConfig
): Date {
  if (existingTasks.length === 0) {
    return config.dayStart;
  }

  // Sort tasks by start time
  const sorted = [...existingTasks].sort((a, b) => {
    const aStart = typeof a.scheduledStart === 'string' ? new Date(a.scheduledStart) : a.scheduledStart;
    const bStart = typeof b.scheduledStart === 'string' ? new Date(b.scheduledStart) : b.scheduledStart;
    return aStart.getTime() - bStart.getTime();
  });

  // Return time after last task
  const lastTask = sorted[sorted.length - 1];
  const lastEnd = typeof lastTask.scheduledEnd === 'string'
    ? new Date(lastTask.scheduledEnd)
    : lastTask.scheduledEnd;

  return lastEnd;
}
