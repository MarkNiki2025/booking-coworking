import { PartialType } from '@nestjs/swagger';
import { CreateRoomDto } from './create-room.dto.js';

// All fields optional; `isActive: false` is how an admin disables a room
export class UpdateRoomDto extends PartialType(CreateRoomDto) {}
