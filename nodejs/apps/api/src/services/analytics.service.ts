import { db } from '../db/index.js';
import { sessions, users } from '../db/schema.js';
import { eq, and, gte, lte, sql, desc } from 'drizzle-orm';
import { formatIST } from '../utils/timezone.util.js';

export class AnalyticsService {
  /**
   * Get user analytics (today, week, month stats)
   */
  async getUserAnalytics(userId: number) {
    const now = new Date();

    // Calculate date boundaries
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Today's stats
    const [todayStats] = await db
      .select({
        sessionCount: sql<number>`COUNT(*)::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, 'completed'),
          gte(sessions.startTime, todayStart)
        )
      );

    // Week stats
    const [weekStats] = await db
      .select({
        sessionCount: sql<number>`COUNT(*)::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, 'completed'),
          gte(sessions.startTime, weekStart)
        )
      );

    // Month stats
    const [monthStats] = await db
      .select({
        sessionCount: sql<number>`COUNT(*)::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, 'completed'),
          gte(sessions.startTime, monthStart)
        )
      );

    // Average duration
    const [avgDuration] = await db
      .select({
        average: sql<number>`COALESCE(AVG(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, 'completed')
        )
      );

    // Top 5 accounts by total time
    const topAccounts = await db
      .select({
        accountName: sessions.accountName,
        sessionCount: sql<number>`COUNT(*)::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, 'completed')
        )
      )
      .groupBy(sessions.accountName)
      .orderBy(desc(sql`SUM(${sessions.duration})`))
      .limit(5);

    // Daily breakdown for last 7 days
    const dailyBreakdown = await db
      .select({
        date: sql<string>`DATE(${sessions.startTime})`,
        sessionCount: sql<number>`COUNT(*)::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          eq(sessions.status, 'completed'),
          gte(sessions.startTime, weekStart)
        )
      )
      .groupBy(sql`DATE(${sessions.startTime})`)
      .orderBy(sql`DATE(${sessions.startTime})`);

    return {
      today: {
        sessionCount: todayStats?.sessionCount || 0,
        totalMinutes: todayStats?.totalMinutes || 0,
      },
      week: {
        sessionCount: weekStats?.sessionCount || 0,
        totalMinutes: weekStats?.totalMinutes || 0,
      },
      month: {
        sessionCount: monthStats?.sessionCount || 0,
        totalMinutes: monthStats?.totalMinutes || 0,
      },
      averageDuration: avgDuration?.average || 0,
      topAccounts: topAccounts || [],
      dailyBreakdown: dailyBreakdown || [],
    };
  }

  /**
   * Get team analytics (manager only)
   */
  async getTeamAnalytics() {
    const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // Team stats (last 7 days)
    const teamStats = await db
      .select({
        team: users.team,
        sessionCount: sql<number>`COUNT(${sessions.id})::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
        averageDuration: sql<number>`COALESCE(AVG(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(
          eq(sessions.status, 'completed'),
          gte(sessions.startTime, weekStart)
        )
      )
      .groupBy(users.team)
      .orderBy(desc(sql`SUM(${sessions.duration})`));

    // Top 10 performers (last 7 days)
    const topPerformers = await db
      .select({
        userId: users.id,
        name: users.name,
        team: users.team,
        sessionCount: sql<number>`COUNT(${sessions.id})::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(
          eq(sessions.status, 'completed'),
          gte(sessions.startTime, weekStart)
        )
      )
      .groupBy(users.id, users.name, users.team)
      .orderBy(desc(sql`SUM(${sessions.duration})`))
      .limit(10);

    // Escalated sessions count
    const [escalatedCount] = await db
      .select({
        count: sql<number>`COUNT(*)::int`,
      })
      .from(sessions)
      .where(eq(sessions.priority, 'escalated'));

    // Active sessions count
    const [activeCount] = await db
      .select({
        count: sql<number>`COUNT(*)::int`,
      })
      .from(sessions)
      .where(eq(sessions.status, 'active'));

    return {
      teamStats: teamStats || [],
      topPerformers: topPerformers || [],
      escalatedCount: escalatedCount?.count || 0,
      activeSessions: activeCount?.count || 0,
    };
  }

  /**
   * Get severity breakdown (for charts)
   */
  async getSeverityBreakdown(userId?: number) {
    const conditions = [eq(sessions.status, 'completed')];

    if (userId) {
      conditions.push(eq(sessions.userId, userId));
    }

    const breakdown = await db
      .select({
        severity: sessions.severity,
        count: sql<number>`COUNT(*)::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(and(...conditions))
      .groupBy(sessions.severity)
      .orderBy(desc(sql`COUNT(*)`));

    return breakdown || [];
  }

  /**
   * Get priority breakdown
   */
  async getPriorityBreakdown(userId?: number) {
    const conditions = [eq(sessions.status, 'completed')];

    if (userId) {
      conditions.push(eq(sessions.userId, userId));
    }

    const breakdown = await db
      .select({
        priority: sessions.priority,
        count: sql<number>`COUNT(*)::int`,
        totalMinutes: sql<number>`COALESCE(SUM(${sessions.duration}), 0)::int`,
      })
      .from(sessions)
      .where(and(...conditions))
      .groupBy(sessions.priority)
      .orderBy(desc(sql`COUNT(*)`));

    return breakdown || [];
  }

  /**
   * Get recent activity (last 10 completed sessions)
   */
  async getRecentActivity(userId?: number, limit = 10) {
    const conditions = [eq(sessions.status, 'completed')];

    if (userId) {
      conditions.push(eq(sessions.userId, userId));
    }

    const activity = await db
      .select({
        id: sessions.id,
        userId: sessions.userId,
        userName: users.name,
        caseNumber: sessions.caseNumber,
        accountName: sessions.accountName,
        severity: sessions.severity,
        priority: sessions.priority,
        duration: sessions.duration,
        startTime: sessions.startTime,
        endTime: sessions.endTime,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(...conditions))
      .orderBy(desc(sessions.endTime))
      .limit(limit);

    return activity.map(item => ({
      ...item,
      startTimeIST: formatIST(item.startTime),
      endTimeIST: item.endTime ? formatIST(item.endTime) : null,
    }));
  }
}

export const analyticsService = new AnalyticsService();
