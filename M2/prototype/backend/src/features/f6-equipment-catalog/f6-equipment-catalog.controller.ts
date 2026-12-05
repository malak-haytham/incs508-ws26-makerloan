import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { F6EquipmentCatalogService } from './f6-equipment-catalog.service';
import { CreateItemDto } from './dto/create-item.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('F6 Equipment Catalog')
@ApiCookieAuth('access_token')
@Controller('catalog')
export class F6EquipmentCatalogController {
  constructor(private readonly service: F6EquipmentCatalogService) {}

  @Get()
  @Roles(Role.DESK_ASSISTANT, Role.MANAGER)
  @ApiOperation({
    summary: 'List all catalog items',
    description: 'F6: staff see every item, including retired ones.',
  })
  @ApiResponse({ status: 200, description: 'Returns all equipment.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  list() {
    return this.service.list();
  }

  // R16 (Malak): add an item
  @Post()
  @Roles(Role.DESK_ASSISTANT, Role.MANAGER)
  @ApiOperation({
    summary: 'Add an item to the catalog',
    description:
      'R16: add an item with its category, whether it can leave the makerspace, and whether it needs a safety briefing.',
  })
  @ApiResponse({ status: 201, description: 'Item created.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  addItem(@Body() dto: CreateItemDto, @CurrentUser() user: any) {
    return this.service.addItem(dto, user._id || user.id);
  }
}