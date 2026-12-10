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

export const AFTER_AUTH_ROUTE = ROUTES.dashboard;
