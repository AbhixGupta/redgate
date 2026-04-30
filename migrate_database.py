#!/usr/bin/env python3
"""
Database Migration Script
Adds new columns for improvements:
- username to users table
- severity to sessions table
- manager_comment to sessions table
- renames notes to call_summary
"""

import os
import sys

# Database configuration
DATABASE_TYPE = os.environ.get('DATABASE_TYPE', 'sqlite')

if DATABASE_TYPE == 'postgresql':
    import psycopg2
    DB_HOST = os.environ.get('DATABASE_HOST', 'localhost')
    DB_NAME = os.environ.get('DATABASE_NAME', 'sessions')
    DB_USER = os.environ.get('DATABASE_USER', 'sessiontracker')
    DB_PASSWORD = os.environ.get('DATABASE_PASSWORD', '')

    conn = psycopg2.connect(host=DB_HOST, database=DB_NAME, user=DB_USER, password=DB_PASSWORD)
else:
    import sqlite3
    conn = sqlite3.connect('sessions.db')

cursor = conn.cursor()

print("Starting database migration...")
print("=" * 60)

# Migration 1: Add username to users table
try:
    print("\n1. Adding username column to users table...")
    if DATABASE_TYPE == 'postgresql':
        cursor.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(50) UNIQUE")
    else:
        cursor.execute("ALTER TABLE users ADD COLUMN username TEXT UNIQUE")
    conn.commit()
    print("✓ Username column added")
except Exception as e:
    print(f"⚠️  Username column might already exist: {e}")
    conn.rollback()

# Migration 2: Add severity to sessions table
try:
    print("\n2. Adding severity column to sessions table...")
    if DATABASE_TYPE == 'postgresql':
        cursor.execute("ALTER TABLE sessions ADD COLUMN IF NOT EXISTS severity VARCHAR(20) DEFAULT 'Sev 3'")
    else:
        cursor.execute("ALTER TABLE sessions ADD COLUMN severity TEXT DEFAULT 'Sev 3'")
    conn.commit()
    print("✓ Severity column added")
except Exception as e:
    print(f"⚠️  Severity column might already exist: {e}")
    conn.rollback()

# Migration 3: Add manager_comment to sessions table
try:
    print("\n3. Adding manager_comment column to sessions table...")
    if DATABASE_TYPE == 'postgresql':
        cursor.execute("ALTER TABLE sessions ADD COLUMN IF NOT EXISTS manager_comment TEXT")
    else:
        cursor.execute("ALTER TABLE sessions ADD COLUMN manager_comment TEXT")
    conn.commit()
    print("✓ Manager comment column added")
except Exception as e:
    print(f"⚠️  Manager comment column might already exist: {e}")
    conn.rollback()

# Migration 4: Rename notes to call_summary
try:
    print("\n4. Renaming notes column to call_summary...")
    if DATABASE_TYPE == 'postgresql':
        cursor.execute("ALTER TABLE sessions RENAME COLUMN notes TO call_summary")
    else:
        # SQLite doesn't support column rename directly, need to check if it exists
        cursor.execute("PRAGMA table_info(sessions)")
        columns = [col[1] for col in cursor.fetchall()]
        if 'notes' in columns and 'call_summary' not in columns:
            cursor.execute("ALTER TABLE sessions RENAME COLUMN notes TO call_summary")
    conn.commit()
    print("✓ Notes renamed to call_summary")
except Exception as e:
    print(f"⚠️  Column might already be renamed: {e}")
    conn.rollback()

# Migration 5: Populate username from email for existing users
try:
    print("\n5. Populating username for existing users...")
    if DATABASE_TYPE == 'postgresql':
        cursor.execute("UPDATE users SET username = SPLIT_PART(email, '@', 1) WHERE username IS NULL")
    else:
        cursor.execute("""
            UPDATE users
            SET username = SUBSTR(email, 1, INSTR(email, '@') - 1)
            WHERE username IS NULL
        """)
    conn.commit()
    print("✓ Usernames populated from emails")
except Exception as e:
    print(f"⚠️  Error populating usernames: {e}")
    conn.rollback()

print("\n" + "=" * 60)
print("Migration completed!")
print("=" * 60)

cursor.close()
conn.close()
