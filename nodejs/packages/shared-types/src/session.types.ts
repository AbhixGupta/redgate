/**
 * Session severity levels
 */
export type SessionSeverity = 'FTS' | 'Sev 1' | 'Sev 2' | 'Sev 3' | 'Sev 4';

/**
 * Session status
 */
export type SessionStatus = 'active' | 'completed';

/**
 * Session priority
 */
export type SessionPriority = 'normal' | 'escalated';

/**
 * Session interface
 */
export interface Session {
  id: number;
  userId: number;
  caseNumber: string;
  accountName: string;
  severity: SessionSeverity;
  startTime: Date;
  endTime?: Date;
  duration?: number; // in minutes
  callSummary?: string;
  managerComment?: string;
  status: SessionStatus;
  priority: SessionPriority;
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Session with user details (for manager view)
 */
export interface SessionWithUser extends Session {
  user: {
    id: number;
    name: string;
    username: string;
    team?: string;
  };
}

/**
 * Create session payload
 */
export interface CreateSessionDTO {
  caseNumber: string;
  accountName: string;
  severity: SessionSeverity;
  callSummary?: string;
}

/**
 * Update session payload
 */
export interface UpdateSessionDTO {
  callSummary?: string;
  severity?: SessionSeverity;
  priority?: SessionPriority;
  managerComment?: string;
}

/**
 * Session filters
 */
export interface SessionFilters {
  userId?: number;
  team?: string;
  status?: SessionStatus;
  priority?: SessionPriority;
  startDate?: string;
  endDate?: string;
}
