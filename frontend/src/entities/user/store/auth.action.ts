import { authApi } from "../api/auth-api";
import { ApiError, isAbortError } from "@/lib/api/client";
import type { User } from "../types";

let sessionRequest: AbortController | null = null;

export async function authenticate(
  request: () => Promise<User>,
  set: Function
): Promise<boolean> {
  sessionRequest?.abort();
  sessionRequest = null;

  set({ status: "loading", error: null });

  try {
    const user = await request();

    set({
      user,
      status: "authenticated",
    });

    return true;
  } catch (error) {
    set({
      user: null,
      status: "guest",
      error: error instanceof ApiError
        ? error
        : new ApiError(0, { code: "UNKNOWN" }),
    });

    return false;
  }
}

export async function logout(set: Function) {
  sessionRequest?.abort();
  sessionRequest = null;

  try {
    await authApi.logout();
  } finally {
    set({
      user: null,
      status: "guest",
      error: null,
    });
  }
}

export async function loadSession(set: Function) {
  sessionRequest?.abort();

  const controller = new AbortController();
  sessionRequest = controller;

  set({ status: "loading", error: null });

  try {
    const user = await authApi.me(controller.signal);

    set({
      user,
      status: "authenticated",
    });
  } catch (error) {
    if (isAbortError(error)) return;

    set({
      user: null,
      status: "guest",
    });
  } finally {
    if (sessionRequest === controller) {
      sessionRequest = null;
    }
  }
}