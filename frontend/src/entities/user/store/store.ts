import { create } from "zustand";

import type { AuthState } from "../types";
import {
  authenticate,
  logout,
  loadSession,
} from "./auth.action";

import { authApi } from "../api/auth-api";

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  error: null,
  
  login: (input) =>
    authenticate(() => authApi.login(input), set),

  register: (input) =>
    authenticate(() => authApi.register(input), set),

  logout: () => logout(set),

  loadSession: () => loadSession(set),

  clearError: () => set({ error: null }),
}));