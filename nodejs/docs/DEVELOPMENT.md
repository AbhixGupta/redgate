# Development Guide - RedGate Session Tracker v2.0

## Table of Contents

1. [Getting Started](#getting-started)
2. [Prerequisites](#prerequisites)
3. [Local Setup](#local-setup)
4. [Project Structure](#project-structure)
5. [Development Workflow](#development-workflow)
6. [Coding Standards](#coding-standards)
7. [Testing](#testing)
8. [Database Operations](#database-operations)
9. [API Development](#api-development)
10. [Frontend Development](#frontend-development)
11. [Debugging](#debugging)
12. [Common Tasks](#common-tasks)
13. [Troubleshooting](#troubleshooting)
14. [Contributing](#contributing)

---

## Getting Started

### Quick Start (5 minutes)

```bash
# 1. Clone and navigate
cd nodejs/

# 2. Install dependencies
pnpm install

# 3. Setup environment
cp .env.example .env
# Edit .env with your database credentials

# 4. Setup database
pnpm db:migrate
pnpm db:seed

# 5. Start development servers
pnpm dev

# API: http://localhost:3001
# Web: http://localhost:3000
```

---

## Prerequisites

### Required Software

| Software | Minimum Version | Recommended | Purpose |
|----------|----------------|-------------|---------|
| **Node.js** | 20.0.0 | 20.x LTS | Runtime |
| **pnpm** | 8.0.0 | Latest | Package manager |
| **PostgreSQL** | 14.0 | 15.x | Database |
| **Git** | 2.30 | Latest | Version control |
| **Docker** | 20.10 | Latest | Containerization (optional) |

### Installation

**Node.js (via nvm):**
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20
```

**pnpm:**
```bash
npm install -g pnpm
```

**PostgreSQL:**
```bash
# macOS
brew install postgresql@15
brew services start postgresql@15

# Ubuntu/Debian
sudo apt install postgresql-15
sudo systemctl start postgresql

# Windows
# Download from https://www.postgresql.org/download/windows/
```

**Docker (optional):**
```bash
# macOS/Windows: Download Docker Desktop
# https://www.docker.com/products/docker-desktop/

# Linux
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

### Verify Installation

```bash
node --version    # v20.x.x
pnpm --version    # 8.x.x
psql --version    # PostgreSQL 15.x
git --version     # git version 2.x
```

---

## Local Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd redgate/nodejs
```

### 2. Install Dependencies

```bash
# Install all workspace dependencies
pnpm install

# This installs:
# - Root dependencies
# - apps/api dependencies
# - apps/web dependencies
# - packages/* dependencies
```

### 3. Database Setup

**Option A: Local PostgreSQL**

```bash
# Create database
psql -U postgres
CREATE DATABASE redgate_sessions;
CREATE USER redgate WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE redgate_sessions TO redgate;
\q

# Configure .env
DATABASE_URL="postgresql://redgate:your_password@localhost:5432/redgate_sessions"
```

**Option B: Docker PostgreSQL**

```bash
# Start PostgreSQL in Docker
docker run --name redgate-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=redgate_sessions \
  -p 5432:5432 \
  -d postgres:15-alpine

# Configure .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/redgate_sessions"
```

### 4. Environment Configuration

```bash
cp .env.example .env
```

Edit `.env`:

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/redgate_sessions"

# JWT
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-token-secret-min-32-chars"

# Server
API_PORT=3001
API_HOST=0.0.0.0
NODE_ENV=development

# Frontend
NEXT_PUBLIC_API_URL="http://localhost:3001"

# CORS
ALLOWED_ORIGINS="http://localhost:3000,http://localhost:3001"
```

### 5. Run Migrations & Seed

```bash
# Run database migrations
pnpm db:migrate

# Seed development data (optional)
pnpm db:seed

# Sample users created:
# - admin / password (manager)
# - john / password (user)
# - jane / password (user)
```

### 6. Start Development Servers

```bash
# Start both API and Web in parallel
pnpm dev

# Or start individually:
pnpm --filter @redgate/api dev      # API only
pnpm --filter @redgate/web dev      # Web only
```

**Access Points:**
- Frontend: http://localhost:3000
- API: http://localhost:3001
- API Docs: http://localhost:3001/documentation (if enabled)

---

## Project Structure

```
nodejs/
├── apps/
│   ├── api/                         # Backend (Fastify + TypeScript)
│   │   ├── src/
│   │   │   ├── index.ts             # Entry point
│   │   │   ├── app.ts               # Fastify app configuration
│   │   │   ├── routes/              # API route handlers
│   │   │   │   ├── auth.routes.ts   # Auth endpoints
│   │   │   │   ├── sessions.routes.ts
│   │   │   │   ├── analytics.routes.ts
│   │   │   │   ├── manager.routes.ts
│   │   │   │   └── exports.routes.ts
│   │   │   ├── services/            # Business logic layer
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── session.service.ts
│   │   │   │   ├── analytics.service.ts
│   │   │   │   └── export.service.ts
│   │   │   ├── db/                  # Database layer
│   │   │   │   ├── schema.ts        # Drizzle schema definitions
│   │   │   │   ├── index.ts         # Database connection
│   │   │   │   └── migrations/      # Auto-generated migrations
│   │   │   ├── plugins/             # Fastify plugins
│   │   │   │   ├── auth.plugin.ts   # JWT authentication
│   │   │   │   ├── db.plugin.ts     # Database plugin
│   │   │   │   └── cors.plugin.ts   # CORS configuration
│   │   │   ├── middleware/          # Custom middleware
│   │   │   │   └── auth.middleware.ts
│   │   │   ├── utils/               # Utility functions
│   │   │   │   ├── password.util.ts # Password hashing
│   │   │   │   ├── jwt.util.ts      # JWT utilities
│   │   │   │   └── timezone.util.ts # Timezone conversion
│   │   │   └── types/               # Type definitions
│   │   │       ├── user.types.ts
│   │   │       └── session.types.ts
│   │   ├── test/                    # Tests
│   │   │   ├── setup.ts             # Test setup
│   │   │   ├── unit/                # Unit tests
│   │   │   └── integration/         # Integration tests
│   │   ├── drizzle.config.ts        # Drizzle configuration
│   │   ├── tsconfig.json            # TypeScript config
│   │   └── package.json
│   │
│   └── web/                         # Frontend (Next.js 14 + TypeScript)
│       ├── app/                     # Next.js App Router
│       │   ├── (auth)/              # Auth route group (no layout)
│       │   │   ├── login/
│       │   │   │   └── page.tsx     # Login page
│       │   │   └── register/
│       │   │       └── page.tsx     # Registration page
│       │   ├── (dashboard)/         # Dashboard route group (with layout)
│       │   │   ├── layout.tsx       # Dashboard layout
│       │   │   ├── page.tsx         # User dashboard
│       │   │   ├── sessions/
│       │   │   │   └── page.tsx     # Sessions list
│       │   │   ├── analytics/
│       │   │   │   └── page.tsx     # Analytics dashboard
│       │   │   └── manager/
│       │   │       └── page.tsx     # Manager dashboard
│       │   ├── layout.tsx           # Root layout
│       │   ├── globals.css          # Global styles
│       │   └── providers.tsx        # App providers
│       ├── components/              # React components
│       │   ├── ui/                  # shadcn/ui base components
│       │   │   ├── button.tsx
│       │   │   ├── card.tsx
│       │   │   ├── input.tsx
│       │   │   └── ...
│       │   ├── layout/              # Layout components
│       │   │   ├── Navigation.tsx
│       │   │   ├── Header.tsx
│       │   │   └── ThemeToggle.tsx
│       │   ├── dashboard/           # Dashboard components
│       │   │   ├── ActiveSession.tsx
│       │   │   ├── StartSessionForm.tsx
│       │   │   └── RecentSessions.tsx
│       │   ├── sessions/            # Session components
│       │   │   ├── SessionsTable.tsx
│       │   │   └── SessionEditModal.tsx
│       │   ├── analytics/           # Analytics components
│       │   │   ├── StatsCards.tsx
│       │   │   └── TopAccounts.tsx
│       │   └── manager/             # Manager components
│       │       ├── TeamStats.tsx
│       │       └── AllSessionsTable.tsx
│       ├── lib/                     # Utility libraries
│       │   ├── api-client.ts        # API client wrapper
│       │   ├── auth.ts              # Auth helpers
│       │   └── utils.ts             # General utilities
│       ├── hooks/                   # Custom React hooks
│       │   ├── useAuth.ts           # Authentication hook
│       │   ├── useSessions.ts       # Sessions data hook
│       │   └── useAnalytics.ts      # Analytics hook
│       ├── stores/                  # Zustand stores
│       │   ├── auth-store.ts        # Auth state
│       │   └── ui-store.ts          # UI state
│       ├── types/                   # TypeScript types
│       │   └── index.ts
│       ├── test/                    # Tests
│       │   ├── setup.ts
│       │   ├── hooks/
│       │   └── components/
│       ├── next.config.mjs          # Next.js config
│       ├── tailwind.config.ts       # Tailwind config
│       ├── tsconfig.json            # TypeScript config
│       └── package.json
│
├── packages/                        # Shared packages
│   ├── shared-types/                # Shared TypeScript types
│   │   ├── src/
│   │   │   ├── user.types.ts
│   │   │   ├── session.types.ts
│   │   │   └── index.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   └── ui-config/                   # Shared UI configuration
│       ├── tailwind.config.ts
│       └── package.json
│
├── scripts/                         # Utility scripts
│   ├── migrate-data.ts              # Flask → Node.js migration
│   ├── create-manager.ts            # Promote user to manager
│   └── seed-dev.ts                  # Seed development data
│
├── docker/                          # Docker configuration
│   ├── Dockerfile.api               # API Dockerfile
│   ├── Dockerfile.web               # Web Dockerfile
│   └── docker-compose.yml           # Full stack orchestration
│
├── k8s/                             # Kubernetes manifests
│   └── deployment.yaml              # Complete K8s config
│
├── docs/                            # Documentation
│   ├── ARCHITECTURE.md              # System architecture
│   ├── API.md                       # API documentation
│   ├── DEPLOYMENT.md                # Deployment guide
│   ├── TESTING.md                   # Testing guide
│   └── DEVELOPMENT.md               # This file
│
├── e2e/                             # End-to-end tests
│   ├── user-flow.spec.ts
│   └── manager-flow.spec.ts
│
├── .github/                         # GitHub Actions
│   └── workflows/
│       └── ci.yml                   # CI/CD pipeline
│
├── pnpm-workspace.yaml              # pnpm workspace config
├── tsconfig.base.json               # Base TypeScript config
├── .env.example                     # Environment template
├── .eslintrc.js                     # ESLint config
├── .prettierrc                      # Prettier config
├── .gitignore
├── package.json                     # Root package.json
└── README.md
```

---

## Development Workflow

### Daily Workflow

```bash
# 1. Pull latest changes
git pull origin feature/nodejs-modernization

# 2. Install any new dependencies
pnpm install

# 3. Run migrations (if any)
pnpm db:migrate

# 4. Start dev servers
pnpm dev

# 5. Make changes and test
pnpm test

# 6. Lint and format
pnpm lint
pnpm format

# 7. Commit changes
git add .
git commit -m "feat: add feature description"
git push
```

### Branch Strategy

- **main**: Stable production code (Flask version)
- **feature/modern-ui-enhancement**: Modern UI Flask version
- **feature/nodejs-modernization**: Node.js rewrite (current)
- **feature/your-feature**: Your feature branch

```bash
# Create feature branch
git checkout -b feature/add-notifications feature/nodejs-modernization

# Make changes...

# Push and create PR
git push -u origin feature/add-notifications
```

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**
```bash
git commit -m "feat(api): add session export to PDF"
git commit -m "fix(web): resolve dark mode toggle issue"
git commit -m "docs: update API documentation"
```

---

## Coding Standards

### TypeScript

**Style Guide:**
- Use TypeScript strict mode
- Prefer interfaces over types for objects
- Use explicit return types for functions
- Avoid `any` (use `unknown` if needed)
- Use const assertions where appropriate

**Example:**
```typescript
// ✅ Good
interface User {
  id: number;
  username: string;
  email: string;
}

async function getUser(id: number): Promise<User> {
  const user = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!user) throw new Error('User not found');
  return user;
}

// ❌ Bad
function getUser(id): any {
  return db.query.users.findFirst({ where: eq(users.id, id) });
}
```

### Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Files | kebab-case | `user-profile.tsx` |
| Components | PascalCase | `UserProfile` |
| Functions | camelCase | `getUserById` |
| Constants | UPPER_SNAKE_CASE | `API_BASE_URL` |
| Types/Interfaces | PascalCase | `UserSession` |
| Database columns | snake_case | `created_at` |
| JSON keys | camelCase | `createdAt` |

### File Organization

**Backend (API):**
```typescript
// 1. Imports (external first, then internal)
import { FastifyReply, FastifyRequest } from 'fastify';
import { authService } from '../services/auth.service';

// 2. Types/Interfaces
interface LoginRequest {
  username: string;
  password: string;
}

// 3. Route handlers
export async function login(request: FastifyRequest, reply: FastifyReply) {
  // Implementation
}

// 4. Exports
export const authRoutes = { login, register, profile };
```

**Frontend (Web):**
```typescript
// 1. React imports
import { useState, useEffect } from 'react';

// 2. External library imports
import { useQuery } from '@tanstack/react-query';

// 3. Internal imports
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

// 4. Types
interface Props {
  userId: number;
}

// 5. Component
export function UserProfile({ userId }: Props) {
  // Implementation
}
```

### ESLint Configuration

```javascript
// .eslintrc.js
module.exports = {
  extends: [
    'next/core-web-vitals',
    'plugin:@typescript-eslint/recommended',
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': 'error',
    '@typescript-eslint/no-explicit-any': 'warn',
    'prefer-const': 'error',
  },
};
```

### Prettier Configuration

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

---

## Testing

See [TESTING.md](./TESTING.md) for comprehensive testing guide.

### Quick Reference

**Run All Tests:**
```bash
pnpm test                    # All tests
pnpm test:api               # Backend tests only
pnpm test:web               # Frontend tests only
pnpm test:e2e               # E2E tests only
```

**Run with Coverage:**
```bash
pnpm test:coverage          # All tests with coverage
pnpm test:api:coverage      # Backend coverage only
```

**Watch Mode:**
```bash
pnpm test:watch             # Auto-rerun on changes
```

**Writing Tests:**

```typescript
// Backend unit test
import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '../utils/password.util';

describe('Password Utility', () => {
  it('should hash password correctly', async () => {
    const password = 'test123';
    const hash = await hashPassword(password);
    expect(hash).toBeDefined();
    expect(hash).not.toBe(password);
  });
});

// Frontend component test
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { LoginPage } from './LoginPage';

describe('LoginPage', () => {
  it('renders login form', () => {
    render(<LoginPage />);
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
  });
});
```

---

## Database Operations

### Migrations

**Generate Migration:**
```bash
# After changing schema.ts
pnpm db:generate

# This creates a new migration file in apps/api/src/db/migrations/
```

**Run Migrations:**
```bash
pnpm db:migrate

# Applies all pending migrations
```

**Drop Database (Dev Only):**
```bash
pnpm db:drop

# ⚠️ WARNING: Deletes all data!
```

### Drizzle Studio

```bash
pnpm db:studio

# Opens Drizzle Studio at http://localhost:4983
# Visual database browser and editor
```

### Manual Database Access

```bash
# Connect to database
psql -U postgres -d redgate_sessions

# Useful queries
\dt                          # List tables
\d users                     # Describe users table
SELECT * FROM users;         # Query users
SELECT COUNT(*) FROM sessions;
```

### Seeding Data

```bash
# Seed development data
pnpm db:seed

# Custom seed script
pnpm tsx scripts/seed-dev.ts
```

---

## API Development

### Creating a New Endpoint

**1. Define Route Handler** (`apps/api/src/routes/example.routes.ts`):

```typescript
import { FastifyReply, FastifyRequest } from 'fastify';
import { exampleService } from '../services/example.service';

interface GetExampleRequest {
  Params: {
    id: string;
  };
}

export async function getExample(
  request: FastifyRequest<GetExampleRequest>,
  reply: FastifyReply
) {
  const { id } = request.params;
  const data = await exampleService.getById(parseInt(id));
  
  if (!data) {
    return reply.code(404).send({ error: 'Not found' });
  }
  
  return reply.send({ data });
}

export async function exampleRoutes(fastify) {
  fastify.get('/example/:id', {
    onRequest: [fastify.authenticate],
    handler: getExample,
  });
}
```

**2. Create Service** (`apps/api/src/services/example.service.ts`):

```typescript
import { db } from '../db';
import { examples } from '../db/schema';
import { eq } from 'drizzle-orm';

export const exampleService = {
  async getById(id: number) {
    const result = await db.query.examples.findFirst({
      where: eq(examples.id, id),
    });
    return result;
  },
};
```

**3. Register Route** (`apps/api/src/app.ts`):

```typescript
import { exampleRoutes } from './routes/example.routes';

// In app configuration
app.register(exampleRoutes, { prefix: '/api' });
```

**4. Add Tests** (`apps/api/test/integration/example.routes.test.ts`):

```typescript
import { describe, it, expect } from 'vitest';
import { build } from '../helper';

describe('Example Routes', () => {
  it('GET /api/example/:id returns example', async () => {
    const app = await build();
    const response = await app.inject({
      method: 'GET',
      url: '/api/example/1',
      headers: {
        authorization: 'Bearer ' + validToken,
      },
    });
    
    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveProperty('data');
  });
});
```

### API Documentation

Update `docs/API.md` with:
- Endpoint description
- Request/response examples
- Error codes
- Usage examples

---

## Frontend Development

### Creating a New Page

**1. Create Page Component** (`apps/web/app/(dashboard)/example/page.tsx`):

```typescript
'use client';

import { useExample } from '@/hooks/useExample';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ExamplePage() {
  const { data, isLoading } = useExample();
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Example</h1>
      <Card>
        <pre>{JSON.stringify(data, null, 2)}</pre>
      </Card>
    </div>
  );
}
```

**2. Create Custom Hook** (`apps/web/hooks/useExample.ts`):

```typescript
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function useExample() {
  return useQuery({
    queryKey: ['example'],
    queryFn: async () => {
      const response = await apiClient.get('/api/example');
      return response.data;
    },
  });
}
```

**3. Create Reusable Component** (`apps/web/components/example/ExampleCard.tsx`):

```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  title: string;
  value: string;
}

export function ExampleCard({ title, value }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
```

### Adding shadcn/ui Components

```bash
# List available components
pnpm dlx shadcn-ui@latest add

# Add specific component
pnpm dlx shadcn-ui@latest add dialog
pnpm dlx shadcn-ui@latest add dropdown-menu
```

### Styling Guidelines

**Use Tailwind CSS:**
```tsx
// ✅ Good
<div className="flex items-center gap-4 p-6 bg-white dark:bg-gray-800">
  <Button variant="primary" size="lg">Click Me</Button>
</div>

// ❌ Bad (inline styles)
<div style={{ display: 'flex', padding: '24px' }}>
  <button style={{ backgroundColor: 'blue' }}>Click Me</button>
</div>
```

**Dark Mode:**
```tsx
// Use dark: prefix for dark mode styles
<div className="bg-white text-black dark:bg-gray-900 dark:text-white">
  Content
</div>
```

---

## Debugging

### Backend Debugging

**VS Code Configuration** (`.vscode/launch.json`):

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug API",
      "runtimeExecutable": "pnpm",
      "runtimeArgs": ["--filter", "@redgate/api", "dev"],
      "skipFiles": ["<node_internals>/**"],
      "console": "integratedTerminal"
    }
  ]
}
```

**Console Logging:**
```typescript
// Development only
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', { userId, sessionId });
}

// Production-safe (use logger)
fastify.log.info({ userId, sessionId }, 'Session started');
```

### Frontend Debugging

**React DevTools:**
- Install React DevTools browser extension
- Inspect component tree, props, state

**TanStack Query DevTools:**
```tsx
// Already included in providers
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

<ReactQueryDevtools initialIsOpen={false} />
```

**Console Debugging:**
```typescript
// Debug API calls
console.log('API Request:', { url, method, data });
console.log('API Response:', response);

// Debug state
console.log('Auth State:', useAuthStore.getState());
```

### Database Debugging

**Enable Query Logging:**
```typescript
// apps/api/src/db/index.ts
export const db = drizzle(client, {
  schema,
  logger: process.env.NODE_ENV === 'development',
});
```

**Inspect Queries:**
```bash
# PostgreSQL logs
tail -f /usr/local/var/postgres/server.log

# Or enable in PostgreSQL config
# log_statement = 'all'
```

---

## Common Tasks

### Add a New Database Table

```typescript
// 1. Define schema (apps/api/src/db/schema.ts)
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  message: text('message').notNull(),
  read: boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. Generate migration
pnpm db:generate

// 3. Run migration
pnpm db:migrate

// 4. Create service (apps/api/src/services/notification.service.ts)
export const notificationService = {
  async create(userId: number, message: string) {
    return db.insert(notifications).values({ userId, message });
  },
};
```

### Add Environment Variable

```bash
# 1. Add to .env
NEW_VARIABLE=value

# 2. Add to .env.example (for documentation)
NEW_VARIABLE=example_value

# 3. Update type definitions (apps/api/src/types/env.d.ts)
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEW_VARIABLE: string;
    }
  }
}

# 4. Use in code
const value = process.env.NEW_VARIABLE;
```

### Update Dependencies

```bash
# Check outdated packages
pnpm outdated

# Update all dependencies
pnpm update

# Update specific package
pnpm update package-name

# Update to latest (including major versions)
pnpm update --latest
```

### Create Database Backup

```bash
# Manual backup
pg_dump -U postgres redgate_sessions > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U postgres redgate_sessions < backup_20260505.sql

# Docker backup
docker exec redgate-postgres pg_dump -U postgres redgate_sessions > backup.sql
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :3000  # Frontend
lsof -i :3001  # API

# Kill process
kill -9 <PID>

# Or use different port
API_PORT=3002 pnpm --filter @redgate/api dev
```

### Database Connection Issues

```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Check connection string
psql "postgresql://postgres:postgres@localhost:5432/redgate_sessions"

# Reset database
pnpm db:drop
pnpm db:migrate
pnpm db:seed
```

### Module Not Found Errors

```bash
# Clear pnpm cache
pnpm store prune

# Reinstall dependencies
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install

# Rebuild
pnpm clean
pnpm build
```

### TypeScript Errors

```bash
# Check types
pnpm tsc --noEmit

# Clear TypeScript cache
rm -rf apps/*/tsconfig.tsbuildinfo

# Restart TypeScript server (VS Code)
Cmd+Shift+P → "TypeScript: Restart TS Server"
```

### Test Failures

```bash
# Run single test file
pnpm test apps/api/test/unit/auth.service.test.ts

# Run with verbose output
pnpm test --reporter=verbose

# Update snapshots (if using snapshot testing)
pnpm test -u
```

### Docker Issues

```bash
# Clear Docker cache
docker system prune -a

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

---

## Contributing

### Before Starting

1. Check existing issues/PRs to avoid duplicates
2. Discuss major changes in an issue first
3. Follow the coding standards
4. Write tests for new features
5. Update documentation

### Pull Request Process

1. **Create Feature Branch:**
   ```bash
   git checkout -b feature/your-feature-name feature/nodejs-modernization
   ```

2. **Make Changes:**
   - Write code
   - Add tests
   - Update documentation

3. **Test Locally:**
   ```bash
   pnpm lint
   pnpm test
   pnpm build
   ```

4. **Commit:**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

5. **Push and Create PR:**
   ```bash
   git push -u origin feature/your-feature-name
   ```

6. **PR Checklist:**
   - [ ] Tests pass
   - [ ] No TypeScript errors
   - [ ] Documentation updated
   - [ ] CHANGELOG updated (if applicable)
   - [ ] Follows coding standards

### Code Review Guidelines

**As a Reviewer:**
- Be respectful and constructive
- Focus on code quality, not personal preferences
- Suggest improvements, don't demand changes
- Approve when satisfied

**As an Author:**
- Respond to all comments
- Make requested changes or explain why not
- Keep PRs small and focused
- Be open to feedback

---

## Resources

### Official Documentation

- **Fastify**: https://www.fastify.io/docs/latest/
- **Next.js**: https://nextjs.org/docs
- **Drizzle ORM**: https://orm.drizzle.team/docs/overview
- **TanStack Query**: https://tanstack.com/query/latest/docs/react/overview
- **Tailwind CSS**: https://tailwindcss.com/docs
- **shadcn/ui**: https://ui.shadcn.com/docs

### Learning Resources

- **TypeScript Handbook**: https://www.typescriptlang.org/docs/handbook/intro.html
- **React Best Practices**: https://react.dev/learn
- **PostgreSQL Tutorial**: https://www.postgresqltutorial.com/

### Community

- **GitHub Discussions**: (repository discussions)
- **Slack/Discord**: (team communication channel)

---

## FAQ

**Q: How do I reset my local development environment?**
```bash
pnpm db:drop && pnpm db:migrate && pnpm db:seed
```

**Q: How do I add a new API endpoint?**
See [API Development](#api-development) section.

**Q: How do I add a new page to the frontend?**
See [Frontend Development](#frontend-development) section.

**Q: Where do I put shared types?**
In `packages/shared-types/src/` for types used by both API and Web.

**Q: How do I run only API tests?**
```bash
pnpm test:api
```

**Q: How do I enable hot reload for the API?**
Hot reload is enabled by default with `tsx watch`.

**Q: How do I deploy to production?**
See [DEPLOYMENT.md](./DEPLOYMENT.md).

---

**Happy Coding! 🚀**

**Last Updated:** May 2026  
**Version:** 2.0.0  
**Maintainer:** RedGate Team
