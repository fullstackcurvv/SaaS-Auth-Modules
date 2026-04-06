# Auth / Login Module — How to Run

## Prerequisites
- Node.js >= 18
- MongoDB running locally (`mongodb://localhost:27017`)

---

## Backend

```bash
cd SourceCode/Auth/Login/backend
npm install
npm run dev
```

Runs on: **http://localhost:5000**

### Available Endpoint
| Method | Path              | Description         |
|--------|-------------------|---------------------|
| POST   | /api/auth/login   | Login existing user |
| GET    | /health           | Health check        |

---

## Frontend

```bash
cd SourceCode/Auth/Login/frontend
npm install
npm run dev
```

Runs on: **http://localhost:5173**

### Available Routes
| Path      | Page        |
|-----------|-------------|
| /         | Login page  |
| /login    | Login page  |
| /signup   | Signup page |

---

## Notes
- The frontend Vite proxy forwards all `/api` requests to the backend at port 5000.
- The Login module shares the same MongoDB database as the Signup module (`saas_modules`).
- Social login (Facebook, Google) buttons are UI placeholders — wire up OAuth providers.
- "Forgot Password?" link points to `/forgot-password` — implement as a separate module.
- The Login module frontend includes the Signup page so "Create an account" works seamlessly.
