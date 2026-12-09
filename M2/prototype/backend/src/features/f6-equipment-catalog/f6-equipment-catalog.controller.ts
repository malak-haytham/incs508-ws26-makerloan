import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { F6EquipmentCatalogService } from './f6-equipment-catalog.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

// R19 (Mohamed): every endpoint below is limited to desk assistants and the manager.
// The global RolesGuard answers every other role with 403 before the service runs,
// so the catalog does not change.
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
  @ApiResponse({ status: 403, description: 'R19: only desk assistants and the manager may use the catalog; other roles get 403.' })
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
  @ApiResponse({ status: 403, description: 'R19: only desk assistants and the manager may use the catalog; other roles get 403.' })
  addItem(@Body() dto: CreateItemDto, @CurrentUser() user: any) {
    return this.service.addItem(dto, user._id || user.id);
  }

  // R18 (Arwa): retire an item
  @Patch(':id/retire')
  @Roles(Role.DESK_ASSISTANT, Role.MANAGER)
  @ApiOperation({
    summary: 'Retire an equipment item',
    description: 'R18: Removes an item from the catalog so it cannot be reserved or checked out.',
  })
  @ApiResponse({ status: 200, description: 'Item retired successfully.' })
  @ApiResponse({ status: 409, description: 'The item must be checked in before it can be retired.' })
  @ApiResponse({ status: 403, description: 'R19: only desk assistants and the manager may use the catalog; other roles get 403.' })
  @ApiResponse({ status: 404, description: 'Equipment not found.' })
  retireItem(@Param('id') id: string, @CurrentUser() user: any) {
    return this.service.retireItem(id, user._id || user.id);
  }

  // R17 (Renad): edit an existing item
  @Patch(':id')
  @Roles(Role.DESK_ASSISTANT, Role.MANAGER)
  @ApiOperation({
    summary: "Edit an item's details",
    description:
      'R17: change an existing item\'s category, whether it can leave the makerspace, and whether it needs a safety briefing.',
  })
  @ApiResponse({ status: 200, description: 'Item updated.' })
  @ApiResponse({ status: 400, description: 'Invalid input or item id.' })
  @ApiResponse({ status: 403, description: 'R19: only desk assistants and the manager may use the catalog; other roles get 403.' })
  @ApiResponse({ status: 404, description: 'Item not found.' })
  updateItem(@Param('id') id: string, @Body() dto: UpdateItemDto, @CurrentUser() user: any) {
    return this.service.updateItem(id, dto, user._id || user.id);
  }
}