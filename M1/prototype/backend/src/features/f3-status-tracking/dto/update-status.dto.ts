import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EquipmentStatus } from '../../../equipment/schemas/equipment.schema';

export class UpdateStatusDto {
  @ApiProperty({ enum: EquipmentStatus, description: 'The new status of the item' })
  @IsEnum(EquipmentStatus, { message: 'Status must be a valid equipment status' })
  @IsNotEmpty()
  status: EquipmentStatus;

  @ApiProperty({ description: 'The physical location', example: 'Shelf A' })
  @IsString()
  @IsNotEmpty()
  location: string;
}