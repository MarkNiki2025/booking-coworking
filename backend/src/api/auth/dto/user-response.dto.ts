import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../../generated/prisma/client.js';

export class UserResponseDto {
  id: string;
  name: string;
  email: string;
  // Prisma enums are plain objects: the plugin can't list their values
  @ApiProperty({ enum: Role })
  role: Role;
}
