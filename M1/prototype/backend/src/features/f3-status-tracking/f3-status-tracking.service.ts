import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdateStatusDto } from './dto/update-status.dto';
import { Equipment } from '../../equipment/schemas/equipment.schema';

@Injectable()
export class F3StatusTrackingService {
  constructor(
    @InjectModel(Equipment.name) private equipmentModel: Model<Equipment>,
  ) {}

  // NEW: Fetch all equipment so the frontend dropdown works
  async getAllEquipment() {
    return this.equipmentModel.find().exec();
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
      lastModifiedBy: item.lastModifiedBy // Added for R09
    };
  }

  // R08 & R09: Update status/location and save the staff ID
  async updateStatus(equipmentId: string, dto: UpdateStatusDto, userId: string) {
    const item = await this.equipmentModel
      .findByIdAndUpdate(
        equipmentId,
        { 
          status: dto.status, 
          location: dto.location,
          lastModifiedBy: userId // <--- This saves the user ID (R09)
        },
        { new: true },
      )
      .exec();
      
    if (!item) throw new NotFoundException('Equipment not found');
    return { 
      id: item._id, 
      status: item.status, 
      location: item.location,
      lastModifiedBy: item.lastModifiedBy // Returns the ID to Swagger
    };
  }
}