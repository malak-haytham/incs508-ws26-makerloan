/**
 * Idempotent synthetic demo data for local development.
 * All seeded accounts use the test-only password "Password123".
 */
import { createHash } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model, Types } from 'mongoose';
import { AppModule } from './app.module';
import { Role } from './common/enums/role.enum';
import { Equipment, EquipmentCondition, EquipmentDocument, EquipmentStatus } from './equipment/schemas/equipment.schema';
import { Loan, LoanDocument, LoanStatus } from './loans/schemas/loan.schema';
import { Reservation, ReservationDocument, ReservationStatus } from './reservations/schemas/reservation.schema';
import { SafetyBriefing, SafetyBriefingDocument } from './safety/schemas/safety-briefing.schema';
import { UserDocument } from './users/schemas/user.schema';
import { UsersService } from './users/users.service';

const fixtureId = (key: string) =>
  new Types.ObjectId(createHash('sha256').update(`makerloan-m2-demo:${key}`).digest().subarray(0, 12));

const utcDayOffset = (offset: number) => {
  const date = new Date();
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + offset));
};

const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });

  try {
    const users = app.get(UsersService);
    const equipment = app.get<Model<EquipmentDocument>>(getModelToken(Equipment.name));
    const loans = app.get<Model<LoanDocument>>(getModelToken(Loan.name));
    const reservations = app.get<Model<ReservationDocument>>(getModelToken(Reservation.name));
    const briefings = app.get<Model<SafetyBriefingDocument>>(getModelToken(SafetyBriefing.name));
    const passwordHash = await bcrypt.hash('Password123', 10);

    const seedUsers: [string, string, Role, boolean][] = [
      ['student', 'Sara Student', Role.STUDENT, false],
      ['certified', 'Cem Certified', Role.STUDENT, true],
      ['staff', 'Stefan Staff', Role.STAFF, false],
      ['lecturer', 'Lea Hoffmann', Role.LECTURER, true],
      ['desk', 'Dana Desk', Role.DESK_ASSISTANT, true],
      ['manager', 'Jonas Richter', Role.MANAGER, true],
      ['safety', 'Grace Okafor', Role.SAFETY_OFFICER, true],
    ];
    const demoUsers = new Map<string, UserDocument>();

    for (const [index, [key, fullName, role, safetyCertified]] of seedUsers.entries()) {
      const email = `${key}@giu-uni.de`;
      let user = await users.findByEmailWithSecrets(email);
      if (!user) {
        user = await users.create({
          universityId: `U${1000 + index}`,
          fullName,
          email,
          passwordHash,
          role,
          safetyCertified,
        });
      }
      if (user.role !== role) {
        throw new Error(`Demo account ${email} has role ${user.role}; expected ${role}`);
      }
      demoUsers.set(key, user);
    }

    const getUser = (key: string) => {
      const user = demoUsers.get(key);
      if (!user) throw new Error(`Required demo account is missing: ${key}`);
      return user;
    };

    const safetyOfficer = getUser('safety');
    for (const key of ['certified', 'lecturer']) {
      const borrower = getUser(key);
      if (!(await briefings.exists({ user: borrower._id }))) {
        await briefings.create({
          _id: fixtureId(`briefing:${key}`),
          user: borrower._id,
          recordedBy: safetyOfficer._id,
          briefedAt: daysAgo(45),
        });
      }
      if (!borrower.safetyCertified) {
        borrower.safetyCertified = true;
        await borrower.save();
      }
    }

    const catalogFixtures = [
      { name: 'Arduino Starter Kit', category: 'Electronics kit', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'Electronics shelf A' },
      { name: 'Canon EOS Camera', category: 'Camera', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'Media cabinet' },
      { name: 'Oscilloscope', category: 'Measuring instrument', canLeaveMakerspace: false, requiresSafetyBriefing: false, location: 'Electronics bench 2' },
      { name: 'Meta Quest VR Headset', category: 'VR headset', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'Media cabinet' },
      { name: 'Cordless Drill', category: 'Power tool', canLeaveMakerspace: true, requiresSafetyBriefing: true, location: 'Tool cabinet' },
      { name: 'Jigsaw', category: 'Power tool', canLeaveMakerspace: false, requiresSafetyBriefing: true, location: 'Tool cabinet' },
      { name: 'Loaner Laptop', category: 'Laptop', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'IT cabinet' },
      { name: 'MakerLoan Demo Laptop', category: 'Laptop', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'IT cabinet' },
      { name: 'MakerLoan Demo Camera Kit', category: 'Camera', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'Media cabinet' },
      { name: 'MakerLoan Demo Electronics Kit', category: 'Electronics kit', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'Electronics shelf B' },
      { name: 'MakerLoan Demo Microphone Kit', category: 'Audio equipment', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'Media cabinet' },
      { name: 'MakerLoan Demo Soldering Station', category: 'Electronics tool', canLeaveMakerspace: false, requiresSafetyBriefing: true, location: 'Electronics bench 1' },
      { name: 'MakerLoan Demo 3D Printer', category: 'Fabrication machine', canLeaveMakerspace: false, requiresSafetyBriefing: false, location: 'Fabrication room' },
      { name: 'MakerLoan Demo Retired Camera', category: 'Camera', canLeaveMakerspace: true, requiresSafetyBriefing: false, location: 'Retired equipment shelf', status: EquipmentStatus.RETIRED },
    ];
    const catalog = new Map<string, EquipmentDocument>();
    const manager = getUser('manager');

    for (const fixture of catalogFixtures) {
      let item = await equipment.findOne({ name: fixture.name }).exec();
      if (!item) {
        item = await equipment.create({
          ...fixture,
          condition: EquipmentCondition.GOOD,
          lastModifiedBy: manager._id,
        });
      }
      catalog.set(fixture.name, item);
    }

    const getItem = (name: string) => {
      const item = catalog.get(name);
      if (!item) throw new Error(`Required demo equipment is missing: ${name}`);
      return item;
    };

    const desk = getUser('desk');
    const student = getUser('student');
    const certifiedBorrower = getUser('certified');
    const lecturer = getUser('lecturer');
    const activeEquipment = getItem('MakerLoan Demo Laptop');
    const camera = getItem('MakerLoan Demo Camera Kit');
    const electronicsKit = getItem('MakerLoan Demo Electronics Kit');
    const microphoneKit = getItem('MakerLoan Demo Microphone Kit');

    const activeLoanId = fixtureId('loan-active-laptop');
    let activeLoan = await loans.findById(activeLoanId).exec();
    if (!activeLoan) {
      activeLoan = await loans.create({
        _id: activeLoanId,
        equipment: activeEquipment._id,
        borrower: student._id,
        issuedBy: desk._id,
        checkedOutAt: daysAgo(2),
        dueDate: daysFromNow(5),
        conditionOut: EquipmentCondition.GOOD,
        status: LoanStatus.ACTIVE,
      });
    } else if (activeLoan.status === LoanStatus.ACTIVE && activeLoan.dueDate <= new Date()) {
      activeLoan.dueDate = daysFromNow(5);
      activeLoan.checkedOutAt = daysAgo(2);
      await activeLoan.save();
    }

    if (activeLoan.status === LoanStatus.ACTIVE) {
      const holderId = String(activeEquipment.currentHolder ?? '');
      if (
        activeEquipment.status !== EquipmentStatus.ON_LOAN ||
        holderId !== String(student._id) ||
        activeEquipment.location !== 'With borrower'
      ) {
        await equipment.updateOne(
          { _id: activeEquipment._id },
          {
            $set: {
              status: EquipmentStatus.ON_LOAN,
              currentHolder: student._id,
              location: 'With borrower',
              lastModifiedBy: desk._id,
            },
          },
        );
      }
    }

    const returnedLoans = [
      {
        key: 'loan-returned-electronics',
        equipment: electronicsKit,
        borrower: certifiedBorrower,
        checkedOutDaysAgo: 18,
        dueDaysAgo: 11,
        returnedDaysAgo: 10,
      },
      {
        key: 'loan-returned-camera',
        equipment: camera,
        borrower: lecturer,
        checkedOutDaysAgo: 9,
        dueDaysAgo: 4,
        returnedDaysAgo: 3,
      },
    ];

    for (const fixture of returnedLoans) {
      const id = fixtureId(fixture.key);
      if (!(await loans.exists({ _id: id }))) {
        await loans.create({
          _id: id,
          equipment: fixture.equipment._id,
          borrower: fixture.borrower._id,
          issuedBy: desk._id,
          checkedOutAt: daysAgo(fixture.checkedOutDaysAgo),
          dueDate: daysAgo(fixture.dueDaysAgo),
          returnedAt: daysAgo(fixture.returnedDaysAgo),
          receivedBy: desk._id,
          conditionOut: EquipmentCondition.GOOD,
          conditionIn: EquipmentCondition.GOOD,
          status: LoanStatus.RETURNED,
        });
      }
    }

    const reservationsToSeed = [
      { key: 'reservation-today-camera', equipment: camera, borrower: student, dayOffset: 0 },
      { key: 'reservation-future-microphone', equipment: microphoneKit, borrower: certifiedBorrower, dayOffset: 3 },
    ];

    for (const fixture of reservationsToSeed) {
      const id = fixtureId(fixture.key);
      let reservation = await reservations.findById(id).exec();
      if (!reservation) {
        reservation = await reservations.create({
          _id: id,
          equipment: fixture.equipment._id,
          borrower: fixture.borrower._id,
          reservedFor: utcDayOffset(fixture.dayOffset),
          status: ReservationStatus.ACTIVE,
        });
      } else if (
        reservation.status === ReservationStatus.ACTIVE &&
        reservation.reservedFor < utcDayOffset(fixture.dayOffset)
      ) {
        reservation.reservedFor = utcDayOffset(fixture.dayOffset);
        await reservation.save();
      }
    }

    const counts = await Promise.all([
      users.findByEmailWithSecrets('student@giu-uni.de'),
      equipment.countDocuments(),
      reservations.countDocuments(),
      loans.countDocuments(),
      briefings.countDocuments(),
    ]);
    console.log(
      `Seed complete: demo users verified; ${counts[1]} equipment items, ${counts[2]} reservations, ${counts[3]} loans, and ${counts[4]} safety briefings.`,
    );
  } finally {
    await app.close();
  }
}

run().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
