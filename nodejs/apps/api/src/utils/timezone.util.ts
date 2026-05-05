import { formatInTimeZone, toZonedTime } from 'date-fns-tz';
import { differenceInMinutes } from 'date-fns';

const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Convert a Date to IST timezone
 */
export function toIST(date: Date): Date {
  return toZonedTime(date, IST_TIMEZONE);
}

/**
 * Format a date in IST timezone
 * Format: "05-May-2026 11:18 AM"
 */
export function formatIST(date: Date): string {
  return formatInTimeZone(date, IST_TIMEZONE, 'dd-MMM-yyyy hh:mm a');
}

/**
 * Get current time in IST
 */
export function nowIST(): Date {
  return toIST(new Date());
}

/**
 * Calculate duration in minutes between two dates
 */
export function calculateDuration(startTime: Date, endTime: Date): number {
  return differenceInMinutes(endTime, startTime);
}

/**
 * Convert IST string to UTC Date
 * Handles input from frontend in IST
 */
export function istStringToUTC(istDateString: string): Date {
  // Parse the IST date string and convert to UTC
  const date = new Date(istDateString);
  return date;
}
