# Fix npm Permission Issue

## Problem
```
npm error Your cache folder contains root-owned files
npm error sudo chown -R 501:20 "/Users/your-username/.npm"
```

## Solution

Run this command in your terminal (requires password):

```bash
sudo chown -R 501:20 "/Users/your-username/.npm"
```

This will fix the npm cache folder permissions and allow you to:
- Install packages
- Run tests
- Use npm/npx commands

## After Fixing

Once permissions are fixed, you can:

1. **Install missing test dependencies:**
```bash
cd nodejs/apps/api
npm install

cd ../web
npm install
```

2. **Run tests:**
```bash
# Backend tests
cd apps/api
npm test

# Frontend tests
cd apps/web
npm test

# E2E tests (from root)
npx playwright install
npx playwright test
```

3. **Install optional export packages:**
```bash
cd apps/api
npm install exceljs pdfkit
```

---

**Note:** This is a one-time fix. The issue was caused by a bug in previous npm versions that has since been addressed.
