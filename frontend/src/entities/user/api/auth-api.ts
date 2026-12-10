import { api } from "@/lib/api/client";
import type { LoginInput, RegisterInput, User } from "../types";

export const authApi = {
  login: (input: LoginInput) => api<User>("/auth/login", { method: "POST", body: input }),
  register: (input: RegisterInput) => api<User>("/auth/register", { method: "POST", body: input }),
  logout: () => api<void>("/auth/logout", { method: "POST" }),
  me: (signal?: AbortSignal) => api<User>("/auth/me", { signal }),
};
