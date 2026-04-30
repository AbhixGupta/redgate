#!/usr/bin/env python3
"""
Admin script to promote users to manager role

SECURITY: Only run this script if you are an administrator!
This script should be run from the server/pod, not accessible to regular users.

Usage: python make_manager.py <email>
       python make_manager.py --list
"""

import sqlite3
import sys
import getpass

DATABASE = 'sessions.db'

# SECURITY: Admin password (change this!)
# In production, use environment variable or external secret management
ADMIN_PASSWORD = "CHANGE_THIS_PASSWORD_IMMEDIATELY"  # TODO: Change this!

def make_manager(email):
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    # Check if user exists
    user = cursor.execute('SELECT id, name, email, role FROM users WHERE email = ?', (email,)).fetchone()

    if not user:
        print(f"❌ Error: No user found with email '{email}'")
        print("\nAvailable users:")
        all_users = cursor.execute('SELECT id, name, email, role FROM users').fetchall()
        for u in all_users:
            print(f"  - {u[2]} ({u[1]}) - Current role: {u[3]}")
        conn.close()
        return False

    user_id, name, user_email, current_role = user

    if current_role == 'manager':
        print(f"✓ User '{name}' ({email}) is already a manager!")
        conn.close()
        return True

    # Upgrade to manager
    cursor.execute('UPDATE users SET role = "manager" WHERE email = ?', (email,))
    conn.commit()

    print(f"✅ Successfully upgraded '{name}' ({email}) to MANAGER!")
    print(f"\nPrevious role: {current_role}")
    print(f"New role: manager")
    print(f"\n⚠️  IMPORTANT: User must logout and login again for changes to take effect!")

    conn.close()
    return True

def show_all_users():
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    users = cursor.execute('SELECT id, name, email, role, team FROM users ORDER BY role DESC, name').fetchall()

    if not users:
        print("No users found in database.")
        conn.close()
        return

    print("\n📋 All Users:")
    print("-" * 80)
    print(f"{'ID':<5} {'Name':<20} {'Email':<30} {'Role':<10} {'Team':<15}")
    print("-" * 80)

    for user in users:
        user_id, name, email, role, team = user
        role_icon = "👑" if role == "manager" else "👤"
        print(f"{user_id:<5} {name:<20} {email:<30} {role_icon} {role:<8} {team or '-':<15}")

    print("-" * 80)
    print(f"\nTotal users: {len(users)}")
    print(f"Managers: {sum(1 for u in users if u[3] == 'manager')}")
    print(f"Regular users: {sum(1 for u in users if u[3] == 'user')}\n")

    conn.close()

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python make_manager.py <email>")
        print("   or: python make_manager.py --list")
        print("\nExamples:")
        print("  python make_manager.py user@example.com")
        print("  python make_manager.py --list")
        sys.exit(1)

    if sys.argv[1] == '--list' or sys.argv[1] == '-l':
        show_all_users()
    else:
        email = sys.argv[1]
        make_manager(email)
