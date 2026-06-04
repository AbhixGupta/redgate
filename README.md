# RedGate - Remote Session Time Tracker

A web-based application to track remote work sessions, including case numbers, account names, and performance analytics.

## Features

### Core Features
- **User Authentication**: Individual login for each user with secure password hashing
- **Session Tracking**: Start/stop sessions with case number and account name
- **Real-time Timer**: Live timer for active sessions
- **Session History**: View all past sessions with filtering by date
- **Performance Analytics**: 
  - Daily, weekly, and monthly statistics
  - Average session duration
  - Top accounts by time spent
  - Daily breakdown for last 7 days
  - Performance insights

### Manager Features 🆕
- **Manager Dashboard**: Centralized view of all team members' sessions
- **Priority Flags**: Mark sessions as "Escalated" for special attention (🚩)
- **Edit Session Notes**: Add or update notes on any session with timestamps (✏️)
- **Advanced Filtering**: Filter by team, user, priority, and date
- **Team Analytics**: Team performance metrics and top performers
- **Active Session Monitoring**: Real-time view of who's working on what
- **Role-Based Access**: Manager and user roles with appropriate permissions

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Setup

1. Clone the repository:
```bash
git clone git@github.com:your-username/redgate.git
cd redgate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the application:
```bash
python app.py
```

4. Open your browser and navigate to:
```
http://localhost:5000
```

## Usage

### First Time Setup

1. Navigate to the registration page
2. Create an account with your email and password
3. Optionally add your team name

### Starting a Session

1. Login to your account
2. On the dashboard, fill in:
   - Case Number
   - Account Name
   - Notes (optional)
3. Click "Start Session"

### Ending a Session

1. Click "End Session" button on the active session card
2. The session will be saved with duration calculated automatically

### Viewing Analytics

1. Click "Analytics" in the navigation menu
2. View:
   - Today's session count and total time
   - Weekly and monthly statistics
   - Average session duration
   - Top accounts by time spent
   - Daily breakdown for last 7 days
   - Performance insights

### Viewing All Sessions

1. Click "All Sessions" in the navigation menu
2. Use the date filter to view sessions for specific dates
3. See all session details including status and duration

## Database

The application uses SQLite database (`sessions.db`) which is created automatically on first run.

### Database Schema

**users table:**
- id (PRIMARY KEY)
- email (UNIQUE)
- name
- password (hashed)
- team
- created_at

**sessions table:**
- id (PRIMARY KEY)
- user_id (FOREIGN KEY)
- case_number
- account_name
- start_time
- end_time
- duration (in minutes)
- notes
- status (active/completed)
- created_at

## Security Features

- Password hashing using Werkzeug security
- Session-based authentication
- Login required decorators for protected routes
- CSRF protection through Flask sessions

## Future Enhancements

- Export sessions to CSV/PDF
- Team performance comparison
- Email reports
- Mobile app
- Slack/Teams integration
- Calendar integration
- Idle time detection
- Custom reporting periods

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - Open Source Project

## Support

For issues and questions, please open an issue on GitHub.
