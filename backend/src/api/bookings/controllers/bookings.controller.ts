import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { RequestUser } from '../../../common/types/auth.types.js';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { BookingsService } from '../services/bookings.service.js';
import {
  BookingResponseDto,
  BookingsPageDto,
  MyBookingsPageDto,
} from '../dto/booking-response.dto.js';
import {
  AllBookingsQueryDto,
  MyBookingsQueryDto,
} from '../dto/bookings-query.dto.js';
import { CreateBookingDto } from '../dto/create-booking.dto.js';
import { ScheduleQueryDto } from '../dto/schedule-query.dto.js';
import { ScheduleResponseDto } from '../dto/schedule-response.dto.js';

@ApiTags('bookings')
@ApiCookieAuth()
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  @ApiCreatedResponse({ type: BookingResponseDto })
  @ApiBadRequestResponse({
    description:
      'BOOKING_IN_PAST | BOOKING_INVALID_STEP | BOOKING_INVALID_DURATION | BOOKING_OUTSIDE_HOURS',
  })
  @ApiConflictResponse({
    description:
      'BOOKING_CONFLICT (with `suggestions`: nearest free slots) | ROOM_INACTIVE',
  })
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateBookingDto) {
    return this.bookings.create(user, dto);
  }

  @Get('schedule')
  @ApiOkResponse({ type: ScheduleResponseDto })
  schedule(@CurrentUser() user: RequestUser, @Query() query: ScheduleQueryDto) {
    return this.bookings.schedule(user, query);
  }

  @Get('my')
  @ApiOkResponse({ type: MyBookingsPageDto })
  listMine(
    @CurrentUser() user: RequestUser,
    @Query() query: MyBookingsQueryDto,
  ) {
    return this.bookings.listMine(user, query);
  }

  @AdminOnly()
  @Get()
  @ApiOkResponse({ type: BookingsPageDto })
  listAll(@Query() query: AllBookingsQueryDto) {
    return this.bookings.listAll(query);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: BookingResponseDto })
  @ApiForbiddenResponse({ description: 'BOOKING_NOT_OWNED' })
  @ApiConflictResponse({
    description:
      'BOOKING_CANCEL_TOO_LATE | BOOKING_ALREADY_CANCELLED | BOOKING_ALREADY_ENDED',
  })
  cancel(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.bookings.cancel(user, id);
  }
}
