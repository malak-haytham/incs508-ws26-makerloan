import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { Equipment, EquipmentStatus } from '../../equipment/schemas/equipment.schema';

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

  // R18 (Arwa): retire an item
  async retireItem(id: string, userId: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('Invalid item id');
    
    const updated = await this.equipmentModel
      .findOneAndUpdate(
        { _id: id, status: { $ne: EquipmentStatus.ON_LOAN } },
        { status: EquipmentStatus.RETIRED, lastModifiedBy: userId },
        { new: true }
      )
      .exec();
      
    if (!updated) {
      if (await this.equipmentModel.exists({ _id: id })) {
        throw new ConflictException('Check the item in before retiring it.');
      }
      throw new NotFoundException('Item not found');
    }
    return updated;
  }

  // R17 (Renad): edit an existing item's category, take-home flag and safety flag
  async updateItem(id: string, dto: UpdateItemDto, userId: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('Invalid item id');
    const updated = await this.equipmentModel
      .findByIdAndUpdate(id, { ...dto, lastModifiedBy: userId }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('Item not found');
    return updated;
  }
}