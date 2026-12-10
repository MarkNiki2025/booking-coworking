import { SetMetadata } from '@nestjs/common';
import type { Role } from '../../../generated/prisma/client.js';

export const ROLES_KEY = 'roles';

/** Allows the route only for the listed roles, e.g. `@Roles(Role.ADMIN)`. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
