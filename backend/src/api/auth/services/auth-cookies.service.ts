import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
} from '../../../common/constants/auth-cookies.js';

// The refresh token is sent only to /auth/*, not with every API request
const REFRESH_COOKIE_PATH = '/auth';

@Injectable()
export class AuthCookiesService {
  private readonly base: CookieOptions;
  private readonly accessMaxAgeMs: number;
  private readonly refreshMaxAgeMs: number;

  constructor(config: ConfigService) {
    this.base = {
      // Not readable from JavaScript, so an XSS bug can't steal the tokens
      httpOnly: true,
      // localhost:3000 and localhost:4000 are the same site, so Lax is enough
      sameSite: 'lax',
      // HTTPS-only in production; plain http works on localhost
      secure: config.get<string>('NODE_ENV') === 'production',
    };
    this.refreshMaxAgeMs =
    Number(config.get('REFRESH_TOKEN_TTL_DAYS', 7)) * 24 * 60 * 60 * 1000;
    this.refreshMaxAgeMs =
      Number(config.get('REFRESH_TOKEN_TTL_DAYS', 7)) * 24 * 60 * 60 * 1000;
  }

  set(res: Response, tokens: { accessToken: string; refreshToken: string }) {
    res.cookie(ACCESS_COOKIE, tokens.accessToken, {
      ...this.base,
      path: '/',
      maxAge: this.accessMaxAgeMs,
    });
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...this.base,
      path: REFRESH_COOKIE_PATH,
      maxAge: this.refreshMaxAgeMs,
    });
  }

  clear(res: Response) {
    // Options must match the ones used when setting, otherwise the browser keeps the cookie
    res.clearCookie(ACCESS_COOKIE, { ...this.base, path: '/' });
    res.clearCookie(REFRESH_COOKIE, {
      ...this.base,
      path: REFRESH_COOKIE_PATH,
    });
  }
}
