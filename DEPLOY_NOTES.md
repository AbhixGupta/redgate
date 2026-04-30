# CRITICAL - Deployment Steps

## ⚠️ BREAKING CHANGES - Follow These Steps Exactly ⚠️

### Step 1: Run Migration First
```bash
POD=$(oc get pods -n session-tracker-prod -l app=session-tracker -o name | head -1 | cut -d'/' -f2)
oc exec -n session-tracker-prod $POD -- python migrate_database.py
```

### Step 2: Verify Migration
```bash
oc exec -n session-tracker-prod $POD -- python -c "
import psycopg2, os
conn = psycopg2.connect(host=os.environ['DATABASE_HOST'], database=os.environ['DATABASE_NAME'], user=os.environ['DATABASE_USER'], password=os.environ['DATABASE_PASSWORD'])
cursor = conn.cursor()
cursor.execute(\"SELECT column_name FROM information_schema.columns WHERE table_name='users'\")
print('Users columns:', [r[0] for r in cursor.fetchall()])
cursor.execute(\"SELECT column_name FROM information_schema.columns WHERE table_name='sessions'\")
print('Sessions columns:', [r[0] for r in cursor.fetchall()])
conn.close()
"
```

### Step 3: Deploy New Code
```bash
oc start-build session-tracker --from-dir=. -n session-tracker-prod --follow
oc rollout restart deployment/session-tracker -n session-tracker-prod
```

### Step 4: Test
- Login with username (not email)
- Create session with severity
- Verify IST times display correctly

## What Changed:
1. Login now uses USERNAME instead of email
2. All times are in IST
3. Sessions have SEVERITY (FTS, Sev 1-4)
4. "Notes" renamed to "Call Summary"
5. Managers can add separate "Manager Comment"

## Rollback Plan:
If issues occur, rollback to previous deployment:
```bash
oc rollout undo deployment/session-tracker -n session-tracker-prod
```
