import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { RequestUser } from '../../auth/auth.types.js';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import type Paginated from '../../../common/pagination/types.js';
import { Role } from '../../../generated/prisma/client.js';
import { CreateRoomDto } from '../dto/create-room.dto.js';
import { RoomQueryDto } from '../dto/room-query.dto.js';
import { RoomResponseDto } from '../dto/room-response.dto.js';
import { UpdateRoomDto } from '../dto/update-room.dto.js';
import { RoomsService } from '../services/rooms.service.js';

@ApiTags('rooms')
@ApiCookieAuth()
@Controller('rooms')
export class RoomsController {
  constructor(private readonly rooms: RoomsService) {}

  @Get()
  @ApiOkResponse({
    description: 'Paginated list: { items, total, page, pageSize, totalPages }',
  })
  list(
    @Query() query: RoomQueryDto,
    @CurrentUser() user: RequestUser,
  ): Promise<Paginated<RoomResponseDto>> {
    return this.rooms.list(query, user.role === Role.ADMIN);
  }

  @Get(':id')
  @ApiOkResponse({ type: RoomResponseDto })
  get(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<RoomResponseDto> {
    return this.rooms.get(id, user.role === Role.ADMIN);
  }

  @AdminOnly()
  @Post()
  @ApiOkResponse({ type: RoomResponseDto })
  create(@Body() dto: CreateRoomDto): Promise<RoomResponseDto> {
    return this.rooms.create(dto);
  }

  // Also used to disable a room: { "isActive": false }
  @AdminOnly()
  @Patch(':id')
  @ApiOkResponse({ type: RoomResponseDto })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRoomDto,
  ): Promise<RoomResponseDto> {
    return this.rooms.update(id, dto);
  }
}
