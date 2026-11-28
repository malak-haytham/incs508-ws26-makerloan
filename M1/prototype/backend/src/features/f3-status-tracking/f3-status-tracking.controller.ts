import { Controller, Get, Patch, Param, Body } from '@nestjs/common';
import { ApiCookieAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { F3StatusTrackingService } from './f3-status-tracking.service';
import { UpdateStatusDto } from './dto/update-status.dto';

@ApiTags('F3 Item Status & Tracking')
@ApiCookieAuth('access_token')
@Controller('tracking')
export class F3StatusTrackingController {
  constructor(private readonly service: F3StatusTrackingService) {}

  // NEW ROUTE: This fetches all items for the frontend dropdown
  @Get('all')
  @ApiOperation({ summary: 'Get all equipment for dropdown' })
  @ApiResponse({ status: 200, description: 'Returns a list of all equipment.' })
  getAll() {
    return this.service.getAllEquipment();
  }

  // R07: View current status and physical location
  @Get(':id')
  @ApiOperation({ 
    summary: 'Get item status and location', 
    description: 'R07: View current status and physical location of equipment.' 
  })
  @ApiResponse({ status: 200, description: 'Returns status and location.' })
  @ApiResponse({ status: 404, description: 'Equipment not found.' })
  getStatus(@Param('id') id: string) {
    return this.service.getStatus(id);
  }

  // R08 & R09: Update status/location
  @Patch(':id')
  @ApiOperation({ 
    summary: 'Update item status and location', 
    description: 'R08 & R09: Update status/location and trigger audit log.' 
  })
  @ApiResponse({ status: 200, description: 'Status updated.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.service.updateStatus(id, dto);
  }
}