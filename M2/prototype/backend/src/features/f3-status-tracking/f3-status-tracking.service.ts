import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdateStatusDto } from './dto/update-status.dto';
import { Equipment, EquipmentStatus } from '../../equipment/schemas/equipment.schema';

@Injectable()
export class F3StatusTrackingService {
  constructor(
    @InjectModel(Equipment.name) private equipmentModel: Model<Equipment>,
  ) {}

  async getAllEquipment(includeRetired = false) {
    const filter = includeRetired ? {} : { status: { $ne: EquipmentStatus.RETIRED } };
    return this.equipmentModel.find(filter).sort({ name: 1 }).exec();
  }

  // R07: View current status and physical location
  async getStatus(equipmentId: string) {
    const item = await this.equipmentModel.findById(equipmentId).exec();
    if (!item) throw new NotFoundException('Equipment not found');
    
    return { 
      id: item._id, 
      name: item.name, 
      status: item.status, 
      location: item.location,
      currentHolder: item.currentHolder,
      lastModifiedBy: item.lastModifiedBy,
      updatedAt: item.updatedAt 
    };
  }

  // R08 & R09: Update status/location
  async updateStatus(equipmentId: string, dto: UpdateStatusDto, userId: string) {
    const item = await this.equipmentModel
      .findOneAndUpdate(
        { _id: equipmentId, status: { $ne: EquipmentStatus.RETIRED } },
        { 
          status: dto.status, 
          location: dto.location,
          lastModifiedBy: userId 
        },
        { new: true },
      )
      .exec();
      
    if (!item) throw new NotFoundException('Equipment not found');
    
    return { 
      id: item._id,
      name: item.name,
      status: item.status, 
      location: item.location,
      lastModifiedBy: item.lastModifiedBy, // The staff ID
      updatedAt: item.updatedAt           // The time (R09)
    };
  }
}