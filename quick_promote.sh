#!/bin/bash
# Quick promote user to manager (no prompts)
# Usage: ./quick_promote.sh email@domain.com

if [ -z "$1" ]; then
    echo "Usage: ./quick_promote.sh email@domain.com"
    exit 1
fi

EMAIL=$1

echo "Promoting $EMAIL to manager..."
sqlite3 sessions.db "UPDATE users SET role = 'manager' WHERE email = '$EMAIL';"

echo "Verifying..."
RESULT=$(sqlite3 sessions.db "SELECT name, email, role FROM users WHERE email = '$EMAIL';")

if [[ $RESULT == *"manager"* ]]; then
    echo "✅ Success! $EMAIL is now a manager"
    echo "⚠️  User must logout and login again to see changes"
else
    echo "❌ Failed or user not found"
    echo "Current users:"
    sqlite3 sessions.db "SELECT name, email, role FROM users;"
fi
