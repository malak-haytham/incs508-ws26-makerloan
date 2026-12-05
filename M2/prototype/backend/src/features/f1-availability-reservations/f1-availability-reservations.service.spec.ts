import assert from 'node:assert/strict';
import test from 'node:test';
import { Model, Types } from 'mongoose';
import { Equipment, EquipmentDocument, EquipmentStatus } from '../../equipment/schemas/equipment.schema';
import { Reservation, ReservationDocument } from '../../reservations/schemas/reservation.schema';
import { SearchAvailabilityDto } from './dto/search-availability.dto';
import { F1AvailabilityReservationsService } from './f1-availability-reservations.service';

test('availability results include the catalog update timestamp for R20 evidence', async () => {
  const updatedAt = new Date('2026-12-05T10:00:00.000Z');
  const item = {
    _id: new Types.ObjectId(),
    name: 'Cordless drill',
    category: 'Power tool',
    canLeaveMakerspace: true,
    requiresSafetyBriefing: true,
    location: 'Makerspace shelf',
    status: EquipmentStatus.AVAILABLE,
    updatedAt,
  };
  const legacyItem = {
    ...item,
    _id: new Types.ObjectId(),
    name: 'Legacy item',
    updatedAt: undefined,
  };
  const equipmentModel = {
    find: () => ({
      sort: () => ({
        lean: async () => [item, legacyItem],
      }),
    }),
  };
  const reservationModel = {
    find: () => ({
      select: () => ({
        lean: async () => [],
      }),
    }),
  };
  const service = new F1AvailabilityReservationsService(
    equipmentModel as unknown as Model<EquipmentDocument>,
    reservationModel as unknown as Model<ReservationDocument>,
  );

  const result = await service.search(new SearchAvailabilityDto());

  assert.equal(result[0].updatedAt, updatedAt.toISOString());
  assert.equal(result[1].updatedAt, null);
});
