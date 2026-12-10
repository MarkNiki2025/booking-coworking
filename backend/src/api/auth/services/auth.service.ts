import {
  ConflictException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import { apiError, ErrorCode } from '../../../common/api/api-error.js';
import {
  PublicUser,
  UsersService,
} from '../../users/services/users.service.js';
import type { LoginDto } from '../dto/login.dto.js';
import type { RegisterDto } from '../dto/register.dto.js';
import { TokenService } from './token.service.js';

const BCRYPT_ROUNDS = 10;

export interface Session {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  // Compared against when the email doesn't exist, so a wrong email and a wrong
  // password take the same time and can't be told apart
  private readonly dummyHash = hash('dummy-password', BCRYPT_ROUNDS);

  constructor(
    private readonly users: UsersService,
    private readonly tokens: TokenService,
  ) {}

  async register(dto: RegisterDto): Promise<Session> {
    const email = normalizeEmail(dto.email);
    if (await this.users.findByEmailWithPassword(email)) {
      throw emailTaken();
    }

    try {
      const user = await this.users.create({
        name: dto.name.trim(),
        email,
        passwordHash: await hash(dto.password, BCRYPT_ROUNDS),
      });
      return this.startSession(user);
    } catch (error) {
      // P2002 = unique constraint: someone registered the same email in parallel
      if ((error as { code?: string }).code === 'P2002') throw emailTaken();
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<Session> {
    const found = await this.users.findByEmailWithPassword(
      normalizeEmail(dto.email),
    );
    const passwordOk = await compare(
      dto.password,
      found?.passwordHash ?? (await this.dummyHash),
    );
    if (!found || !passwordOk) {
      throw new UnauthorizedException(
        apiError(
          HttpStatus.UNAUTHORIZED,
          ErrorCode.INVALID_CREDENTIALS,
          'Invalid email or password',
        ),
      );
    }

    const { passwordHash: _hash, ...user } = found;
    return this.startSession(user);
  }

  async refresh(refreshToken: string): Promise<Session> {
    const rotated = await this.tokens.rotateRefreshToken(refreshToken);
    const user = await this.users.findById(rotated.userId);
    if (!user) {
      throw new UnauthorizedException(
        apiError(
          HttpStatus.UNAUTHORIZED,
          ErrorCode.INVALID_REFRESH_TOKEN,
          'User no longer exists',
        ),
      );
    }
    // Role is read from the database here, so a role change applies on the next refresh
    const accessToken = await this.tokens.signAccessToken(user);
    return { user, accessToken, refreshToken: rotated.refreshToken };
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (refreshToken) await this.tokens.revokeByToken(refreshToken);
  }

  private async startSession(user: PublicUser): Promise<Session> {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokens.signAccessToken(user),
      this.tokens.issueRefreshToken(user.id),
    ]);
    return { user, accessToken, refreshToken };
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function emailTaken() {
  return new ConflictException(
    apiError(
      HttpStatus.CONFLICT,
      ErrorCode.EMAIL_TAKEN,
      'Email is already registered',
    ),
  );
}
