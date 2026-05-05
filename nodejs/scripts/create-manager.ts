#!/usr/bin/env tsx

/**
 * Promote User to Manager Role
 *
 * Usage:
 *   tsx scripts/create-manager.ts <username>
 *
 * Example:
 *   tsx scripts/create-manager.ts abhi
 */

import postgres from 'postgres';

const username = process.argv[2];
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/redgate_sessions';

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
function logError(message: string) { log(`✗ ${message}`, 'red'); }
function logInfo(message: string) { log(`ℹ ${message}`, 'blue'); }

async function promoteToManager() {
  if (!username) {
    logError('Missing username parameter!');
    console.log('\nUsage: tsx scripts/create-manager.ts <username>');
    console.log('Example: tsx scripts/create-manager.ts abhi');
    process.exit(1);
  }

  log('\n========================================', 'blue');
  log('  Promote User to Manager', 'blue');
  log('========================================\n', 'blue');

  logInfo(`Database: ${DATABASE_URL}`);
  logInfo(`Username: ${username}\n`);

  const db = postgres(DATABASE_URL);

  try {
    // Find user
    const [user] = await db`
      SELECT id, username, email, name, role
      FROM users
      WHERE username = ${username}
    `;

    if (!user) {
      logError(`User '${username}' not found!`);
      process.exit(1);
    }

    logInfo('Found user:');
    console.log(`  ID: ${user.id}`);
    console.log(`  Username: ${user.username}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Current Role: ${user.role}\n`);

    if (user.role === 'manager') {
      logSuccess('User is already a manager!');
      process.exit(0);
    }

    // Promote to manager
    await db`
      UPDATE users
      SET role = 'manager'
      WHERE id = ${user.id}
    `;

    logSuccess(`User '${username}' promoted to manager!`);

    log('\n========================================', 'green');
    log('  Promotion Completed', 'green');
    log('========================================\n', 'green');

  } catch (error: any) {
    logError(`Failed to promote user: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    await db.end();
  }
}

promoteToManager().catch(error => {
  logError(`Fatal error: ${error.message}`);
  process.exit(1);
});
