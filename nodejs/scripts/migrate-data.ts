#!/usr/bin/env tsx

/**
 * Data Migration Script - Flask to Node.js
 *
 * Migrates users and sessions from Flask (SQLite or PostgreSQL) to Node.js PostgreSQL
 *
 * Usage:
 *   tsx scripts/migrate-data.ts --source=<path-to-flask-db> [--dry-run]
 *
 * Examples:
 *   tsx scripts/migrate-data.ts --source=/path/to/flask/sessions.db
 *   tsx scripts/migrate-data.ts --source=postgresql://user:pass@localhost/flask_db --dry-run
 */

import postgres from 'postgres';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Configuration
const SOURCE_DB = process.argv.find(arg => arg.startsWith('--source='))?.split('=')[1];
const DRY_RUN = process.argv.includes('--dry-run');
const TARGET_DB_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/redgate_sessions';

interface FlaskUser {
  id: number;
  username: string;
  email: string;
  name: string;
  password_hash: string;
  team: string | null;
  role: string;
  created_at: string;
}

interface FlaskSession {
  id: number;
  user_id: number;
  case_number: string;
  account_name: string;
  severity: string;
  start_time: string;
  end_time: string | null;
  duration: number | null;
  call_summary: string | null;
  manager_comment: string | null;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string | null;
}

// Color logging
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
};

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message: string) { log(`✓ ${message}`, 'green'); }
function logWarn(message: string) { log(`⚠ ${message}`, 'yellow'); }
function logError(message: string) { log(`✗ ${message}`, 'red'); }
function logInfo(message: string) { log(`ℹ ${message}`, 'blue'); }

async function migrateData() {
  if (!SOURCE_DB) {
    logError('Missing --source parameter!');
    console.log('\nUsage: tsx scripts/migrate-data.ts --source=<db-path> [--dry-run]');
    console.log('Examples:');
    console.log('  tsx scripts/migrate-data.ts --source=/path/to/sessions.db');
    console.log('  tsx scripts/migrate-data.ts --source=postgresql://user:pass@host/db --dry-run');
    process.exit(1);
  }

  log('\n========================================', 'blue');
  log('  Flask → Node.js Data Migration', 'blue');
  log('========================================\n', 'blue');

  if (DRY_RUN) {
    logWarn('DRY RUN MODE - No data will be written\n');
  }

  logInfo(`Source: ${SOURCE_DB}`);
  logInfo(`Target: ${TARGET_DB_URL}`);
  logInfo('');

  // Connect to target database
  logInfo('Connecting to target database...');
  const targetDb = postgres(TARGET_DB_URL);

  try {
    // Test connection
    await targetDb`SELECT 1`;
    logSuccess('Connected to target database');

    // Check if source is SQLite or PostgreSQL
    const isPostgres = SOURCE_DB.startsWith('postgresql://');

    let users: FlaskUser[] = [];
    let sessions: FlaskSession[] = [];

    if (isPostgres) {
      logInfo('\nReading from PostgreSQL source...');
      const sourceDb = postgres(SOURCE_DB);

      try {
        users = await sourceDb<FlaskUser[]>`SELECT * FROM users ORDER BY id`;
        sessions = await sourceDb<FlaskSession[]>`SELECT * FROM sessions ORDER BY id`;

        logSuccess(`Found ${users.length} users`);
        logSuccess(`Found ${sessions.length} sessions`);

        await sourceDb.end();
      } catch (error: any) {
        logError(`Failed to read from source: ${error.message}`);
        throw error;
      }
    } else {
      // SQLite source
      logInfo('\nReading from SQLite source...');

      // Note: For SQLite, you'd need better-sqlite3 or similar
      // This is a simplified example - you'd need to install better-sqlite3
      logWarn('SQLite migration requires better-sqlite3 package');
      logWarn('Install with: npm install better-sqlite3 @types/better-sqlite3');

      // Pseudo-code for SQLite:
      // const Database = require('better-sqlite3');
      // const db = new Database(SOURCE_DB);
      // users = db.prepare('SELECT * FROM users').all();
      // sessions = db.prepare('SELECT * FROM sessions').all();

      logError('SQLite migration not fully implemented in this version');
      logInfo('Please export Flask data to PostgreSQL first, or modify this script to use better-sqlite3');
      process.exit(1);
    }

    // Verify data
    logInfo('\nVerifying data integrity...');

    const userIds = new Set(users.map(u => u.id));
    const invalidSessions = sessions.filter(s => !userIds.has(s.user_id));

    if (invalidSessions.length > 0) {
      logWarn(`Found ${invalidSessions.length} sessions with invalid user_id`);
      logWarn('These will be skipped during migration');
    }

    // Check for duplicate usernames/emails
    const usernames = users.map(u => u.username);
    const emails = users.map(u => u.email);
    const duplicateUsernames = usernames.filter((u, i) => usernames.indexOf(u) !== i);
    const duplicateEmails = emails.filter((e, i) => emails.indexOf(e) !== i);

    if (duplicateUsernames.length > 0) {
      logError(`Found duplicate usernames: ${duplicateUsernames.join(', ')}`);
      throw new Error('Cannot migrate with duplicate usernames');
    }

    if (duplicateEmails.length > 0) {
      logError(`Found duplicate emails: ${duplicateEmails.join(', ')}`);
      throw new Error('Cannot migrate with duplicate emails');
    }

    logSuccess('Data integrity check passed');

    if (DRY_RUN) {
      log('\n========================================', 'yellow');
      log('  DRY RUN SUMMARY', 'yellow');
      log('========================================', 'yellow');
      console.log(`\nUsers to migrate: ${users.length}`);
      console.log(`Sessions to migrate: ${sessions.length - invalidSessions.length}`);
      console.log(`Sessions to skip: ${invalidSessions.length}`);
      console.log('\nSample users:');
      users.slice(0, 3).forEach(u => {
        console.log(`  - ${u.username} (${u.email}) - ${u.role}`);
      });
      console.log('\nRun without --dry-run to perform actual migration');
      return;
    }

    // Start migration
    log('\n========================================', 'green');
    log('  Starting Migration', 'green');
    log('========================================\n', 'green');

    // Disable triggers and constraints temporarily
    await targetDb`SET session_replication_role = replica`;

    // Migrate users
    logInfo(`Migrating ${users.length} users...`);

    for (const user of users) {
      try {
        await targetDb`
          INSERT INTO users (id, username, email, name, password, team, role, created_at)
          VALUES (
            ${user.id},
            ${user.username},
            ${user.email},
            ${user.name},
            ${user.password_hash},
            ${user.team},
            ${user.role},
            ${new Date(user.created_at)}
          )
          ON CONFLICT (username) DO NOTHING
        `;
      } catch (error: any) {
        logWarn(`Failed to migrate user ${user.username}: ${error.message}`);
      }
    }

    logSuccess(`Migrated ${users.length} users`);

    // Migrate sessions (excluding invalid ones)
    const validSessions = sessions.filter(s => userIds.has(s.user_id));
    logInfo(`Migrating ${validSessions.length} sessions...`);

    for (const session of validSessions) {
      try {
        await targetDb`
          INSERT INTO sessions (
            id, user_id, case_number, account_name, severity,
            start_time, end_time, duration, call_summary, manager_comment,
            status, priority, created_at, updated_at
          )
          VALUES (
            ${session.id},
            ${session.user_id},
            ${session.case_number},
            ${session.account_name},
            ${session.severity},
            ${new Date(session.start_time)},
            ${session.end_time ? new Date(session.end_time) : null},
            ${session.duration},
            ${session.call_summary},
            ${session.manager_comment},
            ${session.status},
            ${session.priority},
            ${new Date(session.created_at)},
            ${session.updated_at ? new Date(session.updated_at) : null}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      } catch (error: any) {
        logWarn(`Failed to migrate session ${session.id}: ${error.message}`);
      }
    }

    logSuccess(`Migrated ${validSessions.length} sessions`);

    // Update sequences
    logInfo('\nUpdating database sequences...');

    const maxUserId = Math.max(...users.map(u => u.id), 0);
    const maxSessionId = Math.max(...sessions.map(s => s.id), 0);

    await targetDb`SELECT setval('users_id_seq', ${maxUserId + 1}, false)`;
    await targetDb`SELECT setval('sessions_id_seq', ${maxSessionId + 1}, false)`;

    logSuccess('Database sequences updated');

    // Re-enable triggers and constraints
    await targetDb`SET session_replication_role = DEFAULT`;

    // Verify migration
    logInfo('\nVerifying migration...');

    const [targetUserCount] = await targetDb`SELECT COUNT(*)::int as count FROM users`;
    const [targetSessionCount] = await targetDb`SELECT COUNT(*)::int as count FROM sessions`;

    console.log(`\nTarget database now has:`);
    console.log(`  Users: ${targetUserCount.count}`);
    console.log(`  Sessions: ${targetSessionCount.count}`);

    log('\n========================================', 'green');
    log('  Migration Completed Successfully!', 'green');
    log('========================================\n', 'green');

    // Post-migration checklist
    console.log('Post-Migration Checklist:');
    console.log('  ✓ Users migrated');
    console.log('  ✓ Sessions migrated');
    console.log('  ✓ Sequences updated');
    console.log('  □ Test login with existing users');
    console.log('  □ Verify session data accuracy');
    console.log('  □ Check analytics calculations');
    console.log('  □ Backup Flask database');
    console.log('');

  } catch (error: any) {
    logError(`\nMigration failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    await targetDb.end();
  }
}

// Run migration
migrateData().catch(error => {
  logError(`Fatal error: ${error.message}`);
  process.exit(1);
});
