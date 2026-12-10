import { applyDecorators } from '@nestjs/common';
import { ApiCookieAuth, ApiForbiddenResponse } from '@nestjs/swagger';
import { Role } from '../../../generated/prisma/client.js';
import { Roles } from './roles.decorator.js';

/**
 * Marks a route or a whole controller as admin-only.
 *
 * The decorator itself only attaches metadata; the global RolesGuard reads it
 * and answers 403 FORBIDDEN to anyone whose token role is not ADMIN.
 *
 * @example
 *   @AdminOnly()
 *   @Patch(':id')
 *   update(...) {}
 */
export const AdminOnly = () =>
  applyDecorators(
    Roles(Role.ADMIN),
    // Swagger: show the lock icon and document the 403 response
    ApiCookieAuth(),
    ApiForbiddenResponse({ description: 'FORBIDDEN: admin only' }),
  );
