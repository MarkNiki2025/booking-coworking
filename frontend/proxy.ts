import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

// Detects the locale, redirects/rewrites URLs and stores the choice in the NEXT_LOCALE cookie
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals and files with an extension (images, favicon, ...)
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
