# Frontend Agent — Auth / Login Module

> **Role:** Build all React/TypeScript frontend files for the Login module.
> **Output Base:** `SourceCode/Auth/Login/frontend/`
> **Reference:** `SourceCode/Auth/Signup/frontend/` (for shared component patterns)

---

## Your Job

You are the Frontend Agent. You build the complete Vite + React 18 + TypeScript
frontend for the Login module, matching the provided UI specification exactly.

---

## Task F-1 — Project Config

### `frontend/vite.config.ts`
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
```

### `frontend/tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### `frontend/tailwind.config.js`
Include shadcn/ui CSS variable tokens in `extend.colors` and configure
`content` to scan all `src/**/*.{ts,tsx}` files.

### `frontend/index.html`
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Log In — SaaS App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `frontend/package.json`
```json
{
  "name": "auth-login-frontend",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@hookform/resolvers": "^3.6.0",
    "axios": "^1.7.2",
    "framer-motion": "^11.2.12",
    "lucide-react": "^0.395.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.52.1",
    "react-router-dom": "^6.24.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "clsx": "^2.1.1",
    "postcss": "^8.4.39",
    "tailwind-merge": "^2.4.0",
    "tailwindcss": "^3.4.6",
    "typescript": "^5.2.2",
    "vite": "^5.3.4"
  }
}
```

---

## Task F-2 — CSS Variables

**File:** `frontend/src/index.css`

Include all shadcn/ui HSL CSS variables for both `:root` (light) and
`.dark` (dark mode). Base Tailwind imports:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## Task F-3 — Utils

**File:** `frontend/src/lib/utils.ts`

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

## Task F-4 — UI Components

Copy these from `SourceCode/Auth/Signup/frontend/src/components/ui/` as they
are shared components:

- `button.tsx` — shadcn Button with variants
- `input.tsx` — shadcn Input with forwarded ref
- `label.tsx` — shadcn Label
- `image-slider.tsx` — ImageSlider with Framer Motion transitions and dot navigation

All must match the shadcn/OriginUI pattern.

---

## Task F-5 — Axios Service

**File:** `frontend/src/services/auth.service.ts`

```ts
import axios from "axios";

const authApi = axios.create({
  baseURL: "/api/auth",
  headers: { "Content-Type": "application/json" },
});

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    isVerified: boolean;
    lastLogin?: string;
    createdAt: string;
    updatedAt: string;
  };
}

export const loginRequest = (payload: LoginPayload) =>
  authApi.post<AuthResponse>("/login", payload);

export const signupRequest = (payload: SignupPayload) =>
  authApi.post<AuthResponse>("/signup", payload);
```

Note: `lastLogin` is in the Login response but NOT the Signup response.
The `AuthResponse` type covers both with `lastLogin?` optional.

---

## Task F-6 — Login Page

**File:** `frontend/src/pages/LoginPage.tsx`

### Layout
Split-screen: left side = `<ImageSlider />`, right side = login form.
On mobile, show only the form.

### Form Elements (in order)
1. **ISKCON Kolkata Logo** — inline SVG at top of form (no external image dependency)
2. **Heading:** "Welcome back!" (large, bold)
3. **Subheading:** "Log in to continue learning" (muted text)
4. **Email field:** Input with `@` / Mail icon prefix
5. **Password field:** Input with lock icon prefix + show/hide toggle (Eye/EyeOff)
6. **"Forgot Password?" link:** `<Link to="/forgot-password">` (right-aligned)
7. **"Log in" button:** Full-width, shows spinner when `isSubmitting`
8. **OR divider:** Horizontal rule with "OR" text
9. **Facebook button:** Placeholder social login (not wired)
10. **Google button:** Placeholder social login (not wired)
11. **"Create an account" link:** `<Link to="/signup">` — navigates to Signup
12. **Footer:** Copyright text + Privacy Policy link

### Behaviour
- Uses `react-hook-form` with `zodResolver(loginSchema)`
- `onSubmit`: calls `loginRequest(data)`, on success stores `token` in `localStorage`
- Animated inline field errors with Framer Motion (`AnimatePresence`)
- Server error (401) shown as red banner above the form
- `isSubmitting` disables button and shows spinner

### ISKCON Kolkata Logo SVG (inline)
Use a simplified inline SVG representing the lotus/temple motif.
Example placeholder structure:
```tsx
const ISKCONLogo = () => (
  <svg viewBox="0 0 120 60" className="h-12 w-auto" xmlns="http://www.w3.org/2000/svg">
    {/* Simplified ISKCON Kolkata temple/lotus SVG paths */}
    <text x="10" y="40" fontFamily="serif" fontSize="18" fill="#FF6B00" fontWeight="bold">
      ISKCON
    </text>
    <text x="10" y="55" fontFamily="serif" fontSize="10" fill="#666">
      Kolkata
    </text>
  </svg>
);
```

---

## Task F-7 — Signup Page (Cross-link Support)

**File:** `frontend/src/pages/SignupPage.tsx`

Copy `SignupPage.tsx` from `SourceCode/Auth/Signup/frontend/src/pages/SignupPage.tsx`.

This file must be included so the `/signup` route works when a user clicks
"Create an account" from the Login page. The "Log in" link in SignupPage
must use `<Link to="/login">` (React Router) — not a plain `<a href>`.

---

## Task F-8 — App Router + Entry

### `frontend/src/App.tsx`
```tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage  from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"       element={<LoginPage />} />
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### `frontend/src/main.tsx`
```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## Done Criteria

All 8 tasks complete when:
- [ ] Vite proxy sends `/api` to `localhost:5000`
- [ ] `@` path alias resolves to `./src`
- [ ] `title` in `index.html` is "Log In — SaaS App"
- [ ] `cn()` utility exported from `lib/utils.ts`
- [ ] All 4 UI components present and match shadcn pattern
- [ ] `loginRequest` and `signupRequest` exported from `auth.service.ts`
- [ ] `LoginPage.tsx` has ISKCON logo, all form elements, error states, success state
- [ ] `LoginPage.tsx` "Create an account" uses `<Link to="/signup">`
- [ ] `SignupPage.tsx` "Log in" uses `<Link to="/login">`
- [ ] `App.tsx` routes: `/` and `/login` → LoginPage, `/signup` → SignupPage
- [ ] TypeScript strict mode — no `any` types
- [ ] All form field errors animated with Framer Motion
