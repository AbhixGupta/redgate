#!/usr/bin/env tsx

/**
 * Seed Development Data
 *
 * Creates sample users and sessions for development/testing
 *
 * Usage:
 *   tsx scripts/seed-dev.ts
 */

import postgres from 'postgres';
import { hashPassword } from '../apps/api/src/utils/password.util.js';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/redgate_sessions';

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
function logError(message: string) { log(`✗ ${message}`, 'red'); }
function logInfo(message: string) { log(`ℹ ${message}`, 'blue'); }
function logWarn(message: string) { log(`⚠ ${message}`, 'yellow'); }

async function seedDatabase() {
  log('\n========================================', 'blue');
  log('  Seed Development Data', 'blue');
  log('========================================\n', 'blue');

  const db = postgres(DATABASE_URL);

  try {
    // Hash password for all users (password: "password")
    const hashedPassword = await hashPassword('password');

    // Sample users
    const users = [
      { username: 'admin', email: 'admin@redgate.com', name: 'Admin User', team: 'Management', role: 'manager' },
      { username: 'john', email: 'john@redgate.com', name: 'John Doe', team: 'Engineering', role: 'user' },
      { username: 'jane', email: 'jane@redgate.com', name: 'Jane Smith', team: 'Engineering', role: 'user' },
      { username: 'bob', email: 'bob@redgate.com', name: 'Bob Johnson', team: 'Support', role: 'user' },
      { username: 'alice', email: 'alice@redgate.com', name: 'Alice Williams', team: 'Support', role: 'user' },
      { username: 'manager1', email: 'manager1@redgate.com', name: 'Sarah Manager', team: 'Management', role: 'manager' },
    ];

    logInfo(`Creating ${users.length} sample users...\n`);

    const createdUsers = [];

    for (const user of users) {
      try {
        const [created] = await db`
          INSERT INTO users (username, email, name, password, team, role)
          VALUES (${user.username}, ${user.email}, ${user.name}, ${hashedPassword}, ${user.team}, ${user.role})
          RETURNING id, username, role
          ON CONFLICT (username) DO NOTHING
        `;

        if (created) {
          createdUsers.push(created);
          logSuccess(`Created ${user.role === 'manager' ? 'manager' : 'user'}: ${user.username} (${user.name})`);
        } else {
          logWarn(`User ${user.username} already exists`);
        }
      } catch (error: any) {
        logError(`Failed to create user ${user.username}: ${error.message}`);
      }
    }

    // Create sample sessions
    if (createdUsers.length > 0) {
      logInfo(`\nCreating sample sessions...`);

      const severities = ['Sev 1', 'Sev 2', 'Sev 3', 'Sev 4'];
      const priorities = ['normal', 'normal', 'normal', 'escalated'];
      const statuses = ['completed', 'completed', 'active'];
      const accounts = [
        'Acme Corp', 'TechStart Inc', 'Global Solutions', 'Innovation Labs',
        'Enterprise Systems', 'Cloud Services', 'Data Analytics Co', 'Software Partners'
      ];

      let sessionCount = 0;

      for (const user of createdUsers.slice(0, 4)) { // Create sessions for first 4 users
        const numSessions = Math.floor(Math.random() * 5) + 3; // 3-7 sessions per user

        for (let i = 0; i < numSessions; i++) {
          const daysAgo = Math.floor(Math.random() * 14); // Last 14 days
          const startTime = new Date();
          startTime.setDate(startTime.getDate() - daysAgo);
          startTime.setHours(9 + Math.floor(Math.random() * 8)); // 9 AM - 5 PM
          startTime.setMinutes(Math.floor(Math.random() * 60));

          const status = statuses[Math.floor(Math.random() * statuses.length)];
          const duration = status === 'completed' ? Math.floor(Math.random() * 120) + 15 : null; // 15-135 min
          const endTime = status === 'completed' && duration
            ? new Date(startTime.getTime() + duration * 60000)
            : null;

          const severity = severities[Math.floor(Math.random() * severities.length)];
          const priority = priorities[Math.floor(Math.random() * priorities.length)];
          const account = accounts[Math.floor(Math.random() * accounts.length)];
          const caseNumber = `CASE-${String(Math.floor(Math.random() * 90000) + 10000)}`;

          const callSummary = status === 'completed'
            ? `Resolved ${severity} issue for ${account}. ${['Customer satisfied with resolution.', 'Escalated to L2 support team.', 'Provided workaround solution.'][Math.floor(Math.random() * 3)]}`
            : null;

          try {
            await db`
              INSERT INTO sessions (
                user_id, case_number, account_name, severity, priority, status,
                start_time, end_time, duration, call_summary
              )
              VALUES (
                ${user.id}, ${caseNumber}, ${account}, ${severity}, ${priority}, ${status},
                ${startTime}, ${endTime}, ${duration}, ${callSummary}
              )
            `;

            sessionCount++;
          } catch (error: any) {
            logError(`Failed to create session: ${error.message}`);
          }
        }
      }

      logSuccess(`Created ${sessionCount} sample sessions\n`);
    }

    log('========================================', 'green');
    log('  Seed Completed Successfully!', 'green');
    log('========================================\n', 'green');

    console.log('Sample Credentials:');
    console.log('  Manager: admin / password');
    console.log('  Manager: manager1 / password');
    console.log('  User: john / password');
    console.log('  User: jane / password');
    console.log('  User: bob / password');
    console.log('  User: alice / password');
    console.log('');

  } catch (error: any) {
    logError(`Seeding failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    await db.end();
  }
}

seedDatabase().catch(error => {
  logError(`Fatal error: ${error.message}`);
  process.exit(1);
});
