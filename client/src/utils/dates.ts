import {
  addHours,
  addMinutes,
  addDays,
  differenceInHours,
  differenceInMinutes,
  format,
  parse,
  roundToNearestMinutes,
  startOfDay,
  isBefore,
  isAfter,
  isEqual,
  setHours,
  setMinutes,
} from 'date-fns';

/**
 * Set time on a date using HH:mm format string
 * @param date - The date to set time on
 * @param timeString - Time in "HH:mm" format (e.g., "06:00")
 * @returns New date with the specified time
 */
export function setTimeOnDate(date: Date, timeString: string): Date {
  const [hours, minutes] = timeString.split(':').map(Number);
  let result = setHours(date, hours);
  result = setMinutes(result, minutes);
  return result;
}

/**
 * Calculate end time respecting working hours constraints
 * If task spans multiple days, it continues on the next working day
 *
 * @param startTime - When the task starts
 * @param durationHours - How many working hours the task takes
 * @param workingHours - Machine's working hours { start: "06:00", end: "14:00" }
 * @returns End time after accounting for working hours
 */
export function calculateEndTime(
  startTime: Date,
  durationHours: number,
  workingHours: { start: string; end: string }
): Date {
  let remainingHours = durationHours;
  let currentTime = new Date(startTime);

  while (remainingHours > 0) {
    const dayStart = setTimeOnDate(currentTime, workingHours.start);
    const dayEnd = setTimeOnDate(currentTime, workingHours.end);

    // If current time is before working hours, jump to start
    if (isBefore(currentTime, dayStart)) {
      currentTime = dayStart;
    }

    // If current time is after working hours, jump to next day
    if (isAfter(currentTime, dayEnd) || isEqual(currentTime, dayEnd)) {
      currentTime = addDays(dayStart, 1);
      continue;
    }

    // Calculate available hours today
    const hoursAvailableToday = differenceInMinutes(dayEnd, currentTime) / 60;

    if (hoursAvailableToday >= remainingHours) {
      // Task fits in today's working hours
      return addMinutes(currentTime, Math.round(remainingHours * 60));
    } else {
      // Task continues to next day
      remainingHours -= hoursAvailableToday;
      currentTime = addDays(dayStart, 1);
    }
  }

  return currentTime;
}

/**
 * Snap a time to the nearest working hours boundary
 * If before working hours, snap to start
 * If after working hours, snap to next day's start
 *
 * @param time - The time to snap
 * @param workingHours - Working hours constraints
 * @returns Snapped time within working hours
 */
export function snapToWorkingHours(
  time: Date,
  workingHours: { start: string; end: string }
): Date {
  const dayStart = setTimeOnDate(time, workingHours.start);
  const dayEnd = setTimeOnDate(time, workingHours.end);

  if (isBefore(time, dayStart)) {
    return dayStart;
  }

  if (isAfter(time, dayEnd) || isEqual(time, dayEnd)) {
    // Move to next day's start
    return addDays(dayStart, 1);
  }

  return time;
}

/**
 * Round time to nearest interval (e.g., 30 minutes)
 *
 * @param time - Time to round
 * @param nearestTo - Minutes to round to (default 30)
 * @returns Rounded time
 */
export function roundTime(time: Date, nearestTo: number = 30): Date {
  return roundToNearestMinutes(time, { nearestTo });
}

/**
 * Format duration in hours as human-readable string
 *
 * @param hours - Duration as decimal hours (e.g., 1.5, 2.25)
 * @returns Formatted string (e.g., "1.5h", "2h 15m")
 */
export function formatDuration(hours: string | number | null): string {
  if (!hours) return '0h';

  const numHours = typeof hours === 'string' ? parseFloat(hours) : hours;
  if (isNaN(numHours)) return '0h';

  const wholeHours = Math.floor(numHours);
  const minutes = Math.round((numHours - wholeHours) * 60);

  if (minutes === 0) {
    return `${wholeHours}h`;
  }

  return `${wholeHours}h ${minutes}m`;
}

/**
 * Format time for display (e.g., "06:00", "14:30")
 *
 * @param time - Date or ISO string
 * @returns Formatted time string
 */
export function formatTime(time: Date | string | null): string {
  if (!time) return '';
  const date = typeof time === 'string' ? new Date(time) : time;
  return format(date, 'HH:mm');
}

/**
 * Format date for display (e.g., "Mon, Jan 5")
 *
 * @param date - Date to format
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  return format(date, 'EEE, MMM d');
}

/**
 * Format date and time (e.g., "Mon, Jan 5 14:30")
 *
 * @param time - Date or ISO string
 * @returns Formatted datetime string
 */
export function formatDateTime(time: Date | string): string {
  const date = typeof time === 'string' ? new Date(time) : time;
  return format(date, 'EEE, MMM d HH:mm');
}

/**
 * Format date range (e.g., "Jan 5 - Jan 11, 2026")
 *
 * @param start - Start date
 * @param end - End date
 * @returns Formatted range string
 */
export function formatDateRange(start: Date, end: Date): string {
  return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
}

/**
 * Check if a time falls within working hours
 *
 * @param time - Time to check
 * @param workingHours - Working hours boundaries
 * @returns True if within working hours
 */
export function isWithinWorkingHours(
  time: Date,
  workingHours: { start: string; end: string }
): boolean {
  const dayStart = setTimeOnDate(time, workingHours.start);
  const dayEnd = setTimeOnDate(time, workingHours.end);

  return !isBefore(time, dayStart) && isBefore(time, dayEnd);
}

/**
 * Get working hours duration for a day
 *
 * @param workingHours - Working hours boundaries
 * @returns Number of working hours in a day
 */
export function getWorkingHoursDuration(workingHours: {
  start: string;
  end: string;
}): number {
  const today = new Date();
  const start = setTimeOnDate(today, workingHours.start);
  const end = setTimeOnDate(today, workingHours.end);
  return differenceInMinutes(end, start) / 60;
}
