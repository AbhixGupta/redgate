# Quick Test Checklist - 5 Minutes

Use this checklist for a rapid smoke test of the application.

## Setup (30 seconds)

```bash
cd /Users/your-username/redgate
source venv/bin/activate
python app.py
```

Open browser: **http://localhost:5000**

---

## Manual Test (3 minutes)

### ✅ Test 1: Registration & Login
- [ ] Register new account (use any email/password)
- [ ] Login successfully
- [ ] See dashboard with "Start New Session" form

### ✅ Test 2: Create Sessions
- [ ] Start Session 1:
  - Case: CASE-001
  - Account: Red Hat
  - Click "Start Session"
- [ ] Timer appears and counts up
- [ ] Click "End Session"
- [ ] Session appears in "Recent Completed Sessions"

- [ ] Start Session 2:
  - Case: CASE-002
  - Account: IBM
  - Click "Start Session"
- [ ] End it after a few seconds

### ✅ Test 3: View Pages
- [ ] Click "All Sessions" → See both sessions
- [ ] Click "Analytics" → See statistics
- [ ] Verify "Today" shows 2 sessions

### ✅ Test 4: Logout
- [ ] Click "Logout"
- [ ] Redirects to login page

---

## Automated Test (1 minute)

Instead of manual testing, run the automated test:

```bash
# Make sure app is running in one terminal
python app.py

# In another terminal
source venv/bin/activate
python test_app.py
```

Expected output: **✓ All tests passed!**

---

## Quick Verification

If all checkboxes pass OR automated test passes:
- ✅ **Application is working correctly!**

If any test fails:
- Check Flask terminal for errors
- Check browser console (F12) for JavaScript errors
- Review TESTING_GUIDE.md for detailed troubleshooting
