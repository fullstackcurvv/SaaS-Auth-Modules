// ─────────────────────────────────────────────────────────────────────────────
// App Router
// Role:  Connects URL routes to page components.
//        / and /login  → LoginPage
//        /signup        → SignupPage  (enables "Create an account" link)
// ─────────────────────────────────────────────────────────────────────────────
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage  from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default route → Login */}
        <Route path="/"       element={<LoginPage />} />
        <Route path="/login"  element={<LoginPage />} />

        {/* Signup route — supports "Create an account" link from LoginPage */}
        <Route path="/signup" element={<SignupPage />} />

        {/* Fallback: any unknown path → Login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
