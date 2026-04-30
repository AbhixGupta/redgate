# Security: Manager Access Control

## 🔐 Security Model

### **Problem (FIXED):**
Previously, anyone could register as a manager and access all team data.

### **Solution (IMPLEMENTED):**
- ✅ All registrations default to "User" role
- ✅ Only administrators can promote users to Manager
- ✅ Role selection removed from registration form
- ✅ Audit trail of manager promotions

---

## 🎯 How It Works Now

### **Registration:**
```
User visits registration page
  ↓
Fills in: Name, Email, Password, Team
  ↓
NO ROLE SELECTION (automatically set to "user")
  ↓
Registers → Gets "User" role
  ↓
Can only see their own data
```

### **Becoming a Manager:**
```
User registers as regular user
  ↓
Requests manager access (via email/ticket to admin)
  ↓
Admin verifies user should have manager access
  ↓
Admin runs: python admin_promote_manager.py user@email.com
  ↓
User logs out and logs back in
  ↓
User now has Manager dashboard access
```

---

## 👑 How to Promote Users to Manager (Admin Only)

### **Method 1: From Server/Local (Recommended)**

If you have database access:

```bash
cd /Users/your-username/redgate
python admin_promote_manager.py manager@company.com
```

**You'll be prompted:**
```
⚠️  ADMIN SCRIPT - SECURITY WARNING ⚠️
This script promotes users to MANAGER role.
Only authorized administrators should run this script.

Are you an authorized administrator? (yes/no): yes

📋 User Details:
   Name: John Doe
   Email: manager@company.com
   Current Role: user

⚠️  This user will gain access to:
   • View ALL team members' sessions
   • Edit ANY session notes
   • Flag ANY session as escalated
   • View team performance metrics
   • Export ALL team data

Promote 'John Doe' to MANAGER? (yes/no): yes

✅ Successfully promoted 'John Doe' to MANAGER!
```

### **Method 2: From OpenShift Pod**

If deployed to OpenShift:

```bash
# Get pod name
POD=$(oc get pods -l app=session-tracker -o name | head -1)

# Execute script in pod
oc exec -it $POD -- python admin_promote_manager.py manager@company.com
```

### **Method 3: Direct Database Access (Emergency)**

If scripts don't work:

```bash
# Local database
sqlite3 sessions.db

# In PostgreSQL pod
oc exec -it deployment/postgresql -- psql -U sessiontracker sessions
```

Then run SQL:
```sql
-- Check current role
SELECT name, email, role FROM users WHERE email = 'user@email.com';

-- Promote to manager
UPDATE users SET role = 'manager' WHERE email = 'user@email.com';

-- Verify
SELECT name, email, role FROM users WHERE email = 'user@email.com';

-- Exit
\q  (PostgreSQL)
.exit  (SQLite)
```

---

## 📋 Admin Script Commands

### **Promote User to Manager:**
```bash
python admin_promote_manager.py user@company.com
```

### **List All Users:**
```bash
python admin_promote_manager.py --list
```

**Output:**
```
📋 All Users:
----------------------------------------------------------------------------------
ID    Name                      Email                                Role          Team
----------------------------------------------------------------------------------
1     John Doe                  john@company.com                     👑 manager    Leadership
2     Jane Smith                jane@company.com                     👤 user       Support
3     Bob Wilson                bob@company.com                      👤 user       Support
----------------------------------------------------------------------------------

Total users: 3
Managers: 1 👑
Regular users: 2 👤
```

### **Demote Manager to User:**
```bash
python admin_promote_manager.py --demote manager@company.com
```

---

## 🔍 Audit Trail

All manager promotions are logged to `manager_promotions.log`:

```
[2026-04-30 14:23:15] User 'john@company.com' promoted to MANAGER by 'system'
[2026-04-30 14:25:30] User 'jane@company.com' promoted to MANAGER by 'system'
[2026-04-30 15:10:45] Manager 'bob@company.com' demoted to USER
```

**View audit log:**
```bash
cat manager_promotions.log
```

---

## 🛡️ Security Best Practices

### **1. Limit Manager Access:**
Only promote trusted users who need to:
- Oversee team performance
- Review escalated cases
- Generate team reports
- Monitor productivity

### **2. Regular Audits:**
```bash
# Review current managers quarterly
python admin_promote_manager.py --list | grep manager

# Check audit log
cat manager_promotions.log
```

### **3. Principle of Least Privilege:**
- Don't make everyone a manager
- Promote only when necessary
- Demote when role changes

### **4. Secure the Admin Script:**

**On Server/OpenShift:**
```bash
# Restrict file permissions (admin only)
chmod 700 admin_promote_manager.py
chown admin:admin admin_promote_manager.py
```

**Don't:**
- ❌ Include admin script in public repository
- ❌ Give regular users access to the script
- ❌ Share database credentials
- ❌ Run script from untrusted locations

---

## 👥 Manager vs User Permissions

### **Users Can:**
- ✅ View their own sessions
- ✅ Create/end their own sessions
- ✅ Edit their own notes
- ✅ Flag their own sessions
- ✅ Export their own data
- ✅ View their own analytics

### **Users CANNOT:**
- ❌ View other users' sessions
- ❌ Access manager dashboard
- ❌ See team performance data
- ❌ Edit other users' sessions

### **Managers Can:**
- ✅ Everything users can do
- ✅ View ALL team members' sessions
- ✅ Edit ANY session notes
- ✅ Flag ANY session
- ✅ View team performance metrics
- ✅ Export ALL team data
- ✅ See active sessions across team
- ✅ Filter by team/user/priority

---

## 🚀 First-Time Setup (Production Deployment)

### **Step 1: Deploy Application**
```bash
./deploy-to-openshift.sh session-tracker-prod
```

### **Step 2: Create First Admin/Manager**

**Option A: From deployment pod**
```bash
# Get pod name
POD=$(oc get pods -l app=session-tracker -o name | head -1)

# Copy admin script to pod (if not included in image)
oc cp admin_promote_manager.py $POD:/app/

# Run promotion
oc exec -it $POD -- python admin_promote_manager.py admin@company.com
```

**Option B: Direct database**
```bash
# PostgreSQL
oc exec -it deployment/postgresql -- psql -U sessiontracker sessions -c \
  "INSERT INTO users (name, email, password, team, role) VALUES \
   ('Admin', 'admin@company.com', 'HASHED_PASSWORD', 'Leadership', 'manager');"
```

### **Step 3: First Admin Logs In**
1. Admin goes to application URL
2. Registers normally (as user)
3. You promote them via script
4. They logout and login again
5. Now they have manager access

### **Step 4: Admin Promotes Other Managers**
Admin can now use the script to promote other users.

---

## 🔄 User Workflow

### **For Regular Users:**
1. Visit application URL
2. Click "Register"
3. Fill in details (no role selection visible)
4. Register → Automatically becomes "User"
5. Login and use the application

### **For Future Managers:**
1. Register as regular user first
2. Request manager access from admin (via email/ticket)
3. Admin verifies and promotes them
4. User logs out and back in
5. Manager dashboard now available

---

## 🆘 Troubleshooting

### **"User doesn't see manager dashboard after promotion":**
```
Solution: User must logout and login again
```

### **"Can't run admin script in OpenShift pod":**
```bash
# Make sure script is in the container image
# Or copy it to the pod:
oc cp admin_promote_manager.py POD_NAME:/app/
oc exec -it POD_NAME -- python /app/admin_promote_manager.py EMAIL
```

### **"Need to create manager without script":**
```sql
-- Direct SQL (use carefully!)
UPDATE users SET role = 'manager' WHERE email = 'user@email.com';
```

### **"Want to see who has manager access":**
```bash
python admin_promote_manager.py --list
# Or SQL:
# SELECT name, email, role FROM users WHERE role = 'manager';
```

---

## 📊 Security Comparison

### **Before (INSECURE):**
```
Registration Form:
  Name: [____]
  Email: [____]
  Password: [____]
  Team: [____]
  Role: [User ▼ Manager]  ← ANYONE could select Manager!
```

### **After (SECURE):**
```
Registration Form:
  Name: [____]
  Email: [____]
  Password: [____]
  Team: [____]
  (No role selection - defaults to User)

Manager access via admin script only!
```

---

## ✅ Security Checklist

Before going to production:

- [ ] Role dropdown removed from registration form
- [ ] All new registrations default to "user"
- [ ] Admin script (`admin_promote_manager.py`) ready
- [ ] First admin/manager account created
- [ ] Admin script permissions secured (chmod 700)
- [ ] Audit log file writable
- [ ] Documentation shared with admins
- [ ] Process defined for manager promotion requests

---

## 📝 Recommended Manager Promotion Process

1. **User requests manager access** (via email/ticket)
2. **Admin reviews request:**
   - Why do they need it?
   - What team do they manage?
   - Are they authorized?
3. **Admin verifies user is registered**
4. **Admin promotes user:**
   ```bash
   python admin_promote_manager.py user@email.com
   ```
5. **Admin notifies user:**
   - "You've been promoted to manager"
   - "Please logout and login again"
   - "You'll now see Manager Dashboard"
6. **Log the change** (automatic in audit log)

---

## 🎯 Summary

**What Changed:**
- ✅ Registration form no longer has role selection
- ✅ All new users default to "user" role
- ✅ Only admins can promote to manager
- ✅ Audit trail of all promotions

**How to Manage:**
- Use `admin_promote_manager.py` script
- Run from server or OpenShift pod
- Keep audit log for compliance

**Security Benefits:**
- ✅ Prevents unauthorized manager access
- ✅ Controlled manager creation
- ✅ Audit trail for accountability
- ✅ Follows principle of least privilege

---

**Your application is now secure! Only authorized administrators can create managers! 🔐**
