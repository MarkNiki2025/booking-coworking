import { Controller, Get } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { RequestUser } from '../../../common/types/auth.types.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { DashboardService } from '../services/dashboard.service.js';
import { DashboardResponseDto } from '../dto/dashboard-response.dto.js';

@ApiTags('dashboard')
@ApiCookieAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  @ApiOkResponse({ type: DashboardResponseDto })
  get(@CurrentUser() user: RequestUser) {
    return this.dashboard.get(user);
  }
}
