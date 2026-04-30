# Testing Guide - Remote Session Tracker

## Quick Test Setup

### 1. Start the Application

```bash
cd /Users/your-username/redgate
source venv/bin/activate
python app.py
```

You should see:
```
 * Running on http://0.0.0.0:5000
 * Restarting with stat
 * Debugger is active!
```

### 2. Open Browser

Navigate to: **http://localhost:5000**

---

## Test Scenarios

### Scenario 1: User Registration & Login

#### Test 1.1: Register New User
1. Click "Register here" link
2. Fill in the form:
   - **Name:** John Doe
   - **Email:** john@example.com
   - **Password:** password123
   - **Team:** Support Team (optional)
3. Click "Register"
4. **Expected Result:** Success message + redirect to login page

#### Test 1.2: Register with Duplicate Email
1. Try registering again with same email
2. **Expected Result:** Error message "Email already exists!"

#### Test 1.3: Login with Valid Credentials
1. Enter registered email and password
2. Click "Login"
3. **Expected Result:** Redirect to dashboard, see "Welcome, John Doe" in navbar

#### Test 1.4: Login with Invalid Credentials
1. Enter wrong email or password
2. **Expected Result:** Error message "Invalid credentials!"

---

### Scenario 2: Session Tracking

#### Test 2.1: Start a New Session
1. Login to dashboard
2. Fill in session form:
   - **Case Number:** CASE-001
   - **Account Name:** Red Hat Inc
   - **Notes:** Initial support inquiry
3. Click "Start Session"
4. **Expected Result:** 
   - Success message "Session started!"
   - Active session card appears
   - Timer starts counting (00:00:01, 00:00:02...)
   - Start form disappears

#### Test 2.2: Verify Active Session Timer
1. Watch the timer for 10-15 seconds
2. **Expected Result:** Timer updates every second (HH:MM:SS format)

#### Test 2.3: End Active Session
1. Click "End Session" button
2. **Expected Result:**
   - Success message "Session ended!"
   - Active session disappears
   - Session appears in "Recent Completed Sessions" table
   - Duration shows in minutes

#### Test 2.4: Start Multiple Sessions
1. Start Session 1: CASE-001, Acme Corp
2. Start Session 2: CASE-002, TechCo (without ending Session 1)
3. **Expected Result:** 
   - Session 1 automatically ends
   - Session 2 becomes active
   - Both sessions saved with durations

#### Test 2.5: Session with Different Data
Create sessions with these test cases:
```
Session 1:
- Case: CASE-001
- Account: Red Hat Inc
- Notes: Password reset request
- Duration: ~1 minute

Session 2:
- Case: CASE-002
- Account: IBM Corporation
- Notes: Account access issue
- Duration: ~2 minutes

Session 3:
- Case: CASE-003
- Account: Red Hat Inc
- Notes: Billing inquiry
- Duration: ~30 seconds

Session 4:
- Case: CASE-004
- Account: Microsoft
- Notes: (leave empty)
- Duration: ~1 minute
```

---

### Scenario 3: Session History

#### Test 3.1: View All Sessions
1. Click "All Sessions" in navbar
2. **Expected Result:**
   - Table shows all completed sessions
   - Active session (if any) highlighted
   - Shows: case number, account, start/end times, duration, status, notes

#### Test 3.2: Filter by Date
1. Click date picker
2. Select today's date
3. Click "Filter"
4. **Expected Result:** Only today's sessions displayed

#### Test 3.3: Clear Filter
1. Click "Clear" button
2. **Expected Result:** All sessions (up to 50) displayed again

#### Test 3.4: Verify Session Details
1. Check that all data is accurate:
   - Case numbers match
   - Account names correct
   - Durations calculated properly
   - Notes displayed or "-" if empty

---

### Scenario 4: Analytics Dashboard

#### Test 4.1: View Analytics Page
1. Click "Analytics" in navbar
2. **Expected Result:** Dashboard with 4 stat cards visible

#### Test 4.2: Verify Today's Statistics
1. Look at "Today" card
2. **Expected Result:**
   - Session count matches sessions created today
   - Total time is sum of all today's session durations

#### Test 4.3: Verify Top Accounts
1. Scroll to "Top Accounts by Time Spent" table
2. **Expected Result:**
   - "Red Hat Inc" appears twice (CASE-001 and CASE-003)
   - Should be ranked by total time spent
   - Shows session count, total time, average time

#### Test 4.4: Verify Daily Breakdown
1. Scroll to "Daily Breakdown (Last 7 Days)"
2. **Expected Result:**
   - Shows today's date with session count
   - Total time matches sum of durations
   - Average time calculated correctly

#### Test 4.5: Verify Insights Section
1. Scroll to "Insights" section
2. **Expected Result:**
   - Shows average session duration
   - Shows session count for today
   - Shows weekly average
   - Shows most worked account

---

### Scenario 5: Multi-User Testing

#### Test 5.1: Create Second User
1. Logout (click "Logout")
2. Register new user:
   - **Name:** Jane Smith
   - **Email:** jane@example.com
   - **Password:** password123
   - **Team:** Engineering Team
3. Login as Jane

#### Test 5.2: Create Sessions for Second User
1. Create 2-3 sessions with different accounts
2. Go to Analytics

#### Test 5.3: Verify User Isolation
1. **Expected Result:** Jane only sees her own sessions, not John's
2. Logout Jane, login as John
3. **Expected Result:** John only sees his sessions, not Jane's

---

### Scenario 6: Edge Cases & Error Handling

#### Test 6.1: Start Session with Empty Fields
1. Try submitting form with blank case number
2. **Expected Result:** Browser validation prevents submission

#### Test 6.2: Long Session Duration
1. Start a session
2. Wait 5+ minutes (or manually change start_time in database)
3. End session
4. **Expected Result:** Duration calculated correctly (300+ minutes)

#### Test 6.3: Session with Special Characters
1. Start session with:
   - Case: CASE-001@#$
   - Account: Test & Co. (Special < > chars)
2. **Expected Result:** All characters saved and displayed correctly

#### Test 6.4: Multiple Browser Tabs
1. Open application in two browser tabs
2. Login in both
3. Start session in Tab 1
4. Refresh Tab 2
5. **Expected Result:** Tab 2 shows the active session

#### Test 6.5: Logout While Session Active
1. Start a session
2. Logout without ending
3. Login again
4. **Expected Result:** Session still active, timer continues

---

## Automated Testing Checklist

### Visual Inspection
- [ ] Navigation bar appears on all pages
- [ ] Forms are properly aligned
- [ ] Tables are readable
- [ ] Buttons are clickable
- [ ] Success/error messages display properly
- [ ] Timer updates in real-time
- [ ] Responsive design works on mobile (resize browser)

### Data Validation
- [ ] All sessions saved to database
- [ ] Durations calculated correctly
- [ ] User data isolated (no cross-user data)
- [ ] Timestamps accurate
- [ ] Analytics math is correct

### Security
- [ ] Cannot access dashboard without login
- [ ] Cannot access other users' sessions
- [ ] Passwords are hashed (check database)
- [ ] Session expires on logout

---

## Database Inspection (Optional)

### View Database Contents

```bash
# In terminal (from redgate directory)
sqlite3 sessions.db

# SQL commands
.tables                          # List tables
SELECT * FROM users;             # View all users
SELECT * FROM sessions;          # View all sessions
SELECT * FROM sessions WHERE user_id = 1;  # Sessions for user 1
.exit                           # Exit sqlite3
```

### Expected Database Schema

**users table:**
- id, email, name, password (hashed), team, created_at

**sessions table:**
- id, user_id, case_number, account_name, start_time, end_time, duration, notes, status, created_at

---

## Performance Testing

### Test 1: Many Sessions
1. Create 50+ sessions
2. Check "All Sessions" page loads quickly
3. Check analytics calculates correctly

### Test 2: Long Account Names
1. Create session with very long account name (100+ chars)
2. Verify display is not broken

### Test 3: Concurrent Users
1. Login with 2 different users in different browsers
2. Both create sessions simultaneously
3. Verify no data conflicts

---

## Common Issues & Solutions

### Issue: Port 5000 already in use
```bash
lsof -ti:5000 | xargs kill -9
```

### Issue: Database locked
```bash
# Stop all Python processes
pkill -9 python
# Restart application
```

### Issue: Module not found
```bash
# Make sure virtual environment is activated
source venv/bin/activate
pip install -r requirements.txt
```

### Issue: Database not creating
```bash
# Check write permissions
chmod +w .
# Delete and recreate
rm sessions.db
python app.py
```

---

## Test Completion Checklist

- [ ] User registration works
- [ ] User login/logout works
- [ ] Start session creates active session
- [ ] End session saves with correct duration
- [ ] Timer updates in real-time
- [ ] Session history displays all sessions
- [ ] Date filter works
- [ ] Analytics shows correct statistics
- [ ] Top accounts ranked correctly
- [ ] Daily breakdown accurate
- [ ] Multi-user isolation verified
- [ ] No errors in browser console (F12)
- [ ] No errors in Flask terminal output

---

## Reporting Issues

If you find bugs during testing, note:
1. What you were trying to do
2. What you expected to happen
3. What actually happened
4. Steps to reproduce
5. Browser used (Chrome, Firefox, Safari, etc.)
