#!/usr/bin/env python3
"""
ADMIN ONLY - Promote User to Manager Role

SECURITY WARNING:
- This script should ONLY be run by system administrators
- Do NOT give regular users access to this script
- Run this from OpenShift pod terminal or server with database access
- Keep audit trail of who was promoted

Usage:
  python admin_promote_manager.py <email>
  python admin_promote_manager.py --list

Examples:
  python admin_promote_manager.py manager@company.com
  python admin_promote_manager.py --list
"""

import sqlite3
import sys
import os
from datetime import datetime

# Database configuration - supports both SQLite (local) and PostgreSQL (production)
DATABASE_TYPE = os.environ.get('DATABASE_TYPE', 'sqlite')
DATABASE = 'sessions.db'

# PostgreSQL connection parameters
if DATABASE_TYPE == 'postgresql':
    import psycopg2
    import psycopg2.extras
    DB_HOST = os.environ.get('DATABASE_HOST', 'localhost')
    DB_NAME = os.environ.get('DATABASE_NAME', 'sessions')
    DB_USER = os.environ.get('DATABASE_USER', 'sessiontracker')
    DB_PASSWORD = os.environ.get('DATABASE_PASSWORD', '')

def get_db_connection():
    """Get database connection based on environment"""
    if DATABASE_TYPE == 'postgresql':
        return psycopg2.connect(
            host=DB_HOST,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASSWORD
        )
    else:
        return sqlite3.connect(DATABASE)

def execute_query(conn, query, params=None):
    """Execute query with proper parameter style"""
    if DATABASE_TYPE == 'postgresql':
        query = query.replace('?', '%s')
        cursor = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        return cursor
    else:
        cursor = conn.cursor()
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        return cursor

def verify_admin():
    """Security check - warn about admin-only access"""
    print("\n" + "="*60)
    print("⚠️  ADMIN SCRIPT - SECURITY WARNING ⚠️")
    print("="*60)
    print("This script promotes users to MANAGER role.")
    print("Managers can view ALL team data and sessions.")
    print("Only authorized administrators should run this script.")
    print("="*60 + "\n")

    response = input("Are you an authorized administrator? (yes/no): ")
    if response.lower() != 'yes':
        print("\n❌ Access denied. Exiting.")
        sys.exit(1)

def log_promotion(email, admin_user="system"):
    """Log manager promotions for audit trail"""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_entry = f"[{timestamp}] User '{email}' promoted to MANAGER by '{admin_user}'\n"

    try:
        with open('manager_promotions.log', 'a') as f:
            f.write(log_entry)
        print(f"✓ Promotion logged to manager_promotions.log")
    except Exception as e:
        print(f"⚠️  Warning: Could not write to audit log: {e}")

def promote_to_manager(email):
    """Promote a user to manager role"""
    conn = get_db_connection()

    # Check if user exists
    cursor = execute_query(conn, 'SELECT id, name, email, role FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()

    if not user:
        print(f"\n❌ Error: No user found with email '{email}'")
        print("\nAvailable users:")
        all_cursor = execute_query(conn, 'SELECT id, name, email, role FROM users')
        all_users = all_cursor.fetchall()
        for u in all_users:
            role_val = u[3] if DATABASE_TYPE == 'sqlite' else u['role']
            role_icon = "👑" if role_val == "manager" else "👤"
            email_val = u[2] if DATABASE_TYPE == 'sqlite' else u['email']
            name_val = u[1] if DATABASE_TYPE == 'sqlite' else u['name']
            print(f"  {role_icon} {email_val} ({name_val}) - Current role: {role_val}")
        conn.close()
        return False

    # Handle both SQLite (tuple) and PostgreSQL (dict) results
    if DATABASE_TYPE == 'postgresql':
        user_id, name, user_email, current_role = user['id'], user['name'], user['email'], user['role']
    else:
        user_id, name, user_email, current_role = user

    if current_role == 'manager':
        print(f"\n✓ User '{name}' ({email}) is already a MANAGER!")
        conn.close()
        return True

    # Confirm promotion
    print(f"\n📋 User Details:")
    print(f"   Name: {name}")
    print(f"   Email: {email}")
    print(f"   Current Role: {current_role}")
    print(f"\n⚠️  This user will gain access to:")
    print(f"   • View ALL team members' sessions")
    print(f"   • Edit ANY session notes")
    print(f"   • Flag ANY session as escalated")
    print(f"   • View team performance metrics")
    print(f"   • Export ALL team data")

    confirm = input(f"\nPromote '{name}' to MANAGER? (yes/no): ")
    if confirm.lower() != 'yes':
        print("\n❌ Promotion cancelled.")
        conn.close()
        return False

    # Promote to manager
    execute_query(conn, 'UPDATE users SET role = ? WHERE email = ?', ('manager', email))
    conn.commit()
    conn.close()

    print(f"\n✅ Successfully promoted '{name}' ({email}) to MANAGER!")
    print(f"\n📝 Changes:")
    print(f"   Previous role: {current_role}")
    print(f"   New role: manager")
    print(f"\n⚠️  IMPORTANT:")
    print(f"   • User must logout and login again for changes to take effect")
    print(f"   • Inform the user about their new manager privileges")
    print(f"   • Manager dashboard will be available after re-login")

    # Log the promotion
    log_promotion(email)

    return True

def demote_from_manager(email):
    """Demote a manager back to user role"""
    conn = get_db_connection()

    cursor = execute_query(conn, 'SELECT id, name, email, role FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()

    if not user:
        print(f"\n❌ Error: No user found with email '{email}'")
        conn.close()
        return False

    # Handle both SQLite (tuple) and PostgreSQL (dict) results
    if DATABASE_TYPE == 'postgresql':
        user_id, name, user_email, current_role = user['id'], user['name'], user['email'], user['role']
    else:
        user_id, name, user_email, current_role = user

    if current_role != 'manager':
        print(f"\n⚠️  User '{name}' ({email}) is not a manager (current role: {current_role})")
        conn.close()
        return False

    confirm = input(f"\nDemote manager '{name}' back to regular user? (yes/no): ")
    if confirm.lower() != 'yes':
        print("\n❌ Demotion cancelled.")
        conn.close()
        return False

    execute_query(conn, 'UPDATE users SET role = ? WHERE email = ?', ('user', email))
    conn.commit()
    conn.close()

    print(f"\n✅ Successfully demoted '{name}' ({email}) to USER role")
    print(f"   • User must logout and login again")
    print(f"   • Manager dashboard will no longer be accessible")

    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open('manager_promotions.log', 'a') as f:
        f.write(f"[{timestamp}] Manager '{email}' demoted to USER\n")

    return True

def list_all_users():
    """List all users with their roles"""
    conn = get_db_connection()

    cursor = execute_query(conn, 'SELECT id, name, email, role, team FROM users ORDER BY role DESC, name')
    users = cursor.fetchall()

    if not users:
        print("\nNo users found in database.")
        conn.close()
        return

    print("\n📋 All Users:")
    print("-" * 90)
    print(f"{'ID':<5} {'Name':<25} {'Email':<35} {'Role':<12} {'Team':<15}")
    print("-" * 90)

    manager_count = 0
    user_count = 0

    for user in users:
        # Handle both SQLite (tuple) and PostgreSQL (dict) results
        if DATABASE_TYPE == 'postgresql':
            user_id, name, email, role, team = user['id'], user['name'], user['email'], user['role'], user.get('team')
        else:
            user_id, name, email, role, team = user

        role_icon = "👑" if role == "manager" else "👤"
        print(f"{user_id:<5} {name:<25} {email:<35} {role_icon} {role:<10} {team or '-':<15}")

        if role == "manager":
            manager_count += 1
        else:
            user_count += 1

    print("-" * 90)
    print(f"\nTotal users: {len(users)}")
    print(f"Managers: {manager_count} 👑")
    print(f"Regular users: {user_count} 👤\n")

    conn.close()

def show_usage():
    """Show usage instructions"""
    print("""
Usage:
  Promote user to manager:
    python admin_promote_manager.py <email>

  Demote manager to user:
    python admin_promote_manager.py --demote <email>

  List all users:
    python admin_promote_manager.py --list

Examples:
  python admin_promote_manager.py manager@company.com
  python admin_promote_manager.py --demote oldmanager@company.com
  python admin_promote_manager.py --list
""")

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Error: Missing arguments")
        show_usage()
        sys.exit(1)

    # Security verification
    verify_admin()

    arg = sys.argv[1]

    if arg == '--list' or arg == '-l':
        list_all_users()
    elif arg == '--demote':
        if len(sys.argv) < 3:
            print("Error: Email required for demotion")
            show_usage()
            sys.exit(1)
        email = sys.argv[2]
        demote_from_manager(email)
    elif arg == '--help' or arg == '-h':
        show_usage()
    else:
        email = arg
        promote_to_manager(email)
