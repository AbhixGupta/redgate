# Manager Dashboard Features Guide

## 🆕 New Features Added

### 1. **User Roles**
- Users can now register as either "User" or "Manager"
- Managers have access to additional features and dashboards

### 2. **Session Priority Flags**
- Mark sessions as "Escalated" (special cases) with 🚩 flag button
- Escalated sessions are highlighted in red for visibility
- Managers can easily identify critical cases

### 3. **Edit Session Notes**
- Add or update notes on any session using ✏️ edit button
- Timestamps track when notes were last updated
- Both users and managers can edit their sessions

### 4. **Manager Dashboard**
- View ALL team members' sessions
- Filter by team, user, priority, and date
- See active sessions across the organization
- Team and user performance statistics

---

## 📋 How to Use Manager Features

### For Regular Users:

#### Flag a Session as Special Case:
1. Go to "All Sessions" or "Dashboard"
2. Find the session you want to flag
3. Click the ⚑ (flag) button in the Actions column
4. Session becomes 🚩 ESCALATED and highlights in red
5. Click again to unflag

#### Edit Session Notes:
1. Go to "All Sessions" or "Dashboard"
2. Click the ✏️ (edit) button for any session
3. Add or modify notes
4. Click "Save Changes"
5. Notes are updated with timestamp

---

### For Managers:

#### Access Manager Dashboard:
1. Login as a manager
2. Click "Manager Dashboard" in the navigation bar (orange button)
3. You'll see overview of all team activity

#### Manager Dashboard Features:

**📊 Quick Stats Cards:**
- 🚨 **Escalated Cases** - Number of flagged sessions requiring attention
- ⏰ **Active Sessions** - Sessions currently in progress
- 👥 **Total Teams** - Number of active teams
- 📊 **Sessions Tracked** - Total sessions in current view

**⏰ Currently Active Sessions:**
- Real-time view of who's working on what
- See user name, team, case number, account, and notes
- Monitor team activity live

**🔍 Powerful Filtering:**
- **By Team** - View specific team's sessions
- **By User** - Focus on individual performance
- **By Priority** - Show only escalated cases or normal ones
- **By Date** - Filter for specific dates

**📋 All Sessions View:**
- Complete audit trail across all users
- Priority badges (🚨 for escalated)
- User and team information
- Full session details
- Edit and flag capabilities

**📊 Team Performance (Last 7 Days):**
- Sessions count per team
- Total time spent
- Average session duration
- Compare team productivity

**🏆 Top Performers (Last 7 Days):**
- Top 10 users by time spent
- Session counts
- Average session duration
- Team affiliation

---

## 🎯 Common Manager Workflows

### Workflow 1: Identify Critical Cases
1. Go to Manager Dashboard
2. In filters, select **Priority: 🚨 Escalated Only**
3. Click "Filter"
4. Review all flagged cases
5. Take action or assign resources

### Workflow 2: Monitor Team Activity
1. Go to Manager Dashboard
2. In filters, select your team from **Team** dropdown
3. Click "Filter"
4. Review team's sessions
5. Check "Currently Active Sessions" section

### Workflow 3: Review Individual Performance
1. Go to Manager Dashboard
2. Select user from **User** dropdown
3. Optional: Select date range
4. Click "Filter"
5. Analyze user's work patterns

### Workflow 4: Daily Report
1. Go to Manager Dashboard
2. Set **Date** to today's date
3. Click "Filter"
4. Review:
   - All sessions for the day
   - Escalated cases
   - Team and user statistics

### Workflow 5: Add Notes to Team Member's Session
1. Go to Manager Dashboard
2. Find the session
3. Click ✏️ (edit) button
4. Add managerial notes or feedback
5. Save changes

---

## 🚀 Setting Up Manager Access

### Creating a Manager Account:

**Option 1: During Registration**
1. Go to registration page
2. Fill in name, email, password, team
3. Under "Role", select **Manager**
4. Click "Register"
5. Login with manager credentials

**Option 2: Upgrade Existing User to Manager**
1. Access the database directly:
```bash
sqlite3 sessions.db
UPDATE users SET role = 'manager' WHERE email = 'your-email@example.com';
.exit
```
2. Logout and login again
3. Manager Dashboard link will appear

---

## 🎨 Visual Indicators

### Priority Badges:
- **🚨 ESCALATED** - Red badge, urgent attention needed
- **Normal** - Gray badge, standard priority

### Row Highlighting:
- **Red highlighted rows** - Escalated sessions (🚩)
- **Yellow highlighted rows** - Active sessions (⏰)

### Navigation:
- **Orange "Manager Dashboard" button** - Only visible to managers
- **"(Manager)" label** - Shows next to welcome message for managers

---

## 📊 Manager Dashboard Statistics Explained

### Escalated Cases Count:
- Shows total number of sessions flagged as escalated
- Updated in real-time
- Includes both active and completed sessions

### Active Sessions:
- Sessions currently in progress
- Shows user, team, case details
- Helps monitor real-time workload

### Team Performance:
- **Sessions** - Total number of sessions completed
- **Total Time** - Sum of all session durations
- **Avg Time** - Average session length
- Useful for identifying overworked teams

### Top Performers:
- Ranked by total time spent
- Shows productivity leaders
- Helps identify training opportunities

---

## 💡 Best Practices for Managers

### Flag Critical Cases:
- Use escalation for urgent issues only
- Prevents alert fatigue
- Makes truly critical cases stand out

### Add Context in Notes:
- When reviewing team sessions, add managerial context
- Note resolution outcomes
- Track follow-up needed

### Regular Monitoring:
- Check Manager Dashboard daily
- Review escalated cases first
- Monitor active sessions during peak hours

### Use Filters Effectively:
- Start broad, then narrow down
- Combine filters for specific insights
- Save time with targeted views

### Team Reviews:
- Weekly: Review team performance stats
- Monthly: Analyze trends and patterns
- Use data for performance discussions

---

## 🔧 Technical Details

### Database Changes:
- `users.role` - Stores 'user' or 'manager'
- `sessions.priority` - Stores 'normal' or 'escalated'
- `sessions.updated_at` - Timestamp of last note edit

### Permissions:
- Users can edit their own sessions
- Managers can edit ANY session
- Managers can view ALL sessions
- Regular users see only their own data

### Security:
- Role-based access control
- Manager-only routes protected
- Database-level user isolation maintained

---

## 🆘 Troubleshooting

**"Access denied. Manager role required."**
- You're trying to access manager features with a user account
- Contact admin to upgrade your role

**Manager Dashboard link not showing:**
- Logout and login again
- Check if your role is set to 'manager' in database

**Can't edit other users' sessions:**
- Ensure you're logged in as manager
- Regular users can only edit their own sessions

**Existing database not showing new features:**
- Run the upgrade script: `python upgrade_db.py`
- Restart the application

---

## 📝 Manager Dashboard Demo Script

For your meeting presentation:

1. **Login as manager** (or create manager account)
2. **Show Manager Dashboard** - Click orange button
3. **Point out quick stats** - Escalated cases, active sessions
4. **Demonstrate filtering:**
   - Filter by team
   - Filter to show only escalated cases
   - Clear filters
5. **Show session details** - Full team visibility
6. **Edit a session note** - Add managerial comment
7. **Flag a session** - Mark as escalated
8. **Show team performance** - Scroll to statistics tables
9. **Explain use cases:**
   - Daily standup reviews
   - Performance tracking
   - Resource allocation
   - Critical case management

---

## 🎯 Key Selling Points for Presentation

1. **Real-Time Visibility** - See what everyone is working on NOW
2. **Priority Management** - Flag critical cases instantly
3. **Team Analytics** - Data-driven performance insights
4. **Centralized Oversight** - All team data in one place
5. **Flexible Filtering** - Find exactly what you need quickly
6. **Audit Trail** - Complete history with edit tracking
7. **Role-Based Access** - Secure, appropriate permissions
8. **Actionable Insights** - Not just data, but useful metrics

---

**Your team now has enterprise-level session management with manager oversight! 🎉**
