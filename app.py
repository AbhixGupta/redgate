from flask import Flask, render_template, request, redirect, url_for, session, jsonify, flash
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import sqlite3
import os
from functools import wraps

app = Flask(__name__)
app.secret_key = os.urandom(24)
DATABASE = 'sessions.db'

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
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
            start_time TIMESTAMP NOT NULL,
            end_time TIMESTAMP,
            duration INTEGER,
            notes TEXT,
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
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']
        team = request.form.get('team', '')
        role = request.form.get('role', 'user')

        conn = get_db()
        try:
            conn.execute('INSERT INTO users (name, email, password, team, role) VALUES (?, ?, ?, ?, ?)',
                        (name, email, generate_password_hash(password), team, role))
            conn.commit()
            flash('Registration successful! Please login.', 'success')
            return redirect(url_for('login'))
        except sqlite3.IntegrityError:
            flash('Email already exists!', 'error')
        finally:
            conn.close()

    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form['email']
        password = request.form['password']

        conn = get_db()
        user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        conn.close()

        if user and check_password_hash(user['password'], password):
            session['user_id'] = user['id']
            session['user_name'] = user['name']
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
        'SELECT * FROM sessions WHERE user_id = ? AND status = "active" ORDER BY start_time DESC LIMIT 1',
        (session['user_id'],)
    ).fetchone()

    recent_sessions = conn.execute(
        'SELECT * FROM sessions WHERE user_id = ? AND status = "completed" ORDER BY start_time DESC LIMIT 5',
        (session['user_id'],)
    ).fetchall()

    conn.close()
    return render_template('dashboard.html', active_session=active_session, recent_sessions=recent_sessions)

@app.route('/start_session', methods=['POST'])
@login_required
def start_session():
    # Managers shouldn't create personal sessions
    if session.get('user_role') == 'manager':
        flash('Managers cannot create personal sessions. Use a regular user account for casework.', 'error')
        return redirect(url_for('manager_dashboard'))

    case_number = request.form['case_number']
    account_name = request.form['account_name']
    notes = request.form.get('notes', '')

    conn = get_db()
    # End any active sessions first
    conn.execute('UPDATE sessions SET status = "completed", end_time = ?, duration = CAST((julianday(?) - julianday(start_time)) * 24 * 60 AS INTEGER) WHERE user_id = ? AND status = "active"',
                (datetime.now(), datetime.now(), session['user_id']))

    # Start new session
    conn.execute('INSERT INTO sessions (user_id, case_number, account_name, start_time, notes, status) VALUES (?, ?, ?, ?, ?, "active")',
                (session['user_id'], case_number, account_name, datetime.now(), notes))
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

    conn = get_db()
    if session_id:
        conn.execute('UPDATE sessions SET status = "completed", end_time = ?, duration = CAST((julianday(?) - julianday(start_time)) * 24 * 60 AS INTEGER) WHERE id = ? AND user_id = ?',
                    (datetime.now(), datetime.now(), session_id, session['user_id']))
    else:
        conn.execute('UPDATE sessions SET status = "completed", end_time = ?, duration = CAST((julianday(?) - julianday(start_time)) * 24 * 60 AS INTEGER) WHERE user_id = ? AND status = "active"',
                    (datetime.now(), datetime.now(), session['user_id']))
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

@app.route('/session/edit/<int:session_id>', methods=['GET', 'POST'])
@login_required
def edit_session(session_id):
    conn = get_db()

    if request.method == 'POST':
        notes = request.form.get('notes', '')

        # Check if user owns this session or is a manager
        sess = conn.execute('SELECT user_id FROM sessions WHERE id = ?', (session_id,)).fetchone()

        if sess and (sess['user_id'] == session['user_id'] or session.get('user_role') == 'manager'):
            conn.execute('UPDATE sessions SET notes = ?, updated_at = ? WHERE id = ?',
                        (notes, datetime.now(), session_id))
            conn.commit()
            flash('Session notes updated!', 'success')
        else:
            flash('Access denied!', 'error')

        conn.close()
        return redirect(request.referrer or url_for('sessions'))

    # GET request - show edit form
    sess = conn.execute('SELECT * FROM sessions WHERE id = ?', (session_id,)).fetchone()
    conn.close()

    if sess and (sess['user_id'] == session['user_id'] or session.get('user_role') == 'manager'):
        return render_template('edit_session.html', session_data=sess)
    else:
        flash('Access denied!', 'error')
        return redirect(url_for('sessions'))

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

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
