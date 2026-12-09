// Central list of app paths, so redirects don't hard-code strings
export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
} as const;

/** Where users land after signing in or up. Switch to /dashboard once it exists. */
export const AFTER_AUTH_ROUTE = ROUTES.home;
