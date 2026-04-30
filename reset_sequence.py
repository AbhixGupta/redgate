#!/usr/bin/env python3
"""
Reset PostgreSQL sequence for sessions table
This ensures the next session ID starts from the correct value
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

    try:
        conn = psycopg2.connect(host=DB_HOST, database=DB_NAME, user=DB_USER, password=DB_PASSWORD)
        cursor = conn.cursor()

        print("Checking sessions table...")

        # Get current max ID
        cursor.execute("SELECT MAX(id) FROM sessions")
        max_id = cursor.fetchone()[0]

        if max_id is None:
            # No sessions exist, reset to 1
            next_id = 1
        else:
            # Start from max_id + 1
            next_id = max_id + 1

        # Reset the sequence
        cursor.execute(f"SELECT setval('sessions_id_seq', {next_id}, false)")
        conn.commit()

        print(f"✓ Session ID sequence reset successfully!")
        print(f"  Current max session ID: {max_id if max_id else 'none'}")
        print(f"  Next session ID will be: {next_id}")

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
else:
    print("This script only works with PostgreSQL.")
    print("SQLite auto-increment resets automatically when all rows are deleted.")
    sys.exit(0)
