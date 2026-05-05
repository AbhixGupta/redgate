// User types
export interface User {
  id: number;
  username: string;
  email: string;
  name: string;
  team: string | null;
  role: 'user' | 'manager';
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  message?: string;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  name: string;
  password: string;
  team?: string;
}

// Session types
export interface Session {
  id: number;
  userId: number;
  userName?: string;
  userTeam?: string;
  caseNumber: string;
  accountName: string;
  severity: 'Sev 1' | 'Sev 2' | 'Sev 3' | 'Sev 4';
  priority: 'normal' | 'escalated';
  startTime: string;
  startTimeIST?: string;
  endTime: string | null;
  endTimeIST?: string | null;
  duration: number | null;
  callSummary: string | null;
  managerComment: string | null;
  status: 'active' | 'completed';
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateSessionInput {
  caseNumber: string;
  accountName: string;
  severity?: 'Sev 1' | 'Sev 2' | 'Sev 3' | 'Sev 4';
}

export interface UpdateSessionInput {
  callSummary?: string;
  priority?: 'normal' | 'escalated';
}

export interface SessionFilters {
  userId?: number;
  status?: 'active' | 'completed';
  priority?: 'normal' | 'escalated';
  startDate?: string;
  endDate?: string;
  limit?: number;
}

// Analytics types
export interface PeriodStats {
  sessionCount: number;
  totalMinutes: number;
}

export interface UserAnalytics {
  today: PeriodStats;
  week: PeriodStats;
  month: PeriodStats;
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

export interface TeamStats {
  team: string;
  sessionCount: number;
  totalMinutes: number;
  averageDuration: number;
  memberCount: number;
}

export interface TopPerformer {
  userId: number;
  name: string;
  team: string;
  sessionCount: number;
  totalMinutes: number;
}

export interface TeamAnalytics {
  activeSessions: number;
  escalatedCount: number;
  teamStats: TeamStats[];
  topPerformers: TopPerformer[];
  recentActivity: Session[];
}

export interface SeverityBreakdown {
  severity: string;
  sessionCount: number;
  totalMinutes: number;
  percentage: number;
}

export interface PriorityBreakdown {
  priority: string;
  sessionCount: number;
  totalMinutes: number;
  percentage: number;
}

// API response wrapper
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
