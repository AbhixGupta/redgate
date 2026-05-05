import { describe, it, expect } from 'vitest';
import { formatIST, calculateDuration, toIST } from '../../src/utils/timezone.util.js';

describe('Timezone Utilities', () => {
  describe('formatIST', () => {
    it('should format date in IST timezone', () => {
      const date = new Date('2024-05-05T10:30:00Z'); // UTC
      const formatted = formatIST(date);

      // IST is UTC+5:30, so 10:30 UTC = 16:00 IST
      expect(formatted).toMatch(/05-May-2024/);
      expect(formatted).toMatch(/04:00 PM/);
    });

    it('should handle midnight correctly', () => {
      const date = new Date('2024-05-05T00:00:00Z'); // Midnight UTC
      const formatted = formatIST(date);

      expect(formatted).toMatch(/05-May-2024/);
      expect(formatted).toMatch(/05:30 AM/); // 00:00 UTC = 05:30 IST
    });
  });

  describe('toIST', () => {
    it('should convert UTC date to IST', () => {
      const utcDate = new Date('2024-05-05T10:30:00Z');
      const istDate = toIST(utcDate);

      expect(istDate).toBeInstanceOf(Date);
      // The IST date should represent the same moment in time
      expect(istDate.getTime()).toBe(utcDate.getTime());
    });
  });

  describe('calculateDuration', () => {
    it('should calculate duration in minutes', () => {
      const startTime = new Date('2024-05-05T10:00:00Z');
      const endTime = new Date('2024-05-05T10:45:00Z');

      const duration = calculateDuration(startTime, endTime);
      expect(duration).toBe(45);
    });

    it('should handle hour-long duration', () => {
      const startTime = new Date('2024-05-05T10:00:00Z');
      const endTime = new Date('2024-05-05T11:00:00Z');

      const duration = calculateDuration(startTime, endTime);
      expect(duration).toBe(60);
    });

    it('should handle multi-hour duration', () => {
      const startTime = new Date('2024-05-05T10:00:00Z');
      const endTime = new Date('2024-05-05T13:30:00Z');

      const duration = calculateDuration(startTime, endTime);
      expect(duration).toBe(210); // 3h 30m = 210 minutes
    });

    it('should return 0 for same time', () => {
      const time = new Date('2024-05-05T10:00:00Z');

      const duration = calculateDuration(time, time);
      expect(duration).toBe(0);
    });

    it('should handle negative duration (end before start)', () => {
      const startTime = new Date('2024-05-05T10:00:00Z');
      const endTime = new Date('2024-05-05T09:00:00Z');

      const duration = calculateDuration(startTime, endTime);
      expect(duration).toBe(-60);
    });
  });
});
