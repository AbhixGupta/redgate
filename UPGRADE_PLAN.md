# Major Upgrade Plan - Session Tracker

## Changes to Implement:

### 1. Username-Based Login ✓ (Partially Done)
- [x] Add username column to users table
- [x] Update registration to require username
- [x] Update login to use username instead of email
- [ ] Update all templates (login.html, register.html)
- [ ] Update admin scripts

### 2. IST Timezone ✓ (Partially Done)
- [x] Add pytz import and IST timezone helper functions
- [ ] Update all datetime displays to use IST
- [ ] Update start_session to use IST
- [ ] Update templates to show IST times
- [ ] Show end_time and duration in sessions

### 3. Case Severity (Sev 1-4 + FTS)
- [x] Add severity column to sessions table schema
- [x] Define SEVERITY_LEVELS dict with emojis
- [ ] Update start_session form to include severity dropdown
- [ ] Update all session displays to show severity
- [ ] Update templates

### 4. Call Summary (rename from notes)
- [x] Update database schema (notes → call_summary)
- [ ] Update all routes using "notes"
- [ ] Update all templates
- [ ] Update variable names

### 5. Manager Comments
- [x] Add manager_comment column to sessions table
- [ ] Add route for manager to add comments
- [ ] Ensure users can't edit manager comments
- [ ] Ensure managers can't edit call_summary
- [ ] Update templates to show both fields

### 6. Refresh Button Position
- [ ] Move refresh button near data in manager_dashboard.html

### 7. Migration Script
- [x] Create migrate_database.py
- [ ] Test migration
- [ ] Run on production

## Files to Update:
1. app.py - Core logic
2. templates/login.html - Use username
3. templates/register.html - Add username field
4. templates/dashboard.html - IST times, severity, call_summary
5. templates/all_sessions.html - IST times, severity, call_summary
6. templates/manager_dashboard.html - All changes + manager comments
7. templates/analytics.html - Updated field names
8. admin_promote_manager.py - Username support

## Deployment Steps:
1. Run migration script on production database
2. Deploy new code
3. Test all features
4. Verify existing data works
