# How to Register as Manager - Step by Step Guide

## 🎯 Method 1: Register New Manager Account (Recommended)

### Visual Walkthrough:

1. **Open the Application**
   - Go to: http://localhost:5000
   - You'll see the login page

2. **Click "Register here"** (link at bottom of login form)

3. **Fill in the Registration Form:**

   ```
   Full Name:        [Your Name]
   Email:            [manager@redhat.com]
   Password:         [your-password]
   Team (optional):  [Leadership Team]
   
   Role:             [Manager] ⬅️ SELECT THIS!
                     ▼ (dropdown)
                     - User
                     - Manager  ← CHOOSE THIS ONE
   ```

4. **Click "Register" button**

5. **Login with your credentials:**
   - Email: manager@redhat.com
   - Password: (what you chose)

6. **Verify Manager Access:**
   - After login, look at the navigation bar
   - You should see: **"Manager Dashboard"** (orange button)
   - Welcome message shows: **"Welcome, [Your Name] (Manager)"**

---

## 🔄 Method 2: Upgrade Existing User to Manager

If you already registered as a "User" and want to become a manager:

### Option A: Using Database Command Line

```bash
# Stop the Flask app first (Ctrl+C)

# Open database
sqlite3 sessions.db

# Find your user ID
SELECT id, name, email, role FROM users;

# Upgrade specific user to manager (replace with your email)
UPDATE users SET role = 'manager' WHERE email = 'your-email@redhat.com';

# Verify the change
SELECT id, name, email, role FROM users;

# Exit database
.exit

# Restart Flask app
python app.py

# IMPORTANT: Logout and login again for changes to take effect
```

### Option B: Create Helper Script

I'll create a script for you:

```bash
python make_manager.py your-email@redhat.com
```

---

## 🔍 How to Check if You're a Manager

### After Login, Look For:

1. **Navigation Bar:**
   - ✅ Orange "Manager Dashboard" button visible
   - ✅ Welcome message shows "(Manager)" label
   
2. **Try Accessing:**
   - Click "Manager Dashboard"
   - ✅ If you see the dashboard → You're a manager!
   - ❌ If you see "Access denied" → You're a regular user

---

## 🏗️ Technical Details

### Database Structure:

**users table:**
```
id | email              | name    | password | team      | role
---|-------------------|---------|----------|-----------|----------
1  | user@test.com     | John    | [hash]   | Support   | user
2  | manager@test.com  | Jane    | [hash]   | Leadership| manager
```

### Session Storage:

When you login, the app stores:
```python
session['user_id'] = 1
session['user_name'] = "Jane"
session['user_email'] = "manager@test.com"
session['user_role'] = "manager"  ← This determines manager access
session['user_team'] = "Leadership"
```

### Access Control:

**app.py routes:**
```python
@app.route('/manager/dashboard')
@manager_required  ← This decorator checks the role
def manager_dashboard():
    # Only accessible if session['user_role'] == 'manager'
```

**templates/base.html:**
```html
{% if session.user_role == 'manager' %}
    <a href="/manager/dashboard">Manager Dashboard</a>
{% endif %}
```

---

## 🎬 Quick Test

### Create Test Manager Account Right Now:

1. **Open browser:** http://localhost:5000
2. **Register:**
   - Name: Test Manager
   - Email: testmanager@example.com
   - Password: password123
   - Team: Test Team
   - **Role: Manager** ⭐
3. **Login**
4. **Look for orange "Manager Dashboard" button**
5. **Click it → You should see the manager dashboard!**

---

## ❓ Troubleshooting

### "I don't see the Role dropdown in registration"
- Clear your browser cache (Ctrl+Shift+R or Cmd+Shift+R)
- Make sure you're on the registration page, not login page
- Check that the app is running the latest version

### "I registered as manager but don't see Manager Dashboard"
1. **Logout** (click Logout button)
2. **Login again** (roles are loaded during login)
3. Check navigation bar for orange button

### "I already have an account and want to become manager"
- Use Method 2 (database upgrade) above
- OR register a new account as manager

### "Access denied when clicking Manager Dashboard"
- Your role is still "user"
- Verify in database: `sqlite3 sessions.db` → `SELECT role FROM users WHERE email = 'your-email';`
- If it says "user", upgrade it to "manager"

---

## 📊 Multiple Manager Support

You can have **multiple managers**:
- Each manager sees ALL team data
- All managers have equal access
- Create as many manager accounts as needed

**Example Organization:**
```
Team Lead (manager) → Sees all team sessions
Director (manager)  → Sees all team sessions
Agent 1 (user)      → Sees only their own sessions
Agent 2 (user)      → Sees only their own sessions
Agent 3 (user)      → Sees only their own sessions
```

---

## 🔐 Security Note

**Who should be a manager?**
- Team leads
- Supervisors
- Directors
- Anyone who needs team-wide visibility

**Who should be a user?**
- Individual contributors
- Team members
- Anyone who only needs to track their own work

**Important:** Managers can:
- View all users' sessions
- Edit any user's session notes
- Flag/unflag any session
- See team performance metrics

Choose manager role only for people who need this access!

---

## ✅ Registration Checklist

- [ ] Open http://localhost:5000
- [ ] Click "Register here"
- [ ] Fill in: Name, Email, Password
- [ ] Select **"Manager"** in Role dropdown
- [ ] Click "Register"
- [ ] Login with credentials
- [ ] Verify orange "Manager Dashboard" button appears
- [ ] Click it to access manager features

---

**You're ready to use manager features! 🎉**
