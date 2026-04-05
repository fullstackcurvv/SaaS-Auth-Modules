# Auth / Signup Module — Quick Start

> Module version: 1.0.0
> Stack: Node.js + Express + MongoDB + React 18 + Vite + TypeScript

---

## Quick Start

### 1. Start MongoDB

Make sure MongoDB is running locally on port 27017:

```bash
mongod
# or via service: brew services start mongodb-community
```

### 2. Start the Backend

```bash
cd SourceCode/Auth/Signup/backend
npm install
npm run dev
```

Expected output:
```
🚀  Auth-Signup service running in development mode on port 5000
✅  MongoDB connected: localhost
```

### 3. Start the Frontend

```bash
cd SourceCode/Auth/Signup/frontend
npm install
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

Open `http://localhost:5173` in your browser.

---

## API Contract

### Endpoint

```
POST /api/auth/signup
```

### Request Body

```json
{
  "name":     "Sumita Sinha",
  "email":    "sumita@example.com",
  "password": "SecurePass@1"
}
```

### Success Response — 201 Created

```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id":         "664f1a2b3c4d5e6f7a8b9c0d",
    "name":       "Sumita Sinha",
    "email":      "sumita@example.com",
    "role":       "user",
    "isVerified": false,
    "createdAt":  "2025-06-01T10:00:00.000Z",
    "updatedAt":  "2025-06-01T10:00:00.000Z"
  }
}
```

### Test with curl

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"SecurePass@1"}'
```

### Health Check

```bash
curl http://localhost:5000/health
```

---

## Environment Variables

| Variable        | Default                                  | Description                  |
|-----------------|------------------------------------------|------------------------------|
| PORT            | 5000                                     | Backend server port          |
| MONGO_URI       | mongodb://localhost:27017/saas_modules   | MongoDB connection string    |
| JWT_SECRET      | jwt_key                                  | JWT signing secret (change!) |
| JWT_EXPIRES_IN  | 7d                                       | Token expiry duration        |
| NODE_ENV        | development                              | Environment mode             |
| CLIENT_URL      | http://localhost:5173                    | Allowed CORS origin          |

> ⚠️ Change `JWT_SECRET` to a strong random string (32+ chars) before deploying to production.

---

## Folder Structure

```
Auth/Signup/
├── HOW_TO_RUN.md                    ← this file
├── backend/
│   ├── server.js                    ← Express app entry point
│   ├── package.json
│   ├── .env                         ← environment variables
│   ├── .env.example                 ← safe template (commit this)
│   └── src/
│       ├── config/
│       │   └── db.js                ← MongoDB connection
│       ├── models/
│       │   └── User.js              ← Mongoose schema + bcrypt hook
│       ├── validators/
│       │   └── auth.validator.js    ← Zod schema (source of truth)
│       ├── services/
│       │   └── auth.service.js      ← Business logic
│       ├── controllers/
│       │   └── auth.controller.js   ← HTTP handler (thin)
│       ├── middleware/
│       │   ├── validate.middleware.js      ← Zod middleware factory
│       │   ├── rateLimiter.middleware.js   ← express-rate-limit
│       │   └── error.middleware.js         ← Global error handler
│       ├── routes/
│       │   └── auth.routes.js       ← POST /signup route
│       └── utils/
│           └── token.util.js        ← JWT sign + verify
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts               ← @ alias + /api proxy
    ├── tsconfig.json                ← TypeScript strict mode
    ├── tailwind.config.js           ← shadcn/ui tokens
    ├── .env                         ← VITE_API_BASE_URL (blank = use proxy)
    └── src/
        ├── main.tsx                 ← React entry
        ├── App.tsx                  ← BrowserRouter + routes
        ├── index.css                ← Tailwind + shadcn CSS vars
        ├── lib/utils.ts             ← cn() helper
        ├── validators/
        │   └── auth.validator.ts    ← Zod schema (mirrors backend)
        ├── services/
        │   └── auth.service.ts      ← Axios client + typed functions
        ├── components/ui/
        │   ├── button.tsx           ← cva button variants
        │   ├── input.tsx            ← styled input
        │   ├── label.tsx            ← Radix label
        │   └── image-slider.tsx     ← Animated slider
        └── pages/
            └── SignupPage.tsx       ← Full interactive signup page
```

---

## Integration Report (Integration Agent)

| Check                    | Status | Notes                                                       |
|--------------------------|--------|-------------------------------------------------------------|
| API path consistency     | ✅     | `/api/auth/signup` matches routes, mount, and Axios client  |
| Backend env vars         | ✅     | All 6 vars in `.env` and `.env.example`                     |
| Frontend env vars        | ✅     | `VITE_API_BASE_URL` blank → Vite proxy active               |
| CORS origin              | ✅     | `CLIENT_URL=http://localhost:5173` matches Vite port        |
| Vite proxy target        | ✅     | `http://localhost:5000` matches backend `PORT`              |
| AuthResponse type        | ✅     | TS interface matches exact backend JSON shape               |
| bcrypt rounds            | ✅     | 12 rounds confirmed in pre-save hook                        |
| JWT secret guard         | ✅     | Throws if `JWT_SECRET` not set                              |
| JWT issuer + audience    | ✅     | `saas-common-modules` / `saas-client` — both sign + verify |
| select:false on password | ✅     | Password never returned in queries                          |
| Rate limiter             | ✅     | 15-min window, 100 max, JSON response, skip in test         |
| Zod schema parity        | ✅     | BE and FE schemas have identical field rules                |
