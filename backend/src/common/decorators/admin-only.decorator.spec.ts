import { Reflector } from '@nestjs/core';
import { Role } from '../../generated/prisma/client.js';
import { AdminOnly } from './admin-only.decorator.js';
import { ROLES_KEY } from './roles.decorator.js';

describe('@AdminOnly', () => {
  const reflector = new Reflector();

  it('sets ADMIN role metadata on a method', () => {
    class TestController {
      @AdminOnly()
      remove() {}
    }
    expect(reflector.get(ROLES_KEY, TestController.prototype.remove)).toEqual([
      Role.ADMIN,
    ]);
  });

  it('sets ADMIN role metadata on a whole controller', () => {
    @AdminOnly()
    class AdminController {}
    expect(reflector.get(ROLES_KEY, AdminController)).toEqual([Role.ADMIN]);
  });
});
