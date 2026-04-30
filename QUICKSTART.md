# Quick Start Guide

## Running the Application Locally

### Step 1: Create Virtual Environment (Recommended)
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### Step 2: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Run the Application
```bash
python app.py
```

### Step 3: Access the Application
Open your browser and go to: **http://localhost:5000**

## First Time Use

1. **Register an Account**
   - Click "Register here" on the login page
   - Fill in your name, email, password, and optionally your team
   - Click "Register"

2. **Login**
   - Use your email and password to login

3. **Start Your First Session**
   - On the dashboard, fill in:
     - Case Number (e.g., "CASE-12345")
     - Account Name (e.g., "Acme Corporation")
     - Notes (optional)
   - Click "Start Session"

4. **Track Time**
   - The timer will show the running duration
   - When done, click "End Session"

5. **View Analytics**
   - Click "Analytics" to see your performance metrics
   - View session counts, time spent, and trends

## Default Port

The application runs on port **5000** by default. If you need to change it, edit the last line in `app.py`:

```python
app.run(debug=True, host='0.0.0.0', port=YOUR_PORT)
```

## Database Location

The SQLite database file (`sessions.db`) is created in the same directory as `app.py`.

## Stopping the Application

Press `Ctrl+C` in the terminal to stop the Flask server.

## Troubleshooting

**Port already in use:**
```bash
# Kill process using port 5000
lsof -ti:5000 | xargs kill -9
```

**Permission denied:**
```bash
# Make sure you have write permissions in the directory
chmod +w .
```

**Missing dependencies:**
```bash
# Reinstall requirements
pip install --upgrade -r requirements.txt
```

## Production Deployment

For production deployment, you should:
1. Change `app.secret_key` to a secure random value
2. Set `debug=False` in `app.run()`
3. Use a production WSGI server like Gunicorn
4. Consider using PostgreSQL instead of SQLite
5. Set up proper authentication and HTTPS

Example with Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```
