import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../generated/prisma/client.js';

// Describes the user object in Swagger; tokens never appear in the body, only in cookies
export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: Role })
  role: Role;
}
