import { create } from "zustand";
import { authApi } from "@/entities/user/api/auth-api";
import { ApiError, isAbortError } from "@/lib/api/client";
import type { LoginInput, RegisterInput, User } from "@/entities/user/types";

/**
 * idle — session not checked yet
 * loading — a request is in progress
 * authenticated — user is known
 * guest — checked, nobody is signed in
 */
export type AuthStatus = "idle" | "loading" | "authenticated" | "guest";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: ApiError | null;

  login: (input: LoginInput) => Promise<boolean>;
  register: (input: RegisterInput) => Promise<boolean>;
  logout: () => Promise<void>;
  /** Restores the session from the cookie on page load */
  loadSession: () => Promise<void>;
  clearError: () => void;
}

const initialState = { user: null, status: "idle" as AuthStatus, error: null };

// Only the latest session check matters; an older one is cancelled
let sessionRequest: AbortController | null = null;

function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, { code: "UNKNOWN" });
}

export const useAuthStore = create<AuthState>()((set) => {
  // login and register differ only in the API call
  async function authenticate(request: () => Promise<User>): Promise<boolean> {
    set({ status: "loading", error: null });
    try {
      const user = await request();
      set({ user, status: "authenticated" });
      return true;
    } catch (error) {
      set({ status: "guest", error: toApiError(error) });
      return false;
    }
  }

  return {
    ...initialState,

    login: (input) => authenticate(() => authApi.login(input)),
    register: (input) => authenticate(() => authApi.register(input)),

    logout: async () => {
      try {
        await authApi.logout();
      } finally {
        // Clear local data even if the request failed
        sessionRequest?.abort();
        set({ ...initialState, status: "guest" });
      }
    },

    loadSession: async () => {
      sessionRequest?.abort();
      const controller = new AbortController();
      sessionRequest = controller;
      set({ status: "loading" });
      try {
        const user = await authApi.me(controller.signal);
        set({ user, status: "authenticated", error: null });
      } catch (error) {
        if (isAbortError(error)) return;
        // 401 just means "not signed in", not an error to show
        set({ user: null, status: "guest" });
      }
    },

    clearError: () => set({ error: null }),
  };
});
