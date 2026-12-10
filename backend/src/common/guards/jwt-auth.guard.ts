import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { apiError, ErrorCode } from '../api/api-error.js';
import { ACCESS_COOKIE } from '../../api/auth/services/auth-cookies.service.js';
import type { AuthenticatedRequest, JwtPayload } from '../../api/auth/auth.types.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';

/**
 * Registered globally: every route requires a valid access token
 * unless it is marked with @Public().
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token: unknown = request.cookies?.[ACCESS_COOKIE];
    if (typeof token !== 'string' || !token) {
      throw new UnauthorizedException(
        apiError(
          HttpStatus.UNAUTHORIZED,
          ErrorCode.UNAUTHORIZED,
          'Not signed in',
        ),
      );
    }

    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token);
      request.user = { id: payload.sub, role: payload.role };
      return true;
    } catch (error) {
      // A separate code tells the frontend to call /auth/refresh and retry
      const expired = (error as Error).name === 'TokenExpiredError';
      throw new UnauthorizedException(
        expired
          ? apiError(
              HttpStatus.UNAUTHORIZED,
              ErrorCode.ACCESS_TOKEN_EXPIRED,
              'Access token expired',
            )
          : apiError(
              HttpStatus.UNAUTHORIZED,
              ErrorCode.UNAUTHORIZED,
              'Invalid access token',
            ),
      );
    }
  }
}
