/**
 * Time period for analytics
 */
export type AnalyticsPeriod = 'today' | 'week' | 'month' | 'custom';

/**
 * User analytics
 */
export interface UserAnalytics {
  today: {
    sessionCount: number;
    totalMinutes: number;
  };
  week: {
    sessionCount: number;
    totalMinutes: number;
  };
  month: {
    sessionCount: number;
    totalMinutes: number;
  };
  averageDuration: number;
  topAccounts: Array<{
    accountName: string;
    sessionCount: number;
    totalMinutes: number;
  }>;
  dailyBreakdown: Array<{
    date: string;
    sessionCount: number;
    totalMinutes: number;
  }>;
}

/**
 * Team analytics (manager view)
 */
export interface TeamAnalytics {
  teamStats: Array<{
    team: string;
    sessionCount: number;
    totalMinutes: number;
    averageDuration: number;
  }>;
  topPerformers: Array<{
    userId: number;
    name: string;
    team?: string;
    sessionCount: number;
    totalMinutes: number;
  }>;
  escalatedCount: number;
  activeSessions: number;
}

/**
 * Export format types
 */
export type ExportFormat = 'csv' | 'excel' | 'pdf';
