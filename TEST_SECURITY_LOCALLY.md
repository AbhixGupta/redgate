# Test Security Features Locally - Step by Step

## 🧪 Testing the New Secure Registration

Follow these steps to test that the security fix works correctly.

---

## ✅ Test 1: Register as Regular User

### **Step 1: Open Registration Page**
- URL: http://localhost:5000/register

### **Step 2: Check Registration Form**

**You should SEE:**
- ✅ Name field
- ✅ Email field
- ✅ Password field
- ✅ Team field (optional)
- ✅ Register button

**You should NOT see:**
- ❌ Role dropdown
- ❌ "Manager" option

### **Step 3: Register a Test User**

Fill in the form:
```
Name: Test User
Email: testuser@company.com
Password: password123
Team: Support Team
```

Click "Register"

### **Step 4: Login**

Login with:
```
Email: testuser@company.com
Password: password123
```

### **Step 5: Verify User Access**

After login, you should see:
- ✅ Dashboard (personal sessions)
- ✅ All Sessions (personal)
- ✅ Analytics (personal)
- ✅ Welcome, Test User (NO "Manager" label)
- ❌ NO "Manager Dashboard" or "Team Dashboard" link

**This is CORRECT** - new users are regular users!

---

## ✅ Test 2: Promote User to Manager

### **Step 1: Open New Terminal**

Keep your browser open, open a new terminal:

```bash
cd /Users/your-username/redgate
```

### **Step 2: List Current Users**

```bash
source venv/bin/activate
python admin_promote_manager.py --list
```

**Expected output:**
```
📋 All Users:
ID    Name           Email                      Role        Team
1     Test User      testuser@company.com       👤 user     Support Team

Total users: 1
Managers: 0 👑
Regular users: 1 👤
```

### **Step 3: Promote to Manager**

```bash
python admin_promote_manager.py testuser@company.com
```

**You'll be prompted:**
```
⚠️  ADMIN SCRIPT - SECURITY WARNING ⚠️
This script promotes users to MANAGER role.
Only authorized administrators should run this script.

Are you an authorized administrator? (yes/no):
```

Type: **yes** and press Enter

**Then you'll see:**
```
📋 User Details:
   Name: Test User
   Email: testuser@company.com
   Current Role: user

⚠️  This user will gain access to:
   • View ALL team members' sessions
   • Edit ANY session notes
   • Flag ANY session as escalated
   • View team performance metrics
   • Export ALL team data

Promote 'Test User' to MANAGER? (yes/no):
```

Type: **yes** and press Enter

**Expected output:**
```
✅ Successfully promoted 'Test User' to MANAGER!

📝 Changes:
   Previous role: user
   New role: manager

⚠️  IMPORTANT:
   • User must logout and login again for changes to take effect
```

### **Step 4: Verify Promotion**

```bash
python admin_promote_manager.py --list
```

**Expected output:**
```
📋 All Users:
ID    Name           Email                      Role           Team
1     Test User      testuser@company.com       👑 manager     Support Team

Total users: 1
Managers: 1 👑
Regular users: 0 👤
```

---

## ✅ Test 3: Verify Manager Access

### **Step 1: Logout**

In your browser:
- Click "Logout" button in navigation

### **Step 2: Login Again**

Login with same credentials:
```
Email: testuser@company.com
Password: password123
```

### **Step 3: Check Manager Access**

After login, you should now see:
- ✅ **"Team Dashboard"** link (orange button)
- ✅ Welcome, Test User **(Manager)** ← Notice the (Manager) label
- ❌ NO "Dashboard", "All Sessions", "Analytics" links (manager-only view)

### **Step 4: Click Team Dashboard**

Click the "Team Dashboard" link

**You should see:**
- ✅ Team statistics cards
- ✅ Filter options (team, user, priority, date)
- ✅ All team sessions table
- ✅ Export buttons (CSV, Excel, PDF)
- ✅ Team performance section
- ✅ Top performers section

**This is CORRECT** - managers only see team data!

---

## ✅ Test 4: Create Multiple Users

Let's test with multiple users to see the difference.

### **Step 1: Logout (if logged in as manager)**

### **Step 2: Register Second User**

Go to http://localhost:5000/register

```
Name: Regular User
Email: regularuser@company.com
Password: password123
Team: Support Team
```

Click "Register" → Login

### **Step 3: Verify Regular User Access**

After login, you should see:
- ✅ Dashboard, All Sessions, Analytics links
- ✅ Welcome, Regular User (NO Manager label)
- ❌ NO Team Dashboard link

### **Step 4: Create Some Sessions**

As Regular User, create 2-3 test sessions:
```
Session 1:
  Case: CASE-001
  Account: Test Account 1
  Notes: Test session

Session 2:
  Case: CASE-002
  Account: Test Account 2
  Notes: Another test
```

Start and end them quickly.

### **Step 5: Logout and Login as Manager**

Logout → Login as:
```
Email: testuser@company.com
Password: password123
```

### **Step 6: Check Manager Can See All Data**

Click "Team Dashboard"

**You should see:**
- ✅ Both users' sessions (testuser + regularuser)
- ✅ Can filter by user
- ✅ Can export all data

**This proves managers see ALL team data!**

---

## ✅ Test 5: Try to Register as Manager (Should Fail)

### **Step 1: Logout**

### **Step 2: Go to Registration**

http://localhost:5000/register

### **Step 3: Verify NO Role Selection**

**Check the form:**
- ❌ There should be NO "Role" dropdown
- ❌ No way to select "Manager"

**This is the security fix!**

### **Step 4: Register Third User**

```
Name: Third User
Email: thirduser@company.com
Password: password123
Team: Engineering
```

Click Register → Login

### **Step 5: Verify User Role**

Check terminal:
```bash
python admin_promote_manager.py --list
```

**Expected:**
```
ID    Name           Email                      Role           Team
1     Test User      testuser@company.com       👑 manager     Support Team
2     Regular User   regularuser@company.com    👤 user        Support Team
3     Third User     thirduser@company.com      👤 user        Engineering

Total users: 3
Managers: 1 👑
Regular users: 2 👤
```

**Third User is automatically "user" - CORRECT!**

---

## ✅ Test 6: Demote Manager (Optional)

### **Step 1: Demote Test User**

```bash
python admin_promote_manager.py --demote testuser@company.com
```

**Confirm:** yes

**Expected:**
```
✅ Successfully demoted 'Test User' to USER role
   • User must logout and login again
```

### **Step 2: Logout and Login as Test User**

Login as:
```
Email: testuser@company.com
Password: password123
```

### **Step 3: Verify Loss of Manager Access**

You should now see:
- ✅ Dashboard, All Sessions, Analytics (personal views)
- ❌ NO Team Dashboard
- ❌ NO (Manager) label

**Demotion works!**

---

## 📊 Test Results Checklist

After completing all tests, verify:

- [x] Registration form has NO role dropdown
- [x] New users automatically get "user" role
- [x] Users can only see their own data
- [x] Admin script can list all users
- [x] Admin script can promote users to manager
- [x] Admin script requires confirmation
- [x] Promoted users must logout/login to see changes
- [x] Managers see "Team Dashboard" link
- [x] Managers see all team data
- [x] Managers have (Manager) label
- [x] Managers don't see personal Dashboard/Sessions/Analytics
- [x] Admin script can demote managers
- [x] Audit log created (manager_promotions.log)

---

## 🐛 If Something Doesn't Work

### **Issue: Still see role dropdown in registration**
```bash
# Clear browser cache
# Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
# Or open in incognito/private window
```

### **Issue: Admin script doesn't work**
```bash
# Make sure virtual environment is activated
source venv/bin/activate

# Run from correct directory
cd /Users/your-username/redgate
```

### **Issue: Changes don't take effect after promotion**
```
Solution: User MUST logout and login again!
The role is loaded during login, not after.
```

### **Issue: Can't see team data as manager**
```bash
# Verify user is actually manager
python admin_promote_manager.py --list

# Make sure you logged out and back in
```

---

## 🎯 Quick Test Commands

```bash
# List all users
python admin_promote_manager.py --list

# Promote to manager
python admin_promote_manager.py testuser@company.com

# Demote from manager
python admin_promote_manager.py --demote testuser@company.com

# Check audit log
cat manager_promotions.log

# Check database directly
sqlite3 sessions.db "SELECT name, email, role FROM users;"
```

---

## ✅ Success Criteria

**Security is working correctly if:**

1. ✅ Registration form has no role selection
2. ✅ All new users are "user" by default
3. ✅ Only admin script can create managers
4. ✅ Managers see different interface (Team Dashboard only)
5. ✅ Users see personal data only
6. ✅ Managers see all team data
7. ✅ Audit log tracks promotions

---

**Test everything above, then you're ready to deploy with confidence! 🚀**
