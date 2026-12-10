import { Controller, Get } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { RoomsService } from '../services/rooms.service.js';

@ApiTags('rooms')
@ApiCookieAuth()
@Controller('equipment')
export class EquipmentController {
  constructor(private readonly rooms: RoomsService) {}

  // Keys for the equipment filter; labels are translated on the frontend
  @Get()
  @ApiOkResponse({
    type: [String],
    example: ['projector', 'tv', 'video_call', 'whiteboard'],
  })
  list(): Promise<string[]> {
    return this.rooms.listEquipment();
  }
}
