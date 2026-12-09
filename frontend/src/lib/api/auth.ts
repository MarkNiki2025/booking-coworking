import { api } from "./client";
import type { User } from "./types";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export const authApi = {
  login: (input: LoginInput) => api<User>("/auth/login", { method: "POST", body: input }),
  register: (input: RegisterInput) => api<User>("/auth/register", { method: "POST", body: input }),
  logout: () => api<void>("/auth/logout", { method: "POST" }),
  me: (signal?: AbortSignal) => api<User>("/auth/me", { signal }),
};
