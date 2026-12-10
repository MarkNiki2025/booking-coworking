import { Module } from '@nestjs/common';
import { EquipmentController } from './controllers/equipment.controller.js';
import { RoomsController } from './controllers/rooms.controller.js';
import { RoomsService } from './services/rooms.service.js';

@Module({
  controllers: [RoomsController, EquipmentController],
  providers: [RoomsService],
})
export class RoomsModule {}
