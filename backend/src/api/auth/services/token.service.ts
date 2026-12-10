import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { apiError, ErrorCode } from '../../../common/errors/api-error.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type {
  JwtPayload,
  RequestUser,
} from '../../../common/types/auth.types.js';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function invalidRefreshToken() {
  return new UnauthorizedException(
    apiError(
      HttpStatus.UNAUTHORIZED,
      ErrorCode.INVALID_REFRESH_TOKEN,
      'Invalid refresh token',
    ),
  );
}

@Injectable()
export class TokenService {
  private readonly refreshTtlMs: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    this.refreshTtlMs =
      Number(config.get('REFRESH_TOKEN_TTL_DAYS', 7)) * 24 * 60 * 60 * 1000;
  }

  /** Short-lived JWT; secret and lifetime come from JwtModule config. */
  signAccessToken(user: RequestUser): Promise<string> {
    const payload: JwtPayload = { sub: user.id, role: user.role };
    return this.jwt.signAsync(payload);
  }

  /**
   * Refresh tokens are random strings, not JWTs: they are always checked against
   * the database anyway, so a signature would add nothing. Only the hash is stored.
   */
  async issueRefreshToken(
    userId: string,
    familyId: string = randomUUID(),
  ): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId,
        familyId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + this.refreshTtlMs),
      },
    });
    return token;
  }

  /** Spends a refresh token and returns its successor from the same family. */
  async rotateRefreshToken(
    token: string,
  ): Promise<{ userId: string; refreshToken: string }> {
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });

    if (!record || record.revokedAt || record.expiresAt <= new Date()) {
      throw invalidRefreshToken();
    }

    // A token that was already exchanged is being used again: it was most likely
    // stolen, so the whole login session (family) is cancelled.
    if (record.usedAt) {
      await this.revokeFamily(record.familyId);
      throw invalidRefreshToken();
    }

    // Conditional update: if two requests refresh with the same token at once,
    // only one of them changes the row and wins.
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: record.id, usedAt: null, revokedAt: null },
      data: { usedAt: new Date() },
    });
    if (count === 0) {
      // Lost a race with a parallel refresh (e.g. two tabs): not theft, just reject.
      throw invalidRefreshToken();
    }

    const refreshToken = await this.issueRefreshToken(
      record.userId,
      record.familyId,
    );
    return { userId: record.userId, refreshToken };
  }

  /** Logout: cancels the session the token belongs to. Unknown tokens are ignored. */
  async revokeByToken(token: string): Promise<void> {
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
      select: { familyId: true },
    });
    if (record) await this.revokeFamily(record.familyId);
  }

  private async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
