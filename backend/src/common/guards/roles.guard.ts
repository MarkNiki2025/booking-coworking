import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { apiError, ErrorCode } from '../api/api-error.js';
import type { Role } from '../../generated/prisma/client.js';
import type { AuthenticatedRequest } from '../../api/auth/auth.types.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

/** Runs after JwtAuthGuard; checks @Roles(...) against the role from the token. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!roles?.length) return true;

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException(
        apiError(
          HttpStatus.FORBIDDEN,
          ErrorCode.FORBIDDEN,
          'Not enough permissions',
        ),
      );
    }
    return true;
  }
}
