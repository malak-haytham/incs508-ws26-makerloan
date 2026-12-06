import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/** R17 (Renad): edit an existing catalog item's details. */
export class UpdateItemDto {
  @ApiPropertyOptional({ example: 'power tool', description: 'R17: new item category.' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  category?: string;

  @ApiPropertyOptional({ example: false, description: 'R17: true = take-home, false = in-house use only.' })
  @IsOptional()
  @IsBoolean()
  canLeaveMakerspace?: boolean;

  @ApiPropertyOptional({ example: true, description: 'R17: true = a safety briefing is required before check-out (R14).' })
  @IsOptional()
  @IsBoolean()
  requiresSafetyBriefing?: boolean;
}