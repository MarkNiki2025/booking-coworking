import { applyDecorators } from '@nestjs/common';
import { ApiCookieAuth, ApiForbiddenResponse } from '@nestjs/swagger';
import { Role } from '../../generated/prisma/client.js';
import { Roles } from './roles.decorator.js';

/** Admin-only route or controller: the global RolesGuard answers 403 to non-admins. */
export const AdminOnly = () =>
  applyDecorators(
    Roles(Role.ADMIN),
    ApiCookieAuth(),
    ApiForbiddenResponse({ description: 'FORBIDDEN: admin only' }),
  );
