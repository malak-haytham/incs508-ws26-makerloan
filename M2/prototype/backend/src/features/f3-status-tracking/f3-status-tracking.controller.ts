import { Controller, Get, Patch, Param, Body, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { F3StatusTrackingService } from './f3-status-tracking.service';
import { UpdateStatusDto } from './dto/update-status.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('F3 Item Status & Tracking')
@ApiCookieAuth('access_token')
@Controller('tracking')
export class F3StatusTrackingController {
  constructor(private readonly service: F3StatusTrackingService) {}

  // R07: Only desk staff and managers can view the list
  @Get('all')
  @Roles(Role.DESK_ASSISTANT, Role.MANAGER) 
  @ApiOperation({ summary: 'List equipment for tracking' })
  @ApiQuery({ name: 'includeRetired', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Returns a list of all equipment.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  getAll(@Query('includeRetired') includeRetired?: string) {
    return this.service.getAllEquipment(includeRetired === 'true');
  }

  // R07: Only desk staff and managers can view specific items
  @Get(':id')
  @Roles(Role.DESK_ASSISTANT, Role.MANAGER)
  @ApiOperation({ 
    summary: 'Get item status and location', 
    description: 'R07: View current status and physical location of equipment.' 
  })
  @ApiResponse({ status: 200, description: 'Returns status and location.' })
  @ApiResponse({ status: 404, description: 'Equipment not found.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  getStatus(@Param('id') id: string) {
    return this.service.getStatus(id);
  }

  // R08 & R09: Update status/location and record WHO did it
  @Patch(':id')
  @Roles(Role.DESK_ASSISTANT, Role.MANAGER)
  @ApiOperation({ 
    summary: 'Update item status and location', 
    description: 'R08 & R09: Update status/location and record the staff member who made the change.' 
  })
  @ApiResponse({ status: 200, description: 'Status updated.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  updateStatus(
    @Param('id') id: string, 
    @Body() dto: UpdateStatusDto,
    @CurrentUser() user: any 
  ) {
    return this.service.updateStatus(id, dto, user._id || user.id);
  }
}