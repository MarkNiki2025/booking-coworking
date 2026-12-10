import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { apiError, ErrorCode } from '../../../common/errors/api-error.js';
import {
  PublicUser,
  UsersService,
} from '../../users/services/users.service.js';
import { REFRESH_COOKIE } from '../../../common/constants/auth-cookies.js';
import { AuthCookiesService } from '../services/auth-cookies.service.js';
import { AuthService, Session } from '../services/auth.service.js';
import type { RequestUser } from '../../../common/types/auth.types.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Public } from '../../../common/decorators/public.decorator.js';
import { LoginDto } from '../dto/login.dto.js';
import { RegisterDto } from '../dto/register.dto.js';
import { UserResponseDto } from '../dto/user-response.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly cookies: AuthCookiesService,
    private readonly users: UsersService,
  ) {}

  @Public()
  @Post('register')
  @ApiCreatedResponse({
    type: UserResponseDto,
    description: 'Signed up and signed in; tokens are set as cookies',
  })
  @ApiConflictResponse({ description: 'EMAIL_TAKEN' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    return this.respond(res, await this.auth.register(dto));
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: UserResponseDto,
    description: 'Tokens are set as HttpOnly cookies',
  })
  @ApiUnauthorizedResponse({ description: 'INVALID_CREDENTIALS' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    return this.respond(res, await this.auth.login(dto));
  }

  // Public: it's called exactly when the access token has expired
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: UserResponseDto, description: 'Both tokens rotated' })
  @ApiUnauthorizedResponse({ description: 'INVALID_REFRESH_TOKEN' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const token: unknown = req.cookies?.[REFRESH_COOKIE];
    if (typeof token !== 'string' || !token) {
      throw new UnauthorizedException(
        apiError(
          HttpStatus.UNAUTHORIZED,
          ErrorCode.INVALID_REFRESH_TOKEN,
          'No refresh token',
        ),
      );
    }
    try {
      return this.respond(res, await this.auth.refresh(token));
    } catch (error) {
      // Drop dead cookies so the browser stops sending them
      this.cookies.clear(res);
      throw error;
    }
  }

  // Public: logging out must work even with an expired access token
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Session revoked and cookies cleared' })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const token: unknown = req.cookies?.[REFRESH_COOKIE];
    await this.auth.logout(typeof token === 'string' ? token : undefined);
    this.cookies.clear(res);
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOkResponse({ type: UserResponseDto })
  @ApiUnauthorizedResponse({
    description: 'UNAUTHORIZED or ACCESS_TOKEN_EXPIRED',
  })
  async me(@CurrentUser() current: RequestUser): Promise<PublicUser> {
    const user = await this.users.findById(current.id);
    if (!user) throw new NotFoundException();
    return user;
  }

  private respond(res: Response, session: Session): PublicUser {
    this.cookies.set(res, session);
    return session.user;
  }
}
