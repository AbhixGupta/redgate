# API Documentation - RedGate Session Tracker v2.0

Complete REST API documentation for all 26 endpoints.

## 📋 Base URL

```
http://localhost:3001/api
```

## 🔐 Authentication

All endpoints (except registration and login) require JWT authentication.

**Header:**
```http
Authorization: Bearer <access_token>
```

**Token Expiry:**
- Access Token: 15 minutes
- Refresh Token: 7 days

---

## 📚 API Endpoints

### Authentication (5 endpoints)

#### 1. Register User
Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "name": "John Doe",
  "password": "securePassword123",
  "team": "Engineering" // optional
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "name": "John Doe",
    "team": "Engineering",
    "role": "user",
    "createdAt": "2026-05-05T10:30:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `400` - Username or email already exists
- `400` - Invalid input data

---

#### 2. Login
Authenticate user and get tokens.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "name": "John Doe",
    "team": "Engineering",
    "role": "user",
    "createdAt": "2026-05-05T10:30:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `401` - Invalid credentials

---

#### 3. Get Profile
Get current user's profile.

**Endpoint:** `GET /api/auth/profile`

**Headers:**
```http
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "name": "John Doe",
    "team": "Engineering",
    "role": "user",
    "createdAt": "2026-05-05T10:30:00.000Z"
  }
}
```

**Errors:**
- `401` - Unauthorized (invalid or expired token)

---

#### 4. Refresh Token
Get new access token using refresh token.

**Endpoint:** `POST /api/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `401` - Invalid refresh token

---

#### 5. Logout
Logout user (client-side token removal).

**Endpoint:** `POST /api/auth/logout`

**Response:** `200 OK`
```json
{
  "message": "Logged out successfully"
}
```

---

### Sessions (7 endpoints)

#### 6. Get My Sessions
Get current user's sessions with filters.

**Endpoint:** `GET /api/sessions/my`

**Query Parameters:**
- `status` (optional): `active` | `completed`
- `priority` (optional): `normal` | `escalated`
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `limit` (optional): Number (max 200, default 100)

**Example:**
```http
GET /api/sessions/my?status=completed&limit=50
```

**Response:** `200 OK`
```json
{
  "sessions": [
    {
      "id": 1,
      "userId": 1,
      "caseNumber": "CASE-12345",
      "accountName": "Acme Corp",
      "severity": "Sev 2",
      "priority": "normal",
      "status": "completed",
      "startTime": "2026-05-05T09:00:00.000Z",
      "startTimeIST": "05-May-2026 02:30 PM",
      "endTime": "2026-05-05T10:30:00.000Z",
      "endTimeIST": "05-May-2026 04:00 PM",
      "duration": 90,
      "callSummary": "Resolved database connection issue",
      "managerComment": null,
      "createdAt": "2026-05-05T09:00:00.000Z",
      "updatedAt": "2026-05-05T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

---

#### 7. Get Active Session
Get current user's active session.

**Endpoint:** `GET /api/sessions/active`

**Response:** `200 OK`
```json
{
  "session": {
    "id": 2,
    "userId": 1,
    "caseNumber": "CASE-67890",
    "accountName": "TechStart Inc",
    "severity": "Sev 3",
    "priority": "normal",
    "status": "active",
    "startTime": "2026-05-05T11:00:00.000Z",
    "startTimeIST": "05-May-2026 04:30 PM",
    "endTime": null,
    "endTimeIST": null,
    "duration": null,
    "callSummary": null,
    "managerComment": null,
    "createdAt": "2026-05-05T11:00:00.000Z",
    "updatedAt": null
  }
}
```

**If no active session:**
```json
{
  "session": null
}
```

---

#### 8. Start Session
Start a new session (auto-ends any active session).

**Endpoint:** `POST /api/sessions/start`

**Request Body:**
```json
{
  "caseNumber": "CASE-12345",
  "accountName": "Acme Corp",
  "severity": "Sev 2" // optional, default: "Sev 3"
}
```

**Response:** `200 OK`
```json
{
  "message": "Session started successfully",
  "session": {
    "id": 3,
    "userId": 1,
    "caseNumber": "CASE-12345",
    "accountName": "Acme Corp",
    "severity": "Sev 2",
    "priority": "normal",
    "status": "active",
    "startTime": "2026-05-05T12:00:00.000Z",
    "startTimeIST": "05-May-2026 05:30 PM",
    "endTime": null,
    "duration": null,
    "callSummary": null,
    "managerComment": null
  }
}
```

---

#### 9. End Session
End an active session.

**Endpoint:** `POST /api/sessions/:id/end`

**Response:** `200 OK`
```json
{
  "message": "Session ended successfully",
  "session": {
    "id": 3,
    "status": "completed",
    "endTime": "2026-05-05T13:00:00.000Z",
    "endTimeIST": "05-May-2026 06:30 PM",
    "duration": 60
  }
}
```

**Errors:**
- `404` - Session not found
- `403` - Not authorized to end this session

---

#### 10. Update Session
Update session details.

**Endpoint:** `PATCH /api/sessions/:id`

**Request Body:**
```json
{
  "callSummary": "Fixed database connection issue. Customer satisfied.",
  "priority": "escalated" // optional
}
```

**Response:** `200 OK`
```json
{
  "message": "Session updated successfully",
  "session": {
    "id": 3,
    "callSummary": "Fixed database connection issue. Customer satisfied.",
    "priority": "escalated",
    "updatedAt": "2026-05-05T13:05:00.000Z"
  }
}
```

---

#### 11. Escalate Session
Escalate session to manager.

**Endpoint:** `POST /api/sessions/:id/escalate`

**Response:** `200 OK`
```json
{
  "message": "Session escalated successfully",
  "session": {
    "id": 3,
    "priority": "escalated"
  }
}
```

---

#### 12. Delete Session
Delete a session.

**Endpoint:** `DELETE /api/sessions/:id`

**Response:** `200 OK`
```json
{
  "message": "Session deleted successfully"
}
```

**Errors:**
- `404` - Session not found
- `403` - Not authorized to delete this session

---

### Analytics (5 endpoints)

#### 13. Get My Analytics
Get current user's analytics.

**Endpoint:** `GET /api/analytics/my`

**Response:** `200 OK`
```json
{
  "analytics": {
    "today": {
      "sessionCount": 3,
      "totalMinutes": 150
    },
    "week": {
      "sessionCount": 15,
      "totalMinutes": 780
    },
    "month": {
      "sessionCount": 45,
      "totalMinutes": 2340
    },
    "averageDuration": 52,
    "topAccounts": [
      {
        "accountName": "Acme Corp",
        "sessionCount": 8,
        "totalMinutes": 420
      }
    ],
    "dailyBreakdown": [
      {
        "date": "2026-05-05",
        "sessionCount": 3,
        "totalMinutes": 150
      }
    ]
  }
}
```

---

#### 14. Get Team Analytics
Get team analytics (manager only).

**Endpoint:** `GET /api/analytics/team`

**Response:** `200 OK`
```json
{
  "analytics": {
    "activeSessions": 12,
    "escalatedCount": 3,
    "teamStats": [
      {
        "team": "Engineering",
        "sessionCount": 45,
        "totalMinutes": 2340,
        "averageDuration": 52,
        "memberCount": 5
      }
    ],
    "topPerformers": [
      {
        "userId": 2,
        "name": "John Doe",
        "team": "Engineering",
        "sessionCount": 30,
        "totalMinutes": 1560
      }
    ]
  }
}
```

**Errors:**
- `403` - Manager role required

---

#### 15. Get Severity Breakdown
Get sessions breakdown by severity.

**Endpoint:** `GET /api/analytics/severity`

**Response:** `200 OK`
```json
{
  "breakdown": [
    {
      "severity": "Sev 1",
      "sessionCount": 5,
      "totalMinutes": 180,
      "percentage": 11.1
    },
    {
      "severity": "Sev 2",
      "sessionCount": 12,
      "totalMinutes": 540,
      "percentage": 26.7
    }
  ]
}
```

---

#### 16. Get Priority Breakdown
Get sessions breakdown by priority.

**Endpoint:** `GET /api/analytics/priority`

**Response:** `200 OK`
```json
{
  "breakdown": [
    {
      "priority": "normal",
      "sessionCount": 40,
      "totalMinutes": 2080,
      "percentage": 88.9
    },
    {
      "priority": "escalated",
      "sessionCount": 5,
      "totalMinutes": 260,
      "percentage": 11.1
    }
  ]
}
```

---

#### 17. Get Recent Activity
Get recent session activity.

**Endpoint:** `GET /api/analytics/recent?limit=10`

**Query Parameters:**
- `limit` (optional): Number (max 50, default 10)

**Response:** `200 OK`
```json
{
  "activity": [
    {
      "id": 5,
      "userName": "John Doe",
      "caseNumber": "CASE-12345",
      "status": "completed",
      "startTime": "2026-05-05T12:00:00.000Z",
      "duration": 45
    }
  ],
  "count": 1
}
```

---

### Manager (6 endpoints)

All manager endpoints require `manager` role.

#### 18. Get Manager Dashboard
Get manager dashboard overview.

**Endpoint:** `GET /api/manager/dashboard`

**Response:** `200 OK`
```json
{
  "analytics": {
    "activeSessions": 12,
    "escalatedCount": 3,
    "teamStats": [...],
    "topPerformers": [...]
  },
  "recentActivity": [...]
}
```

---

#### 19. Get All Team Sessions
Get all team sessions with filters.

**Endpoint:** `GET /api/manager/sessions`

**Query Parameters:**
- `userId` (optional): Filter by user ID
- `status` (optional): `active` | `completed`
- `priority` (optional): `normal` | `escalated`
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `limit` (optional): Number (max 200, default 100)

**Response:** `200 OK`
```json
{
  "sessions": [
    {
      "id": 1,
      "userId": 2,
      "userName": "John Doe",
      "userTeam": "Engineering",
      "caseNumber": "CASE-12345",
      "accountName": "Acme Corp",
      "severity": "Sev 2",
      "priority": "normal",
      "status": "completed",
      "startTime": "2026-05-05T09:00:00.000Z",
      "endTime": "2026-05-05T10:30:00.000Z",
      "duration": 90,
      "callSummary": "...",
      "managerComment": "Great job!"
    }
  ],
  "count": 1
}
```

---

#### 20. Get Active Sessions
Get all currently active sessions.

**Endpoint:** `GET /api/manager/active-sessions`

**Response:** `200 OK`
```json
{
  "sessions": [...],
  "count": 12
}
```

---

#### 21. Get Escalated Sessions
Get all escalated sessions.

**Endpoint:** `GET /api/manager/escalated-sessions`

**Response:** `200 OK`
```json
{
  "sessions": [...],
  "count": 3
}
```

---

#### 22. Add Manager Comment
Add comment to any session.

**Endpoint:** `POST /api/manager/:id/comment`

**Request Body:**
```json
{
  "comment": "Great work on resolving this complex issue!"
}
```

**Response:** `200 OK`
```json
{
  "message": "Manager comment added successfully",
  "session": {
    "id": 1,
    "managerComment": "Great work on resolving this complex issue!"
  }
}
```

---

#### 23. Get Manager Stats
Get comprehensive statistics.

**Endpoint:** `GET /api/manager/stats`

**Response:** `200 OK`
```json
{
  "teamAnalytics": {...},
  "severityBreakdown": [...],
  "priorityBreakdown": [...]
}
```

---

### Exports (3 endpoints)

#### 24. Export Sessions to CSV
Export sessions to CSV file.

**Endpoint:** `GET /api/exports/sessions/csv`

**Query Parameters:** Same as `/api/sessions/my` or `/api/manager/sessions`

**Response:** `200 OK`
- Content-Type: `text/csv`
- Content-Disposition: `attachment; filename="sessions_export_2026-05-05.csv"`

**CSV Format:**
```csv
ID,User,Team,Case Number,Account,Severity,Priority,Start Time,End Time,Duration (min),Status,Call Summary,Manager Comment
1,John Doe,Engineering,CASE-12345,Acme Corp,Sev 2,normal,05-May-2026 02:30 PM,05-May-2026 04:00 PM,90,completed,"Resolved issue","Great job"
```

---

#### 25. Export Sessions to Excel
Export sessions to Excel file.

**Endpoint:** `GET /api/exports/sessions/excel`

**Query Parameters:** Same as CSV export

**Response:** `200 OK`
- Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- Content-Disposition: `attachment; filename="sessions_export_2026-05-05.xlsx"`

**Errors:**
- `501` - ExcelJS package not installed

---

#### 26. Export Analytics to PDF
Export analytics report to PDF.

**Endpoint:** `GET /api/exports/analytics/pdf`

**Response:** `200 OK`
- Content-Type: `application/pdf`
- Content-Disposition: `attachment; filename="analytics_export_2026-05-05.pdf"`

**Errors:**
- `501` - PDFKit package not installed

---

## 🔒 Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |
| 501 | Not Implemented - Optional package missing |

## 📊 Rate Limiting

- **Limit:** 100 requests per minute per IP
- **Header:** `X-RateLimit-Remaining`

## 🔐 Security Notes

1. **Passwords:** Hashed with bcrypt (10 rounds)
2. **JWT Secret:** Minimum 32 characters
3. **CORS:** Configure `ALLOWED_ORIGINS` environment variable
4. **HTTPS:** Required in production
5. **Tokens:** Store securely (httpOnly cookies recommended)

## 📝 Examples

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","name":"Test User","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"password123"}'
```

**Start Session:**
```bash
curl -X POST http://localhost:3001/api/sessions/start \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"caseNumber":"CASE-123","accountName":"Acme Corp"}'
```

### Using JavaScript (Fetch)

```javascript
// Login
const response = await fetch('http://localhost:3001/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'test',
    password: 'password123'
  })
});

const { token, user } = await response.json();

// Start Session
const sessionResponse = await fetch('http://localhost:3001/api/sessions/start', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    caseNumber: 'CASE-123',
    accountName: 'Acme Corp'
  })
});
```

---

**Last Updated:** May 2026  
**Version:** 2.0.0  
**Total Endpoints:** 26
