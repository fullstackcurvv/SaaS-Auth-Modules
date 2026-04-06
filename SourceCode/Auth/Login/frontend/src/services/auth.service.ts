// ─────────────────────────────────────────────────────────────────────────────
// Layer: Service / HTTP Client
// Role:  Typed Axios client for the Auth API.
//        All API calls go through this module — no raw axios elsewhere.
//        withCredentials: true matches backend CORS credentials: true.
// ─────────────────────────────────────────────────────────────────────────────
import axios from "axios";

// ── TypeScript interfaces matching the exact backend response shape ───────────

export interface AuthUser {
  id:         string;
  name:       string;
  email:      string;
  role:       string;
  isVerified: boolean;
  lastLogin?: string;
  createdAt:  string;
  updatedAt:  string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token:   string;
  user:    AuthUser;
}

export interface LoginPayload {
  email:    string;
  password: string;
}

export interface SignupPayload {
  name:     string;
  email:    string;
  password: string;
}

// ── Axios instance — baseURL falls back to /api (Vite proxy handles routing) ─
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

const authApi = axios.create({
  baseURL:         API_BASE,
  headers:         { "Content-Type": "application/json" },
  withCredentials: true, // must match backend CORS credentials: true
});

/**
 * Authenticate an existing user.
 * POST /api/auth/login
 */
export const loginRequest = async (payload: LoginPayload): Promise<AuthResponse> => {
  const { data } = await authApi.post<AuthResponse>("/auth/login", payload);
  return data;
};

/**
 * Register a new user.
 * POST /api/auth/signup
 */
export const signupRequest = async (payload: SignupPayload): Promise<AuthResponse> => {
  const { data } = await authApi.post<AuthResponse>("/auth/signup", payload);
  return data;
};
