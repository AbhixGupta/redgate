import { pgTable, serial, varchar, text, timestamp, integer, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

/**
 * Users Table
 * Stores user authentication and profile information
 */
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 50 }).unique().notNull(),
  email: text('email').unique().notNull(),
  name: text('name').notNull(),
  password: text('password').notNull(), // bcrypt hashed
  team: text('team'),
  role: text('role').default('user').notNull(), // 'user' | 'manager'
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  usernameIdx: index('username_idx').on(table.username),
  emailIdx: index('email_idx').on(table.email),
  roleIdx: index('role_idx').on(table.role),
}));

/**
 * Sessions Table
 * Stores work session tracking data
 */
export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  caseNumber: text('case_number').notNull(),
  accountName: text('account_name').notNull(),
  severity: varchar('severity', { length: 20 }).default('Sev 3').notNull(), // 'FTS' | 'Sev 1' | 'Sev 2' | 'Sev 3' | 'Sev 4'
  startTime: timestamp('start_time', { withTimezone: true }).notNull(),
  endTime: timestamp('end_time', { withTimezone: true }),
  duration: integer('duration'), // in minutes
  callSummary: text('call_summary'),
  managerComment: text('manager_comment'),
  status: text('status').default('active').notNull(), // 'active' | 'completed'
  priority: text('priority').default('normal').notNull(), // 'normal' | 'escalated'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at'),
}, (table) => ({
  userIdIdx: index('session_user_id_idx').on(table.userId),
  statusIdx: index('session_status_idx').on(table.status),
  priorityIdx: index('session_priority_idx').on(table.priority),
  startTimeIdx: index('session_start_time_idx').on(table.startTime),
}));

/**
 * Relations
 */
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

/**
 * TypeScript types
 */
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
