# RedGate Session Tracker v2.0 - Node.js Edition

Modern, high-performance session tracking application built with Node.js, TypeScript, Next.js, and Fastify.

## 🚀 Tech Stack

### Backend
- **Fastify** - High-performance web framework (2-3x faster than Express)
- **TypeScript** - Type-safe development
- **Drizzle ORM** - Type-safe database queries
- **PostgreSQL** - Production-ready database
- **JWT** - Stateless authentication
- **bcrypt** - Password hashing (Flask-compatible)

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Beautiful, accessible components
- **Zustand** - Lightweight state management
- **React Query** - Server state management

### Tooling
- **pnpm** - Fast, efficient package manager
- **Vitest** - Unit testing
- **Playwright** - E2E testing
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 📁 Project Structure

```
nodejs/
├── apps/
│   ├── api/              # Fastify backend
│   │   ├── src/
│   │   │   ├── db/       # Database schema & migrations
│   │   │   ├── routes/   # API endpoints
│   │   │   ├── services/ # Business logic
│   │   │   └── utils/    # Helper functions
│   │   └── package.json
│   └── web/              # Next.js frontend
│       ├── app/          # App Router pages
│       ├── components/   # React components
│       └── lib/          # Utilities
├── packages/
│   └── shared-types/     # Shared TypeScript types
├── scripts/              # Utility scripts
├── docker/               # Docker configuration
└── docs/                 # Documentation
```

## 🏗️ Development Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- pnpm 8+ (or npm if pnpm not available)

### Installation

1. **Install dependencies:**
```bash
cd nodejs
npm install  # or pnpm install
```

2. **Setup environment variables:**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. **Setup database:**
```bash
# Create PostgreSQL database
createdb sessions

# Run migrations (from apps/api)
cd apps/api
npm run migrate:generate
npm run migrate:run
```

4. **Start development servers:**
```bash
# From nodejs/ root
npm run dev

# Or start individually:
# Terminal 1 - API
cd apps/api && npm run dev

# Terminal 2 - Web
cd apps/web && npm run dev
```

5. **Access the application:**
- Frontend: http://localhost:3000
- API: http://localhost:3001
- API Health: http://localhost:3001/health

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start all apps in development mode
npm run build        # Build all apps for production
npm run start        # Start production servers

# Testing
npm run test         # Run all tests
npm run lint         # Lint all code
npm run type-check   # TypeScript type checking

# Database
npm run migrate:generate  # Generate new migration
npm run migrate:run       # Run pending migrations
npm run seed              # Seed development data

# Utilities
npm run clean        # Clean all build artifacts
```

## 📊 Features

### Core Features (from Flask version)
- ✅ User authentication (register, login, JWT)
- ✅ Session tracking (start, end, duration calculation)
- ✅ User dashboard
- ✅ Manager dashboard
- ✅ Analytics & reporting
- ✅ CSV/Excel/PDF exports
- ✅ Dark mode support
- ✅ Responsive design

### New Features (Node.js version)
- 🚀 2-3x faster API response times
- 🔒 Type-safe development (TypeScript)
- 📦 Modern React with Server Components
- ⚡ Optimized data fetching with React Query
- 🎨 Material Design 3 UI components
- 🧪 Comprehensive test coverage
- 🐳 Docker support
- 📱 Mobile-ready responsive design

## 🗄️ Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email
- `name` - Display name
- `password` - bcrypt hashed password
- `team` - Team affiliation
- `role` - 'user' or 'manager'
- `created_at` - Registration timestamp

### Sessions Table
- `id` - Primary key
- `user_id` - Foreign key to users
- `case_number` - Case identifier
- `account_name` - Customer/account name
- `severity` - FTS | Sev 1-4
- `start_time` - Session start (UTC)
- `end_time` - Session end (UTC)
- `duration` - Duration in minutes
- `call_summary` - User notes
- `manager_comment` - Manager feedback
- `status` - 'active' or 'completed'
- `priority` - 'normal' or 'escalated'
- `created_at`, `updated_at` - Timestamps

## 🔐 Authentication

JWT-based authentication with access and refresh tokens:
- **Access Token**: 15 minutes (short-lived)
- **Refresh Token**: 7 days (long-lived)
- Tokens stored in httpOnly cookies (secure)
- Password hashing compatible with Flask's Werkzeug

## 🚢 Deployment

### Docker
```bash
docker-compose up -d
```

### Environment Variables
See `.env.example` for all required environment variables.

## 📈 Performance

- API response time: < 100ms (p95)
- Page load time: < 2s (p95)
- Lighthouse score: > 90
- Test coverage: 80%+ backend, 70%+ frontend

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:coverage
```

## 📝 Migration from Flask

See `scripts/migrate-data.ts` for migrating data from the Flask version to Node.js.

```bash
npm run tsx scripts/migrate-data.ts
```

## 👥 Team

Built with ❤️ by the RedGate Team

## 📄 License

MIT
