import type { Request } from 'express';
import type { Role } from '../../generated/prisma/client.js';

/** Claims stored inside the access token. */
export interface JwtPayload {
  sub: string;
  role: Role;
}

/** What guards attach to `request.user` after the access token is verified. */
export interface RequestUser {
  id: string;
  role: Role;
}

export type AuthenticatedRequest = Request & { user?: RequestUser };
