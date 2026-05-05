import { db } from '../db/index.js';
import { sessions, users } from '../db/schema.js';
import { eq, and, desc, gte, lte, sql } from 'drizzle-orm';
import { calculateDuration, nowIST, formatIST } from '../utils/timezone.util.js';

interface CreateSessionInput {
  userId: number;
  caseNumber: string;
  accountName: string;
  severity: string;
  callSummary?: string;
}

interface UpdateSessionInput {
  callSummary?: string;
  severity?: string;
  priority?: string;
  managerComment?: string;
}

interface SessionFilters {
  userId?: number;
  status?: 'active' | 'completed';
  priority?: 'normal' | 'escalated';
  startDate?: Date;
  endDate?: Date;
}

export class SessionService {
  /**
   * Start a new session
   * Auto-ends any active session before starting new one
   */
  async startSession(input: CreateSessionInput) {
    // Check if user has an active session
    const [activeSession] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, input.userId),
          eq(sessions.status, 'active')
        )
      )
      .limit(1);

    // If active session exists, end it first
    if (activeSession) {
      await this.endSession(activeSession.id, input.userId);
    }

    // Create new session
    const now = new Date();
    const [newSession] = await db
      .insert(sessions)
      .values({
        userId: input.userId,
        caseNumber: input.caseNumber,
        accountName: input.accountName,
        severity: input.severity,
        callSummary: input.callSummary,
        startTime: now,
        status: 'active',
        priority: 'normal',
      })
      .returning();

    return {
      ...newSession,
      startTimeIST: formatIST(newSession.startTime),
    };
  }

  /**
   * End a session and calculate duration
   */
  async endSession(sessionId: number, userId: number) {
    // Get session
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.id, sessionId),
          eq(sessions.userId, userId)
        )
      )
      .limit(1);

    if (!session) {
      throw new Error('Session not found or unauthorized');
    }

    if (session.status === 'completed') {
      throw new Error('Session already completed');
    }

    // Calculate duration
    const endTime = new Date();
    const duration = calculateDuration(session.startTime, endTime);

    // Update session
    const [updatedSession] = await db
      .update(sessions)
      .set({
        endTime,
        duration,
        status: 'completed',
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, sessionId))
      .returning();

    return {
      ...updatedSession,
      startTimeIST: formatIST(updatedSession.startTime),
      endTimeIST: updatedSession.endTime ? formatIST(updatedSession.endTime) : null,
    };
  }

  /**
   * Get user's active session
   */
  async getActiveSession(userId: number) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, 'active')
        )
      )
      .limit(1);

    if (!session) {
      return null;
    }

    return {
      ...session,
      startTimeIST: formatIST(session.startTime),
    };
  }

  /**
   * Get user's sessions with filters
   */
  async getUserSessions(userId: number, filters: SessionFilters = {}, limit = 50) {
    const conditions = [eq(sessions.userId, userId)];

    if (filters.status) {
      conditions.push(eq(sessions.status, filters.status));
    }

    if (filters.priority) {
      conditions.push(eq(sessions.priority, filters.priority));
    }

    if (filters.startDate) {
      conditions.push(gte(sessions.startTime, filters.startDate));
    }

    if (filters.endDate) {
      conditions.push(lte(sessions.startTime, filters.endDate));
    }

    const results = await db
      .select()
      .from(sessions)
      .where(and(...conditions))
      .orderBy(desc(sessions.startTime))
      .limit(limit);

    return results.map(session => ({
      ...session,
      startTimeIST: formatIST(session.startTime),
      endTimeIST: session.endTime ? formatIST(session.endTime) : null,
    }));
  }

  /**
   * Get session by ID (with authorization check)
   */
  async getSessionById(sessionId: number, userId: number, role: string) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new Error('Session not found');
    }

    // Check authorization
    if (role !== 'manager' && session.userId !== userId) {
      throw new Error('Unauthorized access to session');
    }

    return {
      ...session,
      startTimeIST: formatIST(session.startTime),
      endTimeIST: session.endTime ? formatIST(session.endTime) : null,
    };
  }

  /**
   * Update session
   */
  async updateSession(
    sessionId: number,
    userId: number,
    role: string,
    updates: UpdateSessionInput
  ) {
    // Verify ownership or manager role
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new Error('Session not found');
    }

    if (role !== 'manager' && session.userId !== userId) {
      throw new Error('Unauthorized');
    }

    // Update session
    const [updatedSession] = await db
      .update(sessions)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, sessionId))
      .returning();

    return {
      ...updatedSession,
      startTimeIST: formatIST(updatedSession.startTime),
      endTimeIST: updatedSession.endTime ? formatIST(updatedSession.endTime) : null,
    };
  }

  /**
   * Toggle session priority
   */
  async togglePriority(sessionId: number, userId: number, role: string) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new Error('Session not found');
    }

    if (role !== 'manager' && session.userId !== userId) {
      throw new Error('Unauthorized');
    }

    const newPriority = session.priority === 'escalated' ? 'normal' : 'escalated';

    const [updatedSession] = await db
      .update(sessions)
      .set({
        priority: newPriority,
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, sessionId))
      .returning();

    return {
      ...updatedSession,
      startTimeIST: formatIST(updatedSession.startTime),
      endTimeIST: updatedSession.endTime ? formatIST(updatedSession.endTime) : null,
    };
  }

  /**
   * Add manager comment
   */
  async addManagerComment(sessionId: number, comment: string) {
    const [updatedSession] = await db
      .update(sessions)
      .set({
        managerComment: comment,
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, sessionId))
      .returning();

    return {
      ...updatedSession,
      startTimeIST: formatIST(updatedSession.startTime),
      endTimeIST: updatedSession.endTime ? formatIST(updatedSession.endTime) : null,
    };
  }

  /**
   * Get all sessions (manager only) with user details
   */
  async getAllSessions(filters: SessionFilters = {}, limit = 100) {
    const conditions = [];

    if (filters.userId) {
      conditions.push(eq(sessions.userId, filters.userId));
    }

    if (filters.status) {
      conditions.push(eq(sessions.status, filters.status));
    }

    if (filters.priority) {
      conditions.push(eq(sessions.priority, filters.priority));
    }

    if (filters.startDate) {
      conditions.push(gte(sessions.startTime, filters.startDate));
    }

    if (filters.endDate) {
      conditions.push(lte(sessions.startTime, filters.endDate));
    }

    const results = await db
      .select({
        id: sessions.id,
        userId: sessions.userId,
        caseNumber: sessions.caseNumber,
        accountName: sessions.accountName,
        severity: sessions.severity,
        startTime: sessions.startTime,
        endTime: sessions.endTime,
        duration: sessions.duration,
        callSummary: sessions.callSummary,
        managerComment: sessions.managerComment,
        status: sessions.status,
        priority: sessions.priority,
        createdAt: sessions.createdAt,
        updatedAt: sessions.updatedAt,
        userName: users.name,
        userUsername: users.username,
        userTeam: users.team,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(sessions.startTime))
      .limit(limit);

    return results.map(row => ({
      ...row,
      startTimeIST: formatIST(row.startTime),
      endTimeIST: row.endTime ? formatIST(row.endTime) : null,
      user: {
        id: row.userId,
        name: row.userName,
        username: row.userUsername,
        team: row.userTeam,
      },
    }));
  }
}

export const sessionService = new SessionService();
