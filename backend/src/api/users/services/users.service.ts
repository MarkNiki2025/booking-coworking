import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Role } from '../../../generated/prisma/client.js';

/** User data that is safe to send to the client (no password hash). */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

const publicFields = { id: true, name: true, email: true, role: true } as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<PublicUser | null> {
    return this.prisma.user.findUnique({ where: { id }, select: publicFields });
  }

  /** The only method that returns the password hash; used for login only. */
  findByEmailWithPassword(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: { ...publicFields, passwordHash: true },
    });
  }

  create(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<PublicUser> {
    return this.prisma.user.create({ data, select: publicFields });
  }
}
