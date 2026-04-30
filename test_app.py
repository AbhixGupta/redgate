#!/usr/bin/env python3
"""
Simple test script for Remote Session Tracker
Run this to verify basic functionality
"""

import requests
import time
from datetime import datetime

BASE_URL = "http://localhost:5000"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_test(message):
    print(f"{Colors.BLUE}[TEST]{Colors.END} {message}")

def print_success(message):
    print(f"{Colors.GREEN}[PASS]{Colors.END} {message}")

def print_error(message):
    print(f"{Colors.RED}[FAIL]{Colors.END} {message}")

def print_info(message):
    print(f"{Colors.YELLOW}[INFO]{Colors.END} {message}")

def test_server_running():
    """Test if server is running"""
    print_test("Checking if server is running...")
    try:
        response = requests.get(BASE_URL, timeout=5)
        if response.status_code in [200, 302, 308]:
            print_success("Server is running!")
            return True
        else:
            print_error(f"Server returned status code: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print_error("Server is not running! Start it with: python app.py")
        return False
    except Exception as e:
        print_error(f"Error connecting to server: {e}")
        return False

def test_register_user(session, email, name, password):
    """Test user registration"""
    print_test(f"Registering user: {email}")
    try:
        response = session.post(
            f"{BASE_URL}/register",
            data={
                'name': name,
                'email': email,
                'password': password,
                'team': 'Test Team'
            },
            allow_redirects=False
        )
        if response.status_code == 302:  # Redirect after successful registration
            print_success(f"User registered successfully: {email}")
            return True
        elif 'already exists' in response.text:
            print_info(f"User already exists: {email} (This is OK for repeat testing)")
            return True
        else:
            print_error(f"Registration failed with status: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Registration error: {e}")
        return False

def test_login(session, email, password):
    """Test user login"""
    print_test(f"Logging in as: {email}")
    try:
        response = session.post(
            f"{BASE_URL}/login",
            data={'email': email, 'password': password},
            allow_redirects=False
        )
        if response.status_code == 302:  # Redirect to dashboard
            print_success("Login successful!")
            return True
        else:
            print_error(f"Login failed with status: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Login error: {e}")
        return False

def test_start_session(session, case_number, account_name, notes=""):
    """Test starting a session"""
    print_test(f"Starting session: {case_number} - {account_name}")
    try:
        response = session.post(
            f"{BASE_URL}/start_session",
            data={
                'case_number': case_number,
                'account_name': account_name,
                'notes': notes
            },
            allow_redirects=False
        )
        if response.status_code == 302:
            print_success(f"Session started: {case_number}")
            return True
        else:
            print_error(f"Start session failed with status: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Start session error: {e}")
        return False

def test_end_session(session):
    """Test ending a session"""
    print_test("Ending active session...")
    try:
        response = session.post(
            f"{BASE_URL}/end_session",
            data={},
            allow_redirects=False
        )
        if response.status_code == 302:
            print_success("Session ended successfully!")
            return True
        else:
            print_error(f"End session failed with status: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"End session error: {e}")
        return False

def test_view_dashboard(session):
    """Test viewing dashboard"""
    print_test("Loading dashboard...")
    try:
        response = session.get(f"{BASE_URL}/dashboard")
        if response.status_code == 200:
            print_success("Dashboard loaded successfully!")
            return True
        else:
            print_error(f"Dashboard load failed with status: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Dashboard error: {e}")
        return False

def test_view_sessions(session):
    """Test viewing all sessions"""
    print_test("Loading all sessions page...")
    try:
        response = session.get(f"{BASE_URL}/sessions")
        if response.status_code == 200:
            print_success("Sessions page loaded successfully!")
            return True
        else:
            print_error(f"Sessions page load failed with status: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Sessions page error: {e}")
        return False

def test_view_analytics(session):
    """Test viewing analytics"""
    print_test("Loading analytics page...")
    try:
        response = session.get(f"{BASE_URL}/analytics")
        if response.status_code == 200:
            print_success("Analytics page loaded successfully!")
            return True
        else:
            print_error(f"Analytics page load failed with status: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Analytics page error: {e}")
        return False

def run_full_test():
    """Run full test suite"""
    print("\n" + "="*60)
    print(f"{Colors.BLUE}Remote Session Tracker - Test Suite{Colors.END}")
    print("="*60 + "\n")

    # Check if server is running
    if not test_server_running():
        print("\n" + "="*60)
        print_error("Please start the server first: python app.py")
        print("="*60 + "\n")
        return

    # Create session for maintaining cookies
    session = requests.Session()

    # Generate unique email for testing
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    test_email = f"test{timestamp}@example.com"

    results = {
        'passed': 0,
        'failed': 0
    }

    # Test 1: Register user
    if test_register_user(session, test_email, "Test User", "password123"):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Test 2: Login
    if test_login(session, test_email, "password123"):
        results['passed'] += 1
    else:
        results['failed'] += 1
        print_error("Login failed - stopping tests")
        return

    # Test 3: View dashboard
    if test_view_dashboard(session):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Test 4: Start session 1
    if test_start_session(session, "CASE-TEST-001", "Test Account 1", "First test session"):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Wait a few seconds to accumulate time
    print_info("Waiting 3 seconds to accumulate session time...")
    time.sleep(3)

    # Test 5: End session
    if test_end_session(session):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Test 6: Start session 2
    if test_start_session(session, "CASE-TEST-002", "Test Account 2", "Second test session"):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Wait again
    print_info("Waiting 2 seconds...")
    time.sleep(2)

    # Test 7: End session
    if test_end_session(session):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Test 8: View all sessions
    if test_view_sessions(session):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Test 9: View analytics
    if test_view_analytics(session):
        results['passed'] += 1
    else:
        results['failed'] += 1

    # Print summary
    print("\n" + "="*60)
    print(f"{Colors.BLUE}Test Summary{Colors.END}")
    print("="*60)
    print(f"{Colors.GREEN}Passed:{Colors.END} {results['passed']}")
    print(f"{Colors.RED}Failed:{Colors.END} {results['failed']}")
    print(f"Total: {results['passed'] + results['failed']}")

    if results['failed'] == 0:
        print(f"\n{Colors.GREEN}✓ All tests passed!{Colors.END}")
    else:
        print(f"\n{Colors.RED}✗ Some tests failed{Colors.END}")

    print("="*60 + "\n")

    print_info(f"Test user created: {test_email}")
    print_info("You can login with this account to see the test sessions")
    print_info(f"Password: password123\n")

if __name__ == "__main__":
    try:
        run_full_test()
    except KeyboardInterrupt:
        print("\n\nTest interrupted by user")
    except Exception as e:
        print_error(f"Unexpected error: {e}")
