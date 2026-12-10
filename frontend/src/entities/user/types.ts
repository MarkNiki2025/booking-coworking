import { ApiError } from "@/lib/api/client";

export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export type AuthStatus = "idle" | "loading" | "authenticated" | "guest";

export interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: ApiError | null;

  login: (input: LoginInput) => Promise<boolean>;
  register: (input: RegisterInput) => Promise<boolean>;
  logout: () => Promise<void>
  loadSession: () => Promise<void>;
  clearError: () => void;
}