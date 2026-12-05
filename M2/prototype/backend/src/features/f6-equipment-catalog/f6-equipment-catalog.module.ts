import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { F6EquipmentCatalogController } from './f6-equipment-catalog.controller';
import { F6EquipmentCatalogService } from './f6-equipment-catalog.service';
import { Equipment, EquipmentSchema } from '../../equipment/schemas/equipment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Equipment.name, schema: EquipmentSchema }]),
  ],
  controllers: [F6EquipmentCatalogController],
  providers: [F6EquipmentCatalogService],
})
export class F6EquipmentCatalogModule {}