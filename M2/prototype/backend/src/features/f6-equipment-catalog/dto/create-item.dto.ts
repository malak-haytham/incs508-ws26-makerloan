import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

/** R16 (Malak): add an item to the catalog. */
export class CreateItemDto {
  @ApiProperty({ example: 'Cordless drill', description: 'R16: item name.' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'power tool', description: 'R16: item category.' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: true, description: 'R16: true = take-home, false = in-house use only.' })
  @IsBoolean()
  canLeaveMakerspace: boolean;

  @ApiProperty({ example: true, description: 'R16: true = a safety briefing is required before check-out (R14).' })
  @IsBoolean()
  requiresSafetyBriefing: boolean;
}