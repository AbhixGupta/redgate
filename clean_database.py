#!/usr/bin/env python3
"""
Clean Database Script
Drops all tables and recreates them fresh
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

        print("Cleaning PostgreSQL database...")
        print("=" * 60)

        # Drop all tables
        print("\n1. Dropping existing tables...")
        cursor.execute("DROP TABLE IF EXISTS sessions CASCADE")
        cursor.execute("DROP TABLE IF EXISTS users CASCADE")
        conn.commit()
        print("✓ Tables dropped")

        # Recreate tables
        print("\n2. Creating fresh tables...")

        # Users table
        cursor.execute("""
            CREATE TABLE users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(200) NOT NULL,
                team VARCHAR(100),
                role VARCHAR(20) DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Sessions table
        cursor.execute("""
            CREATE TABLE sessions (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id),
                case_number VARCHAR(50) NOT NULL,
                account_name VARCHAR(200) NOT NULL,
                severity VARCHAR(20) DEFAULT 'Sev 3',
                start_time TIMESTAMP NOT NULL,
                end_time TIMESTAMP,
                duration INTEGER,
                status VARCHAR(20) DEFAULT 'active',
                call_summary TEXT,
                manager_comment TEXT,
                priority VARCHAR(20) DEFAULT 'normal',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.commit()
        print("✓ Tables created")

        print("\n" + "=" * 60)
        print("Database cleaned successfully!")
        print("=" * 60)

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
else:
    print("This script only works with PostgreSQL.")
    print("For SQLite, just delete the sessions.db file.")
    sys.exit(0)
