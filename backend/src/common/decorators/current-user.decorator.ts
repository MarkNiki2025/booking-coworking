import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest, RequestUser } from '../../api/auth/auth.types.js';

/** Injects the user set by JwtAuthGuard: `me(@CurrentUser() user: RequestUser)`. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestUser | undefined =>
    ctx.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
