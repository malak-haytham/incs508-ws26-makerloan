/**
 * Idempotent synthetic demo data for local development.
 * All seeded accounts use the test-only password "Password123".
 */
import { createHash } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model, Types } from 'mongoose';
import { AuditLog, AuditLogDocument } from './audit/schemas/audit-log.schema';
import { AppModule } from './app.module';
import { Role } from './common/enums/role.enum';
import { Equipment, EquipmentCondition, EquipmentDocument, EquipmentStatus } from './equipment/schemas/equipment.schema';
import { Loan, LoanDocument, LoanStatus } from './loans/schemas/loan.schema';
import { Notification, NotificationDocument } from './notifications/schemas/notification.schema';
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
    const auditLogs = app.get<Model<AuditLogDocument>>(getModelToken(AuditLog.name));
    const notifications = app.get<Model<NotificationDocument>>(getModelToken(Notification.name));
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

    const auditFixtures: {
      key: string;
      action: string;
      actorId: string;
      entityType: string;
      entityId: string;
      metadata: Record<string, string | number>;
      occurredAt: Date;
    }[] = [
      {
        key: 'checkout-active-laptop',
        action: 'CHECK_OUT',
        actorId: String(desk._id),
        entityType: 'Loan',
        entityId: activeLoan.id,
        metadata: {
          equipmentId: String(activeEquipment._id),
          borrowerId: String(student._id),
          dueDate: activeLoan.dueDate.toISOString(),
        },
        occurredAt: activeLoan.checkedOutAt,
      },
    ];

    for (const fixture of returnedLoans) {
      const loan = await loans.findById(fixtureId(fixture.key)).exec();
      if (!loan) throw new Error(`Required demo loan is missing: ${fixture.key}`);

      auditFixtures.push(
        {
          key: `checkout-${fixture.key}`,
          action: 'CHECK_OUT',
          actorId: String(loan.issuedBy),
          entityType: 'Loan',
          entityId: loan.id,
          metadata: {
            equipmentId: String(loan.equipment),
            borrowerId: String(loan.borrower),
            dueDate: loan.dueDate.toISOString(),
          },
          occurredAt: loan.checkedOutAt,
        },
        {
          key: `checkin-${fixture.key}`,
          action: 'CHECK_IN',
          actorId: String(loan.receivedBy),
          entityType: 'Loan',
          entityId: loan.id,
          metadata: { equipmentId: String(loan.equipment), condition: String(loan.conditionIn) },
          occurredAt: loan.returnedAt ?? daysAgo(fixture.returnedDaysAgo),
        },
      );

      const borrower = fixture.borrower;
      const item = fixture.equipment;
      const flaggedAt = new Date(loan.dueDate.getTime() + 60_000);
      const remindedAt = new Date(flaggedAt.getTime() + 2 * 60_000);
      const subject = `MakerLoan: "${item.name}" is overdue`;
      const message = `Hello ${borrower.fullName}, the item "${item.name}" was due on ${loan.dueDate.toISOString()}. Please return it to the makerspace loan desk.`;

      auditFixtures.push(
        {
          key: `overdue-flag-${fixture.key}`,
          action: 'OVERDUE_FLAGGED',
          actorId: 'system',
          entityType: 'Loan',
          entityId: loan.id,
          metadata: { dueDate: loan.dueDate.toISOString(), requirement: 'R10' },
          occurredAt: flaggedAt,
        },
        {
          key: `overdue-reminder-${fixture.key}`,
          action: 'OVERDUE_REMINDER_SENT',
          actorId: 'system',
          entityType: 'Loan',
          entityId: loan.id,
          metadata: {
            channel: 'email',
            to: borrower.email,
            flaggedAt: flaggedAt.toISOString(),
            sentAt: remindedAt.toISOString(),
            delayMs: remindedAt.getTime() - flaggedAt.getTime(),
            requirement: 'R11,R12',
          },
          occurredAt: remindedAt,
        },
      );

      await notifications.updateOne(
        { _id: fixtureId(`notification:overdue-reminder:${fixture.key}`) },
        {
          $setOnInsert: {
            userId: String(borrower._id),
            type: 'OVERDUE_REMINDER',
            message,
            read: false,
            metadata: {
              channel: 'email',
              to: borrower.email,
              subject,
              loanId: loan.id,
            },
            createdAt: remindedAt,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (const fixture of [
      { key: 'certified', borrower: certifiedBorrower },
      { key: 'lecturer', borrower: lecturer },
    ]) {
      const briefing = await briefings.findOne({ user: fixture.borrower._id }).exec();
      if (!briefing) throw new Error(`Required demo briefing is missing: ${fixture.key}`);
      auditFixtures.push({
        key: `safety-briefing-${fixture.key}`,
        action: 'SAFETY_BRIEFING_RECORDED',
        actorId: String(briefing.recordedBy),
        entityType: 'SafetyBriefing',
        entityId: briefing.id,
        metadata: {
          borrowerId: String(fixture.borrower._id),
          briefedAt: briefing.briefedAt.toISOString(),
        },
        occurredAt: briefing.briefedAt,
      });
    }

    const drill = getItem('Cordless Drill');
    const safetyFailureNotificationId = fixtureId('notification:safety-briefing-failed:student');
    await notifications.updateOne(
      { _id: safetyFailureNotificationId },
      {
        $setOnInsert: {
          userId: String(student._id),
          type: 'SAFETY_BRIEFING_FAILED',
          message: `Check-out of "${drill.name}" was blocked: no safety briefing recorded.`,
          read: false,
          metadata: { equipmentId: String(drill._id) },
        },
      },
      { upsert: true },
    ).exec();

    for (const fixture of auditFixtures) {
      await auditLogs.updateOne(
        { _id: fixtureId(`audit:${fixture.key}`) },
        {
          $setOnInsert: {
            action: fixture.action,
            actorId: fixture.actorId,
            entityType: fixture.entityType,
            entityId: fixture.entityId,
            metadata: fixture.metadata,
            createdAt: fixture.occurredAt,
          },
        },
        { upsert: true },
      ).exec();
    }

    const counts = await Promise.all([
      auditLogs.countDocuments({ _id: { $in: auditFixtures.map((fixture) => fixtureId(`audit:${fixture.key}`)) } }),
      equipment.countDocuments(),
      reservations.countDocuments(),
      loans.countDocuments(),
      briefings.countDocuments(),
      notifications.countDocuments({
        _id: {
          $in: [
            safetyFailureNotificationId,
            ...returnedLoans.map((fixture) => fixtureId(`notification:overdue-reminder:${fixture.key}`)),
          ],
        },
      }),
    ]);
    console.log(
      `Seed complete: demo users verified; ${counts[1]} equipment items, ${counts[2]} reservations, ${counts[3]} loans, ${counts[4]} safety briefings, ${counts[0]} audit events, and ${counts[5]} notifications.`,
    );
  } finally {
    await app.close();
  }
}

run().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
