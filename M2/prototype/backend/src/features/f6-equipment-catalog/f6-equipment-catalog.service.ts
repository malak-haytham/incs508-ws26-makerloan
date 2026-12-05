import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateItemDto } from './dto/create-item.dto';
import { Equipment } from '../../equipment/schemas/equipment.schema';

@Injectable()
export class F6EquipmentCatalogService {
  constructor(
    @InjectModel(Equipment.name) private equipmentModel: Model<Equipment>,
  ) {}

  async list() {
    return this.equipmentModel.find().sort({ name: 1 }).exec();
  }

  // R16 (Malak): add an item
  async addItem(dto: CreateItemDto, userId: string) {
    return this.equipmentModel.create({
      name: dto.name,
      category: dto.category,
      canLeaveMakerspace: dto.canLeaveMakerspace,
      requiresSafetyBriefing: dto.requiresSafetyBriefing,
      lastModifiedBy: userId,
    });
  }
}