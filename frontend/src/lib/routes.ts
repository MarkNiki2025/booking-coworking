// Central list of app paths, so links and redirects don't hard-code strings
export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  resources: "/resources",
  schedule: "/schedule",
  bookings: "/bookings",
  admin: "/admin",
} as const;

/** Where users land after signing in or up */
export const AFTER_AUTH_ROUTE = ROUTES.dashboard;
