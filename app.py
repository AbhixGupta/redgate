from flask import Flask, render_template, request, redirect, url_for, session, jsonify, flash, send_file, make_response
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import sqlite3
import os
from functools import wraps
import csv
import io
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.lib.units import inch
# import pandas as pd  # Commented out for local testing (not used in code)
import pytz

app = Flask(__name__)
# Use fixed secret key from environment or generate one for development
# IMPORTANT: In production, set SECRET_KEY environment variable
app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production-12345678')

# Timezone configuration - IST (Indian Standard Time)
IST = pytz.timezone('Asia/Kolkata')

def get_ist_time():
    """Get current time in IST"""
    return datetime.now(IST)

def format_ist_time(dt):
    """Format datetime to IST string with 12-hour clock"""
    if dt is None:
        return None
    if isinstance(dt, str):
        dt = datetime.fromisoformat(dt.replace('Z', '+00:00'))
    if dt.tzinfo is None:
        dt = pytz.utc.localize(dt)
    return dt.astimezone(IST).strftime('%d-%b-%Y %I:%M %p')  # 12-hour format with AM/PM

# Severity levels with emojis
SEVERITY_LEVELS = {
    'FTS': '🔥 FTS',
    'Sev 1': '🔴 Sev 1',
    'Sev 2': '🟠 Sev 2',
    'Sev 3': '🟡 Sev 3',
    'Sev 4': '🟢 Sev 4'
}

# Database configuration - supports both SQLite (local) and PostgreSQL (production)
DATABASE_TYPE = os.environ.get('DATABASE_TYPE', 'sqlite')
DATABASE = 'sessions.db'

# PostgreSQL connection parameters
if DATABASE_TYPE == 'postgresql':
    import psycopg2
    import psycopg2.extras
    import psycopg2.errors
    DB_HOST = os.environ.get('DATABASE_HOST', 'localhost')
    DB_NAME = os.environ.get('DATABASE_NAME', 'sessions')
    DB_USER = os.environ.get('DATABASE_USER', 'sessiontracker')
    DB_PASSWORD = os.environ.get('DATABASE_PASSWORD', '')

class DatabaseConnection:
    """Wrapper class that makes PostgreSQL and SQLite work identically"""
    def __init__(self, conn, db_type):
        self._conn = conn
        self._db_type = db_type

    def execute(self, query, params=None):
        """Execute query with automatic parameter conversion"""
        if self._db_type == 'postgresql':
            # Convert ? to %s for PostgreSQL parameter style
            query = query.replace('?', '%s')

            # Replace SQLite-specific functions
            query = query.replace('CAST((julianday(%s) - julianday(start_time)) * 24 * 60 AS INTEGER)',
                                'CAST(EXTRACT(EPOCH FROM (%s - start_time)) / 60 AS INTEGER)')

            # PostgreSQL uses single quotes for string literals, not double quotes
            # Replace ALL double-quoted strings with single quotes
            # In SQL: double quotes = identifiers (column names), single quotes = string literals
            import re
            # First handle empty strings: "" -> ''
            query = query.replace('""', "''")
            # Then handle non-empty strings: "word" -> 'word'
            query = re.sub(r'"([^"]+)"', r"'\1'", query)

            cursor = self._conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            return cursor
        else:
            cursor = self._conn.cursor()
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            return cursor

    def commit(self):
        self._conn.commit()

    def close(self):
        self._conn.close()

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type:
            self._conn.rollback()
        self._conn.close()

def get_db():
    """Get database connection - SQLite for local, PostgreSQL for production"""
    if DATABASE_TYPE == 'postgresql':
        conn = psycopg2.connect(
            host=DB_HOST,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASSWORD
        )
        return DatabaseConnection(conn, 'postgresql')
    else:
        conn = sqlite3.connect(DATABASE)
        conn.row_factory = sqlite3.Row
        return DatabaseConnection(conn, 'sqlite')

def init_db():
    """Initialize database schema - works with both SQLite and PostgreSQL"""
    conn = get_db()

    if DATABASE_TYPE == 'postgresql':
        # PostgreSQL syntax
        conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                password TEXT NOT NULL,
                team TEXT,
                role TEXT DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS sessions (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                case_number TEXT NOT NULL,
                account_name TEXT NOT NULL,
                severity VARCHAR(20) DEFAULT 'Sev 3',
                start_time TIMESTAMP NOT NULL,
                end_time TIMESTAMP,
                duration INTEGER,
                call_summary TEXT,
                manager_comment TEXT,
                status TEXT DEFAULT 'active',
                priority TEXT DEFAULT 'normal',
                updated_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
    else:
        # SQLite syntax
        conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                password TEXT NOT NULL,
                team TEXT,
                role TEXT DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                case_number TEXT NOT NULL,
                account_name TEXT NOT NULL,
                severity TEXT DEFAULT 'Sev 3',
                start_time TIMESTAMP NOT NULL,
                end_time TIMESTAMP,
                duration INTEGER,
                call_summary TEXT,
                manager_comment TEXT,
                status TEXT DEFAULT 'active',
                priority TEXT DEFAULT 'normal',
                updated_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')

    conn.commit()
    conn.close()

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

def manager_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login'))
        if session.get('user_role') != 'manager':
            flash('Access denied. Manager role required.', 'error')
            return redirect(url_for('dashboard'))
        return f(*args, **kwargs)
    return decorated_function

@app.route('/')
def index():
    if 'user_id' in session:
        # Redirect managers to manager dashboard, users to personal dashboard
        if session.get('user_role') == 'manager':
            return redirect(url_for('manager_dashboard'))
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form['username']
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']
        team = request.form.get('team', '')
        # Security: All new registrations default to 'user' role
        # Only admin can promote users to 'manager' role
        role = 'user'

        conn = get_db()
        try:
            conn.execute('INSERT INTO users (username, name, email, password, team, role) VALUES (?, ?, ?, ?, ?, ?)',
                        (username, name, email, generate_password_hash(password), team, role))
            conn.commit()
            flash('Registration successful! Please login.', 'success')
            return redirect(url_for('login'))
        except Exception as e:
            # Catch integrity errors from both databases
            if 'unique' in str(e).lower() or 'already exists' in str(e).lower() or 'duplicate' in str(e).lower():
                if 'username' in str(e).lower():
                    flash('Username already exists! Please choose another.', 'error')
                else:
                    flash('Email already exists!', 'error')
            else:
                flash(f'Registration error: {str(e)}', 'error')
        finally:
            conn.close()

    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']

        conn = get_db()
        user = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()
        conn.close()

        if user and check_password_hash(user['password'], password):
            session['user_id'] = user['id']
            session['user_name'] = user['name']
            session['username'] = user['username']
            session['user_email'] = user['email']
            session['user_role'] = user['role'] if user['role'] else 'user'
            session['user_team'] = user['team'] if user['team'] else ''

            # Redirect based on role
            if session['user_role'] == 'manager':
                return redirect(url_for('manager_dashboard'))
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid credentials!', 'error')

    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

@app.route('/dashboard')
@login_required
def dashboard():
    # Redirect managers to manager dashboard
    if session.get('user_role') == 'manager':
        return redirect(url_for('manager_dashboard'))

    conn = get_db()
    active_session = conn.execute(
        'SELECT * FROM sessions WHERE user_id = ? AND status = ? ORDER BY start_time DESC LIMIT 1',
        (session['user_id'], 'active')
    ).fetchone()

    # Format active session times
    if active_session:
        active_session = dict(active_session)
        active_session['start_time'] = format_ist_time(active_session['start_time'])
        if active_session['end_time']:
            active_session['end_time'] = format_ist_time(active_session['end_time'])

    recent_sessions = conn.execute(
        'SELECT * FROM sessions WHERE user_id = ? AND status = ? ORDER BY start_time DESC LIMIT 5',
        (session['user_id'], 'completed')
    ).fetchall()

    # Format recent sessions times
    formatted_recent = []
    for sess in recent_sessions:
        sess_dict = dict(sess)
        sess_dict['start_time'] = format_ist_time(sess_dict['start_time'])
        if sess_dict['end_time']:
            sess_dict['end_time'] = format_ist_time(sess_dict['end_time'])
        formatted_recent.append(sess_dict)

    conn.close()
    return render_template('dashboard.html', active_session=active_session, recent_sessions=formatted_recent)

@app.route('/start_session', methods=['POST'])
@login_required
def start_session():
    # Managers shouldn't create personal sessions
    if session.get('user_role') == 'manager':
        flash('Managers cannot create personal sessions. Use a regular user account for casework.', 'error')
        return redirect(url_for('manager_dashboard'))

    case_number = request.form['case_number']
    account_name = request.form['account_name']
    severity = request.form.get('severity', 'Sev 3')
    call_summary = request.form.get('call_summary', '')

    conn = get_db()
    current_time = get_ist_time()

    # End any active sessions first
    conn.execute('UPDATE sessions SET status = ?, end_time = ?, duration = CAST((julianday(?) - julianday(start_time)) * 24 * 60 AS INTEGER) WHERE user_id = ? AND status = ?',
                ('completed', current_time, current_time, session['user_id'], 'active'))

    # Start new session
    conn.execute('INSERT INTO sessions (user_id, case_number, account_name, severity, start_time, call_summary, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
                (session['user_id'], case_number, account_name, severity, current_time, call_summary, 'active'))
    conn.commit()
    conn.close()

    flash('Session started!', 'success')
    return redirect(url_for('dashboard'))

@app.route('/end_session', methods=['POST'])
@login_required
def end_session():
    # Managers shouldn't have personal sessions to end
    if session.get('user_role') == 'manager':
        flash('Managers cannot create personal sessions. Use a regular user account for casework.', 'error')
        return redirect(url_for('manager_dashboard'))

    session_id = request.form.get('session_id')
    current_time = get_ist_time()

    conn = get_db()
    if session_id:
        conn.execute('UPDATE sessions SET status = ?, end_time = ?, duration = CAST((julianday(?) - julianday(start_time)) * 24 * 60 AS INTEGER) WHERE id = ? AND user_id = ?',
                    ('completed', current_time, current_time, session_id, session['user_id']))
    else:
        conn.execute('UPDATE sessions SET status = ?, end_time = ?, duration = CAST((julianday(?) - julianday(start_time)) * 24 * 60 AS INTEGER) WHERE user_id = ? AND status = ?',
                    ('completed', current_time, current_time, session['user_id'], 'active'))
    conn.commit()
    conn.close()

    flash('Session ended!', 'success')
    return redirect(url_for('dashboard'))

@app.route('/sessions')
@login_required
def sessions():
    # Redirect managers to manager dashboard
    if session.get('user_role') == 'manager':
        return redirect(url_for('manager_dashboard'))

    filter_date = request.args.get('date', '')

    conn = get_db()
    if filter_date:
        all_sessions = conn.execute(
            'SELECT * FROM sessions WHERE user_id = ? AND DATE(start_time) = ? ORDER BY start_time DESC',
            (session['user_id'], filter_date)
        ).fetchall()
    else:
        all_sessions = conn.execute(
            'SELECT * FROM sessions WHERE user_id = ? ORDER BY start_time DESC LIMIT 50',
            (session['user_id'],)
        ).fetchall()
    conn.close()

    return render_template('sessions.html', sessions=all_sessions, filter_date=filter_date)

@app.route('/analytics')
@login_required
def analytics():
    # Redirect managers to manager dashboard
    if session.get('user_role') == 'manager':
        return redirect(url_for('manager_dashboard'))

    conn = get_db()

    # Today's stats
    today = datetime.now().date()
    today_sessions = conn.execute(
        'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND DATE(start_time) = ? AND status = "completed"',
        (session['user_id'], today)
    ).fetchone()

    # This week's stats
    week_ago = today - timedelta(days=7)
    week_sessions = conn.execute(
        'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND DATE(start_time) >= ? AND status = "completed"',
        (session['user_id'], week_ago)
    ).fetchone()

    # This month's stats
    month_start = today.replace(day=1)
    month_sessions = conn.execute(
        'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND DATE(start_time) >= ? AND status = "completed"',
        (session['user_id'], month_start)
    ).fetchone()

    # Average session duration
    avg_duration = conn.execute(
        'SELECT AVG(duration) as avg_duration FROM sessions WHERE user_id = ? AND status = "completed" AND duration IS NOT NULL',
        (session['user_id'],)
    ).fetchone()

    # Top accounts by time
    top_accounts = conn.execute(
        'SELECT account_name, COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND status = "completed" GROUP BY account_name ORDER BY total_duration DESC LIMIT 5',
        (session['user_id'],)
    ).fetchall()

    # Daily breakdown for last 7 days
    daily_stats = conn.execute(
        'SELECT DATE(start_time) as date, COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND DATE(start_time) >= ? AND status = "completed" GROUP BY DATE(start_time) ORDER BY date DESC',
        (session['user_id'], week_ago)
    ).fetchall()

    conn.close()

    return render_template('analytics.html',
                         today_sessions=today_sessions,
                         week_sessions=week_sessions,
                         month_sessions=month_sessions,
                         avg_duration=avg_duration,
                         top_accounts=top_accounts,
                         daily_stats=daily_stats)

@app.route('/manager/dashboard')
@manager_required
def manager_dashboard():
    conn = get_db()
    filter_team = request.args.get('team', '')
    filter_user = request.args.get('user', '')
    filter_priority = request.args.get('priority', '')
    filter_date = request.args.get('date', '')

    # Get all teams
    teams = conn.execute('SELECT DISTINCT team FROM users WHERE team IS NOT NULL AND team != ""').fetchall()

    # Get all users (optionally filtered by team)
    if filter_team:
        users = conn.execute('SELECT id, name, email, team FROM users WHERE team = ? ORDER BY name', (filter_team,)).fetchall()
    else:
        users = conn.execute('SELECT id, name, email, team FROM users ORDER BY name').fetchall()

    # Build query for sessions
    query = '''
        SELECT s.*, u.name as user_name, u.email as user_email, u.team as user_team
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE 1=1
    '''
    params = []

    if filter_team:
        query += ' AND u.team = ?'
        params.append(filter_team)

    if filter_user:
        query += ' AND s.user_id = ?'
        params.append(filter_user)

    if filter_priority:
        query += ' AND s.priority = ?'
        params.append(filter_priority)

    if filter_date:
        query += ' AND DATE(s.start_time) = ?'
        params.append(filter_date)

    query += ' ORDER BY s.priority DESC, s.start_time DESC LIMIT 100'

    all_sessions = conn.execute(query, params).fetchall()

    # Get escalated sessions count
    escalated_count = conn.execute('SELECT COUNT(*) as count FROM sessions WHERE priority = "escalated"').fetchone()

    # Get active sessions
    active_sessions = conn.execute('''
        SELECT s.*, u.name as user_name, u.team as user_team
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.status = "active"
        ORDER BY s.start_time DESC
    ''').fetchall()

    # Team statistics
    today = datetime.now().date()
    week_ago = today - timedelta(days=7)

    team_stats = conn.execute('''
        SELECT u.team, COUNT(s.id) as session_count, SUM(s.duration) as total_duration, AVG(s.duration) as avg_duration
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.status = "completed" AND DATE(s.start_time) >= ? AND u.team IS NOT NULL AND u.team != ""
        GROUP BY u.team
        ORDER BY total_duration DESC
    ''', (week_ago,)).fetchall()

    # User statistics
    user_stats = conn.execute('''
        SELECT u.name, u.email, u.team, COUNT(s.id) as session_count, SUM(s.duration) as total_duration, AVG(s.duration) as avg_duration
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.status = "completed" AND DATE(s.start_time) >= ?
        GROUP BY u.id
        ORDER BY total_duration DESC
        LIMIT 10
    ''', (week_ago,)).fetchall()

    conn.close()

    return render_template('manager_dashboard.html',
                         teams=teams,
                         users=users,
                         all_sessions=all_sessions,
                         active_sessions=active_sessions,
                         escalated_count=escalated_count,
                         team_stats=team_stats,
                         user_stats=user_stats,
                         filter_team=filter_team,
                         filter_user=filter_user,
                         filter_priority=filter_priority,
                         filter_date=filter_date)

@app.route('/session/edit_call_summary/<int:session_id>', methods=['POST'])
@login_required
def edit_call_summary(session_id):
    """Users can only edit their own call summary"""
    conn = get_db()
    call_summary = request.form.get('call_summary', '')

    # Check if user owns this session
    sess = conn.execute('SELECT user_id FROM sessions WHERE id = ?', (session_id,)).fetchone()

    if sess and sess['user_id'] == session['user_id']:
        conn.execute('UPDATE sessions SET call_summary = ?, updated_at = ? WHERE id = ?',
                    (call_summary, get_ist_time(), session_id))
        conn.commit()
        flash('Call summary updated!', 'success')
    else:
        flash('You can only edit your own call summary!', 'error')

    conn.close()
    return redirect(request.referrer or url_for('sessions'))

@app.route('/session/edit_severity/<int:session_id>', methods=['POST'])
@login_required
def edit_severity(session_id):
    """Users can edit severity of their own sessions"""
    conn = get_db()
    severity = request.form.get('severity', 'Sev 3')

    # Validate severity
    valid_severities = ['FTS', 'Sev 1', 'Sev 2', 'Sev 3', 'Sev 4']
    if severity not in valid_severities:
        flash('Invalid severity level!', 'error')
        conn.close()
        return redirect(request.referrer or url_for('sessions'))

    # Check if user owns this session
    sess = conn.execute('SELECT user_id FROM sessions WHERE id = ?', (session_id,)).fetchone()

    if sess and sess['user_id'] == session['user_id']:
        conn.execute('UPDATE sessions SET severity = ?, updated_at = ? WHERE id = ?',
                    (severity, get_ist_time(), session_id))
        conn.commit()
        flash('Severity updated!', 'success')
    else:
        flash('You can only edit your own sessions!', 'error')

    conn.close()
    return redirect(request.referrer or url_for('sessions'))

@app.route('/session/add_manager_comment/<int:session_id>', methods=['POST'])
@manager_required
def add_manager_comment(session_id):
    """Only managers can add manager comments"""
    conn = get_db()
    manager_comment = request.form.get('manager_comment', '')

    conn.execute('UPDATE sessions SET manager_comment = ?, updated_at = ? WHERE id = ?',
                (manager_comment, get_ist_time(), session_id))
    conn.commit()
    conn.close()

    flash('Manager comment added!', 'success')
    return redirect(request.referrer or url_for('manager_dashboard'))

@app.route('/session/toggle_priority/<int:session_id>', methods=['POST'])
@login_required
def toggle_priority(session_id):
    conn = get_db()

    # Check if user owns this session or is a manager
    sess = conn.execute('SELECT user_id, priority FROM sessions WHERE id = ?', (session_id,)).fetchone()

    if sess and (sess['user_id'] == session['user_id'] or session.get('user_role') == 'manager'):
        new_priority = 'escalated' if sess['priority'] == 'normal' else 'normal'
        conn.execute('UPDATE sessions SET priority = ?, updated_at = ? WHERE id = ?',
                    (new_priority, datetime.now(), session_id))
        conn.commit()

        if new_priority == 'escalated':
            flash('Session flagged as escalated!', 'success')
        else:
            flash('Session priority reset to normal.', 'success')
    else:
        flash('Access denied!', 'error')

    conn.close()
    return redirect(request.referrer or url_for('sessions'))

@app.route('/export/sessions/csv')
@login_required
def export_sessions_csv():
    """Export user's sessions to CSV"""
    conn = get_db()

    if session.get('user_role') == 'manager':
        # Managers export team data with filters
        filter_team = request.args.get('team', '')
        filter_user = request.args.get('user', '')
        filter_priority = request.args.get('priority', '')
        filter_date = request.args.get('date', '')

        query = '''
            SELECT s.case_number, s.account_name, s.start_time, s.end_time, s.duration,
                   s.status, s.priority, s.notes, u.name as user_name, u.email as user_email, u.team as user_team
            FROM sessions s
            JOIN users u ON s.user_id = u.id
            WHERE 1=1
        '''
        params = []

        if filter_team:
            query += ' AND u.team = ?'
            params.append(filter_team)
        if filter_user:
            query += ' AND s.user_id = ?'
            params.append(filter_user)
        if filter_priority:
            query += ' AND s.priority = ?'
            params.append(filter_priority)
        if filter_date:
            query += ' AND DATE(s.start_time) = ?'
            params.append(filter_date)

        query += ' ORDER BY s.start_time DESC'
        sessions_data = conn.execute(query, params).fetchall()
    else:
        # Regular users export their own data
        sessions_data = conn.execute(
            'SELECT case_number, account_name, start_time, end_time, duration, status, priority, notes FROM sessions WHERE user_id = ? ORDER BY start_time DESC',
            (session['user_id'],)
        ).fetchall()

    conn.close()

    # Create CSV
    output = io.StringIO()
    writer = csv.writer(output)

    # Headers
    if session.get('user_role') == 'manager':
        writer.writerow(['User', 'Email', 'Team', 'Case Number', 'Account', 'Start Time', 'End Time', 'Duration (min)', 'Status', 'Priority', 'Notes'])
    else:
        writer.writerow(['Case Number', 'Account', 'Start Time', 'End Time', 'Duration (min)', 'Status', 'Priority', 'Notes'])

    # Data
    for sess in sessions_data:
        writer.writerow(sess)

    # Create response
    output.seek(0)
    filename = f"sessions_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"

    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=filename
    )

@app.route('/export/sessions/excel')
@login_required
def export_sessions_excel():
    """Export sessions to Excel with formatting"""
    conn = get_db()

    if session.get('user_role') == 'manager':
        # Managers export team data with filters
        filter_team = request.args.get('team', '')
        filter_user = request.args.get('user', '')
        filter_priority = request.args.get('priority', '')
        filter_date = request.args.get('date', '')

        query = '''
            SELECT s.case_number, s.account_name, s.start_time, s.end_time, s.duration,
                   s.status, s.priority, s.notes, u.name as user_name, u.email as user_email, u.team as user_team
            FROM sessions s
            JOIN users u ON s.user_id = u.id
            WHERE 1=1
        '''
        params = []

        if filter_team:
            query += ' AND u.team = ?'
            params.append(filter_team)
        if filter_user:
            query += ' AND s.user_id = ?'
            params.append(filter_user)
        if filter_priority:
            query += ' AND s.priority = ?'
            params.append(filter_priority)
        if filter_date:
            query += ' AND DATE(s.start_time) = ?'
            params.append(filter_date)

        query += ' ORDER BY s.start_time DESC'
        sessions_data = conn.execute(query, params).fetchall()
    else:
        # Regular users export their own data
        sessions_data = conn.execute(
            'SELECT case_number, account_name, start_time, end_time, duration, status, priority, notes FROM sessions WHERE user_id = ? ORDER BY start_time DESC',
            (session['user_id'],)
        ).fetchall()

    conn.close()

    # Create Excel workbook
    wb = Workbook()
    ws = wb.active
    ws.title = "Sessions Export"

    # Headers with formatting
    header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)

    if session.get('user_role') == 'manager':
        headers = ['User', 'Email', 'Team', 'Case Number', 'Account', 'Start Time', 'End Time', 'Duration (min)', 'Status', 'Priority', 'Notes']
    else:
        headers = ['Case Number', 'Account', 'Start Time', 'End Time', 'Duration (min)', 'Status', 'Priority', 'Notes']

    for col, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col, value=header)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal='center')

    # Data
    for row_idx, sess in enumerate(sessions_data, 2):
        for col_idx, value in enumerate(sess, 1):
            cell = ws.cell(row=row_idx, column=col_idx, value=value)
            # Highlight escalated sessions
            if session.get('user_role') == 'manager' and col_idx == 10 and value == 'escalated':
                cell.fill = PatternFill(start_color="FFE6E6", end_color="FFE6E6", fill_type="solid")
                cell.font = Font(color="E74C3C", bold=True)
            elif col_idx == 7 and value == 'escalated':  # For users
                cell.fill = PatternFill(start_color="FFE6E6", end_color="FFE6E6", fill_type="solid")
                cell.font = Font(color="E74C3C", bold=True)

    # Auto-adjust column widths
    for column in ws.columns:
        max_length = 0
        column_letter = column[0].column_letter
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(cell.value)
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[column_letter].width = adjusted_width

    # Save to bytes
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)

    filename = f"sessions_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"

    return send_file(
        output,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=filename
    )

@app.route('/export/analytics/pdf')
@login_required
def export_analytics_pdf():
    """Export analytics report to PDF"""
    conn = get_db()
    today = datetime.now().date()
    week_ago = today - timedelta(days=7)
    month_start = today.replace(day=1)

    if session.get('user_role') == 'manager':
        # Manager report - team data
        filter_team = request.args.get('team', '')

        # Team stats
        if filter_team:
            team_filter = ' AND u.team = ?'
            params = [filter_team]
        else:
            team_filter = ''
            params = []

        # Today's stats
        today_sessions = conn.execute(
            f'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions s JOIN users u ON s.user_id = u.id WHERE DATE(s.start_time) = ? AND s.status = "completed" {team_filter}',
            [today] + params
        ).fetchone()

        # Week stats
        week_sessions = conn.execute(
            f'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions s JOIN users u ON s.user_id = u.id WHERE DATE(s.start_time) >= ? AND s.status = "completed" {team_filter}',
            [week_ago] + params
        ).fetchone()

        # Month stats
        month_sessions = conn.execute(
            f'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions s JOIN users u ON s.user_id = u.id WHERE DATE(s.start_time) >= ? AND s.status = "completed" {team_filter}',
            [month_start] + params
        ).fetchone()

        # Escalated count
        escalated_count = conn.execute(
            f'SELECT COUNT(*) as count FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.priority = "escalated" {team_filter}',
            params
        ).fetchone()

        # Team performance
        team_stats = conn.execute(
            'SELECT u.team, COUNT(s.id) as session_count, SUM(s.duration) as total_duration, AVG(s.duration) as avg_duration FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.status = "completed" AND DATE(s.start_time) >= ? AND u.team IS NOT NULL AND u.team != "" GROUP BY u.team ORDER BY total_duration DESC LIMIT 10',
            (week_ago,)
        ).fetchall()

        # Top performers
        user_stats = conn.execute(
            f'SELECT u.name, u.email, u.team, COUNT(s.id) as session_count, SUM(s.duration) as total_duration, AVG(s.duration) as avg_duration FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.status = "completed" AND DATE(s.start_time) >= ? {team_filter} GROUP BY u.id ORDER BY total_duration DESC LIMIT 10',
            [week_ago] + params
        ).fetchall()

    else:
        # User report - personal data
        today_sessions = conn.execute(
            'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND DATE(start_time) = ? AND status = "completed"',
            (session['user_id'], today)
        ).fetchone()

        week_sessions = conn.execute(
            'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND DATE(start_time) >= ? AND status = "completed"',
            (session['user_id'], week_ago)
        ).fetchone()

        month_sessions = conn.execute(
            'SELECT COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND DATE(start_time) >= ? AND status = "completed"',
            (session['user_id'], month_start)
        ).fetchone()

        escalated_count = conn.execute(
            'SELECT COUNT(*) as count FROM sessions WHERE user_id = ? AND priority = "escalated"',
            (session['user_id'],)
        ).fetchone()

        # Top accounts
        top_accounts = conn.execute(
            'SELECT account_name, COUNT(*) as count, SUM(duration) as total_duration FROM sessions WHERE user_id = ? AND status = "completed" GROUP BY account_name ORDER BY total_duration DESC LIMIT 5',
            (session['user_id'],)
        ).fetchall()

    conn.close()

    # Create PDF
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    elements = []
    styles = getSampleStyleSheet()

    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#2c3e50'),
        spaceAfter=30,
    )

    if session.get('user_role') == 'manager':
        title_text = "Team Performance Report"
    else:
        title_text = f"Performance Report - {session['user_name']}"

    elements.append(Paragraph(title_text, title_style))
    elements.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
    elements.append(Spacer(1, 20))

    # Summary Statistics
    elements.append(Paragraph("Summary Statistics", styles['Heading2']))
    summary_data = [
        ['Period', 'Sessions', 'Total Time (min)', 'Avg Time (min)'],
        ['Today', today_sessions['count'] or 0, today_sessions['total_duration'] or 0,
         round((today_sessions['total_duration'] or 0) / (today_sessions['count'] or 1), 1)],
        ['This Week', week_sessions['count'] or 0, week_sessions['total_duration'] or 0,
         round((week_sessions['total_duration'] or 0) / (week_sessions['count'] or 1), 1)],
        ['This Month', month_sessions['count'] or 0, month_sessions['total_duration'] or 0,
         round((month_sessions['total_duration'] or 0) / (month_sessions['count'] or 1), 1)],
    ]

    if session.get('user_role') == 'manager':
        summary_data.append(['Escalated Cases', escalated_count['count'] or 0, '-', '-'])

    summary_table = Table(summary_data, colWidths=[2*inch, 1.5*inch, 1.5*inch, 1.5*inch])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#366092')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 20))

    # Additional data for managers
    if session.get('user_role') == 'manager':
        # Team Performance
        if team_stats:
            elements.append(Paragraph("Team Performance (Last 7 Days)", styles['Heading2']))
            team_data = [['Team', 'Sessions', 'Total Time (min)', 'Avg Time (min)']]
            for team in team_stats:
                team_data.append([
                    team['team'] or '-',
                    team['session_count'],
                    team['total_duration'] or 0,
                    round(team['avg_duration'] or 0, 1)
                ])

            team_table = Table(team_data, colWidths=[2*inch, 1.5*inch, 1.5*inch, 1.5*inch])
            team_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#366092')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))
            elements.append(team_table)
            elements.append(Spacer(1, 20))

        # Top Performers
        if user_stats:
            elements.append(Paragraph("Top Performers (Last 7 Days)", styles['Heading2']))
            user_data = [['User', 'Team', 'Sessions', 'Total Time (min)']]
            for user in user_stats[:10]:
                user_data.append([
                    user['name'],
                    user['team'] or '-',
                    user['session_count'],
                    user['total_duration'] or 0
                ])

            user_table = Table(user_data, colWidths=[2*inch, 1.5*inch, 1.5*inch, 1.5*inch])
            user_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#366092')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))
            elements.append(user_table)
    else:
        # Top Accounts for regular users
        if top_accounts:
            elements.append(Paragraph("Top Accounts by Time Spent", styles['Heading2']))
            account_data = [['Account', 'Sessions', 'Total Time (min)']]
            for account in top_accounts:
                account_data.append([
                    account['account_name'],
                    account['count'],
                    account['total_duration'] or 0
                ])

            account_table = Table(account_data, colWidths=[3*inch, 1.5*inch, 1.5*inch])
            account_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#366092')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 11),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))
            elements.append(account_table)

    # Footer
    elements.append(Spacer(1, 30))
    elements.append(Paragraph("Generated by RedGate Session Tracker", styles['Italic']))

    # Build PDF
    doc.build(elements)
    buffer.seek(0)

    filename = f"analytics_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

    return send_file(
        buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=filename
    )

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
