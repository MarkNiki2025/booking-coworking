import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { TokenService } from './token.service.js';

function setup() {
  const refreshToken = {
    findUnique: vi.fn(),
    updateMany: vi.fn(),
    create: vi.fn().mockResolvedValue({}),
  };
  const prisma = { refreshToken } as unknown as PrismaService;
  const config = {
    get: (_key: string, fallback: unknown) => fallback,
  } as unknown as ConfigService;
  const service = new TokenService(prisma, {} as JwtService, config);
  return { service, refreshToken };
}

const future = () => new Date(Date.now() + 60_000);

describe('TokenService.rotateRefreshToken', () => {
  it('issues a new token in the same family for a valid token', async () => {
    const { service, refreshToken } = setup();
    refreshToken.findUnique.mockResolvedValue({
      id: 't1',
      userId: 'u1',
      familyId: 'f1',
      usedAt: null,
      revokedAt: null,
      expiresAt: future(),
    });
    refreshToken.updateMany.mockResolvedValue({ count: 1 });

    const result = await service.rotateRefreshToken('old-token');

    expect(result.userId).toBe('u1');
    expect(result.refreshToken).not.toBe('old-token');
    expect(refreshToken.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ userId: 'u1', familyId: 'f1' }),
    });
  });

  it('revokes the whole family when a spent token is reused', async () => {
    const { service, refreshToken } = setup();
    refreshToken.findUnique.mockResolvedValue({
      id: 't1',
      userId: 'u1',
      familyId: 'f1',
      usedAt: new Date(),
      revokedAt: null,
      expiresAt: future(),
    });
    refreshToken.updateMany.mockResolvedValue({ count: 2 });

    await expect(service.rotateRefreshToken('stolen')).rejects.toThrow(
      UnauthorizedException,
    );
    expect(refreshToken.updateMany).toHaveBeenCalledWith({
      where: { familyId: 'f1', revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
    expect(refreshToken.create).not.toHaveBeenCalled();
  });

  it('rejects the loser of two parallel refreshes without revoking the family', async () => {
    const { service, refreshToken } = setup();
    refreshToken.findUnique.mockResolvedValue({
      id: 't1',
      userId: 'u1',
      familyId: 'f1',
      usedAt: null,
      revokedAt: null,
      expiresAt: future(),
    });
    refreshToken.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.rotateRefreshToken('same-token')).rejects.toThrow(
      UnauthorizedException,
    );
    expect(refreshToken.updateMany).toHaveBeenCalledTimes(1);
    expect(refreshToken.create).not.toHaveBeenCalled();
  });
});
