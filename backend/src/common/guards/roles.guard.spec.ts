import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../generated/prisma/client.js';
import type { RequestUser } from '../../api/auth/auth.types.js';
import { RolesGuard } from './roles.guard.js';

function contextWith(user: RequestUser | undefined): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  afterEach(() => vi.restoreAllMocks());

  it('allows any signed-in user when the route has no @Roles', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(guard.canActivate(contextWith({ id: 'u1', role: Role.USER }))).toBe(
      true,
    );
  });

  it('forbids a USER on an admin-only route', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);
    expect(() =>
      guard.canActivate(contextWith({ id: 'u1', role: Role.USER })),
    ).toThrow(ForbiddenException);
  });

  it('allows an ADMIN on an admin-only route', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);
    expect(guard.canActivate(contextWith({ id: 'a1', role: Role.ADMIN }))).toBe(
      true,
    );
  });
});
