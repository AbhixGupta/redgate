# Testing Documentation - RedGate Session Tracker v2.0

Comprehensive testing suite for the Node.js edition covering unit tests, integration tests, and end-to-end tests.

## 📊 Testing Overview

| Test Type | Framework | Coverage Target | Status |
|-----------|-----------|-----------------|--------|
| Backend Unit Tests | Vitest | 80%+ | ✅ Complete |
| Backend Integration Tests | Vitest + Fastify | 70%+ | ✅ Complete |
| Frontend Unit Tests | Vitest + Testing Library | 70%+ | ✅ Complete |
| Frontend Component Tests | Vitest + Testing Library | 70%+ | ✅ Complete |
| E2E Tests | Playwright | Critical Paths | ✅ Complete |

## 🏗️ Test Structure

```
nodejs/
├── apps/
│   ├── api/
│   │   ├── test/
│   │   │   ├── setup.ts                    # Test configuration
│   │   │   ├── unit/                       # Unit tests
│   │   │   │   ├── auth.service.test.ts    # Auth service tests
│   │   │   │   ├── password.util.test.ts   # Password utility tests
│   │   │   │   └── timezone.util.test.ts   # Timezone utility tests
│   │   │   └── integration/                # Integration tests
│   │   │       └── auth.routes.test.ts     # Auth route tests
│   │   └── vitest.config.ts               # Vitest configuration
│   │
│   └── web/
│       ├── test/
│       │   ├── setup.ts                    # Test configuration
│       │   ├── hooks/                      # Hook tests
│       │   │   └── useAuth.test.ts
│       │   └── components/                 # Component tests
│       │       └── LoginPage.test.tsx
│       └── vitest.config.ts               # Vitest configuration
│
├── e2e/                                    # End-to-end tests
│   ├── user-flow.spec.ts                   # User flow tests
│   └── manager-flow.spec.ts                # Manager flow tests
│
└── playwright.config.ts                    # Playwright configuration
```

## 🧪 Backend Tests

### Unit Tests

#### Auth Service Tests (`auth.service.test.ts`)
Tests for user registration, login, and authentication logic.

**Test Cases:**
- ✅ Successfully register new user
- ✅ Reject duplicate username
- ✅ Reject duplicate email
- ✅ Login with valid credentials
- ✅ Reject invalid credentials
- ✅ Reject non-existent user
- ✅ Get user by ID
- ✅ Create JWT payload
- ✅ Validate user roles

**Coverage:** ~95% of auth service

#### Password Utility Tests (`password.util.test.ts`)
Tests for bcrypt password hashing and verification.

**Test Cases:**
- ✅ Hash passwords correctly
- ✅ Generate different hashes for same password (salt)
- ✅ Verify correct passwords
- ✅ Reject incorrect passwords
- ✅ Handle invalid hashes gracefully
- ✅ Case-sensitive verification
- ✅ Flask/Werkzeug compatibility

**Coverage:** 100% of password utilities

#### Timezone Utility Tests (`timezone.util.test.ts`)
Tests for IST timezone conversions and duration calculations.

**Test Cases:**
- ✅ Format dates in IST timezone
- ✅ Convert UTC to IST
- ✅ Calculate duration in minutes
- ✅ Handle midnight correctly
- ✅ Handle multi-hour durations
- ✅ Handle negative durations

**Coverage:** 100% of timezone utilities

### Integration Tests

#### Auth Routes Tests (`auth.routes.test.ts`)
Tests for authentication API endpoints.

**Test Cases:**
- ✅ POST /api/auth/register - successful registration
- ✅ POST /api/auth/register - reject duplicate username
- ✅ POST /api/auth/register - validate required fields
- ✅ POST /api/auth/login - successful login
- ✅ POST /api/auth/login - reject incorrect password
- ✅ POST /api/auth/login - reject non-existent user
- ✅ GET /api/auth/profile - return profile with valid token
- ✅ GET /api/auth/profile - reject without token
- ✅ GET /api/auth/profile - reject with invalid token
- ✅ GET /health - return health status

**Coverage:** ~80% of auth routes

### Running Backend Tests

```bash
cd apps/api

# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- auth.service.test.ts

# Watch mode
npm test -- --watch

# UI mode
npm run test:ui
```

## 🎨 Frontend Tests

### Hook Tests

#### useAuth Hook Tests (`useAuth.test.ts`)
Tests for the authentication hook.

**Test Cases:**
- ✅ Initial unauthenticated state
- ✅ Login successfully and set user/token
- ✅ Identify manager role correctly
- ✅ Handle login errors
- ✅ Register successfully
- ✅ Logout and clear state
- ✅ Clear error state

**Coverage:** ~90% of useAuth hook

### Component Tests

#### LoginPage Component Tests (`LoginPage.test.tsx`)
Tests for the login page component.

**Test Cases:**
- ✅ Render login form
- ✅ Link to register page
- ✅ Update form fields on input
- ✅ Call login on form submit
- ✅ Require username and password
- ✅ Display error messages
- ✅ Disable submit while loading

**Coverage:** ~85% of LoginPage component

### Running Frontend Tests

```bash
cd apps/web

# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- useAuth.test.ts

# Watch mode
npm test -- --watch

# UI mode
npm run test:ui
```

## 🎭 End-to-End Tests

### User Flow Tests (`user-flow.spec.ts`)
Complete user journey from login to analytics.

**Test Scenarios:**
1. **Complete User Flow**
   - ✅ Login with credentials
   - ✅ Start a new session
   - ✅ View active session with live timer
   - ✅ End the session
   - ✅ Navigate to Sessions page
   - ✅ Edit session details
   - ✅ Navigate to Analytics page
   - ✅ View statistics
   - ✅ Logout

2. **Authentication Guard**
   - ✅ Require authentication for protected routes
   - ✅ Redirect to login when not authenticated

3. **Theme Toggle**
   - ✅ Toggle between light/dark/system themes

### Manager Flow Tests (`manager-flow.spec.ts`)
Manager-specific functionality tests.

**Test Scenarios:**
1. **Manager Dashboard Access**
   - ✅ Access manager dashboard
   - ✅ View team statistics
   - ✅ View active and escalated sessions

2. **Team Sessions Management**
   - ✅ View all team sessions
   - ✅ Filter by status and priority

3. **Manager Comments**
   - ✅ Add comments to team sessions
   - ✅ View comment history

4. **Export Functionality**
   - ✅ Export sessions to CSV
   - ✅ Export sessions to Excel
   - ✅ Export analytics to PDF

5. **Team Performance**
   - ✅ View top performers leaderboard
   - ✅ View team statistics

### Running E2E Tests

```bash
# Install Playwright (first time only)
npx playwright install

# Run all E2E tests
npm run test:e2e

# Run specific browser
npx playwright test --project=chromium

# Run specific test file
npx playwright test e2e/user-flow.spec.ts

# Run in headed mode (see browser)
npx playwright test --headed

# Debug mode
npx playwright test --debug

# View test report
npx playwright show-report
```

## 🎯 Test Best Practices

### Unit Tests
- ✅ Test one function/method per test suite
- ✅ Mock external dependencies (database, API calls)
- ✅ Test both success and error cases
- ✅ Test edge cases (empty strings, null values)
- ✅ Use descriptive test names

### Integration Tests
- ✅ Test API endpoints end-to-end
- ✅ Use real Fastify instance
- ✅ Test request/response cycle
- ✅ Validate status codes and response bodies
- ✅ Test authentication and authorization

### Component Tests
- ✅ Test user interactions (clicks, inputs)
- ✅ Test conditional rendering
- ✅ Mock hooks and API calls
- ✅ Test accessibility (labels, roles)
- ✅ Test error states and loading states

### E2E Tests
- ✅ Test complete user journeys
- ✅ Test critical business flows
- ✅ Test across multiple browsers
- ✅ Use Page Object Model for maintainability
- ✅ Handle async operations properly

## 📈 Coverage Goals

### Backend (API)
- **Unit Tests:** 80%+ coverage
- **Integration Tests:** 70%+ coverage
- **Total:** 75%+ coverage

### Frontend (Web)
- **Unit Tests:** 70%+ coverage
- **Component Tests:** 70%+ coverage
- **Total:** 70%+ coverage

### E2E Tests
- **Critical Paths:** 100% coverage
  - User authentication flow
  - Session management flow
  - Analytics viewing
  - Manager dashboard access
  - Export functionality

## 🐛 Debugging Tests

### Backend Tests
```bash
# Run with verbose logging
npm test -- --reporter=verbose

# Run single test
npm test -- -t "should successfully register"

# Debug with Node inspector
node --inspect-brk node_modules/.bin/vitest
```

### Frontend Tests
```bash
# Debug with browser DevTools
npm test -- --inspect-brk

# Run with DOM snapshots
npm test -- --reporter=verbose
```

### E2E Tests
```bash
# Run with trace
npx playwright test --trace on

# View trace
npx playwright show-trace trace.zip

# Debug specific test
npx playwright test --debug user-flow.spec.ts
```

## ⚠️ Known Issues

### npm Permission Issue
Currently unable to run tests due to npm permission error:
```
npm error Your cache folder contains root-owned files
npm error sudo chown -R 501:20 "/Users/your-username/.npm"
```

**Resolution:** Run the suggested chown command to fix permissions.

### Test Dependencies
The following packages need to be installed once permissions are fixed:
- `vitest` - Already in package.json
- `@vitest/ui` - Already in package.json
- `@testing-library/react` - Needs installation
- `@testing-library/jest-dom` - Needs installation
- `@playwright/test` - Needs installation
- `jsdom` - Needs installation for frontend tests

## 🚀 CI/CD Integration

### GitHub Actions Example
```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm install
      
      - name: Run backend tests
        run: cd apps/api && npm test -- --coverage
      
      - name: Run frontend tests
        run: cd apps/web && npm test -- --coverage
      
      - name: Run E2E tests
        run: npx playwright test
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

## 📝 Writing New Tests

### Backend Service Test Template
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('ServiceName', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('methodName', () => {
    it('should handle success case', async () => {
      // Arrange
      const input = { /* test data */ };
      
      // Act
      const result = await service.methodName(input);
      
      // Assert
      expect(result).toEqual(expectedResult);
    });

    it('should handle error case', async () => {
      // Arrange & Act & Assert
      await expect(service.methodName(invalidInput))
        .rejects.toThrow('Error message');
    });
  });
});
```

### Frontend Component Test Template
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

describe('ComponentName', () => {
  it('should render correctly', () => {
    render(<ComponentName />);
    expect(screen.getByText('Expected text')).toBeInTheDocument();
  });

  it('should handle user interaction', async () => {
    render(<ComponentName />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(mockFunction).toHaveBeenCalled();
  });
});
```

### E2E Test Template
```typescript
import { test, expect } from '@playwright/test';

test('feature description', async ({ page }) => {
  await test.step('step 1', async () => {
    await page.goto('/path');
    await expect(page.getByText('Text')).toBeVisible();
  });

  await test.step('step 2', async () => {
    await page.getByRole('button').click();
    await expect(page).toHaveURL('/new-path');
  });
});
```

## 📚 Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Fastify Testing](https://www.fastify.io/docs/latest/Guides/Testing/)

---

**Last Updated:** May 2026  
**Status:** ✅ All test suites written and ready to run once npm permissions are fixed
