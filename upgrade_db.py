#!/usr/bin/env python3
"""
Database upgrade script to add manager features
Run this to upgrade existing database with new fields
"""

import sqlite3

DATABASE = 'sessions.db'

def upgrade_database():
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    print("Upgrading database with manager features...")

    # Add role column to users table
    try:
        cursor.execute('ALTER TABLE users ADD COLUMN role TEXT DEFAULT "user"')
        print("✓ Added 'role' column to users table")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e):
            print("✓ 'role' column already exists in users table")
        else:
            raise

    # Add priority column to sessions table
    try:
        cursor.execute('ALTER TABLE sessions ADD COLUMN priority TEXT DEFAULT "normal"')
        print("✓ Added 'priority' column to sessions table")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e):
            print("✓ 'priority' column already exists in sessions table")
        else:
            raise

    # Add updated_at column to sessions table
    try:
        cursor.execute('ALTER TABLE sessions ADD COLUMN updated_at TIMESTAMP')
        print("✓ Added 'updated_at' column to sessions table")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e):
            print("✓ 'updated_at' column already exists in sessions table")
        else:
            raise

    conn.commit()
    conn.close()

    print("\n✅ Database upgrade completed successfully!")
    print("\nNew features enabled:")
    print("  - User roles (user/manager)")
    print("  - Session priority flags (normal/escalated)")
    print("  - Session note editing with timestamps")

if __name__ == '__main__':
    upgrade_database()
