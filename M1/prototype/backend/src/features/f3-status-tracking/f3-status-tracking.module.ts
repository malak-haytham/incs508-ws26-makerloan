import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { F3StatusTrackingController } from './f3-status-tracking.controller';
import { F3StatusTrackingService } from './f3-status-tracking.service';
import { Equipment, EquipmentSchema } from '../../equipment/schemas/equipment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Equipment.name, schema: EquipmentSchema }]),
  ],
  controllers: [F3StatusTrackingController],
  providers: [F3StatusTrackingService],
})
export class F3StatusTrackingModule {}