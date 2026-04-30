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

@app.route('/')
def index():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']
        team = request.form.get('team', '')

        conn = get_db()
        try:
            conn.execute('INSERT INTO users (name, email, password, team) VALUES (?, ?, ?, ?)',
                        (name, email, generate_password_hash(password), team))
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

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
