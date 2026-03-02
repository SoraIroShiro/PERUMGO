/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Payment, PaymentStatus, Prisma } from '@prisma/client';

import { PrismaService } from '../../shared/database/prisma.service.js';
import { BulkCreatePaymentsDto } from './dto/bulk-create-payments.dto.js';
import { CreatePaymentDto, PaymentStatusDto } from './dto/create-payment.dto.js';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto.js';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  private addMonths(
    year: number,
    month: number,
    add: number,
  ): { year: number; month: number } {
    const total = year * 12 + (month - 1) + add;
    const newYear = Math.floor(total / 12);
    const newMonth = (total % 12) + 1;
    return { year: newYear, month: newMonth };
  }

  async findByMonth(params: {
    year: number;
    month: number;
    houseId?: number;
    feeTypeId?: number;
  }): Promise<Payment[]> {
    const { year, month, houseId, feeTypeId } = params;

    return this.prisma.payment.findMany({
      where: {
        periodYear: year,
        periodMonth: month,
        houseId: houseId ?? undefined,
        feeTypeId: feeTypeId ?? undefined,
      },
      include: {
        house: true,
        resident: true,
        feeType: true,
      },
      orderBy: [{ houseId: 'asc' }, { feeTypeId: 'asc' }],
    });
  }

  async create(dto: CreatePaymentDto): Promise<Payment> {
    // ensure FK exists (biar error lebih jelas)
    const [house, resident, feeType] = await Promise.all([
      this.prisma.house.findUnique({ where: { id: dto.houseId } }),
      this.prisma.resident.findUnique({ where: { id: dto.residentId } }),
      this.prisma.feeType.findUnique({ where: { id: dto.feeTypeId } }),
    ]);
    if (!house) throw new NotFoundException('House not found');
    if (!resident) throw new NotFoundException('Resident not found');
    if (!feeType) throw new NotFoundException('Fee type not found');

    const status = dto.status ?? PaymentStatusDto.UNPAID;

    if (status === PaymentStatusDto.PAID && !dto.paidAt) {
      throw new BadRequestException('paidAt is required when status is PAID');
    }

    return this.prisma.payment.create({
      data: {
        houseId: dto.houseId,
        residentId: dto.residentId,
        feeTypeId: dto.feeTypeId,
        periodYear: dto.periodYear,
        periodMonth: dto.periodMonth,
        amount: new Prisma.Decimal(dto.amount),
        status: status as unknown as PaymentStatus,
        paidAt: dto.paidAt ? new Date(dto.paidAt) : null,
        note: dto.note ?? null,
      },
    });
  }

  async createBulk(dto: BulkCreatePaymentsDto) {
    const [house, resident, feeType] = await Promise.all([
      this.prisma.house.findUnique({ where: { id: dto.houseId } }),
      this.prisma.resident.findUnique({ where: { id: dto.residentId } }),
      this.prisma.feeType.findUnique({ where: { id: dto.feeTypeId } }),
    ]);
    if (!house) throw new NotFoundException('House not found');
    if (!resident) throw new NotFoundException('Resident not found');
    if (!feeType) throw new NotFoundException('Fee type not found');

    const months = dto.months ?? 12;
    if (months < 1) throw new BadRequestException('months must be >= 1');

    const data: Prisma.PaymentCreateManyInput[] = Array.from({ length: months }).map(
      (_, i) => {
        const p = this.addMonths(dto.startYear, dto.startMonth, i);
        return {
          houseId: dto.houseId,
          residentId: dto.residentId,
          feeTypeId: dto.feeTypeId,
          periodYear: p.year,
          periodMonth: p.month,
          amount: new Prisma.Decimal(dto.amount),
          status: PaymentStatus.UNPAID,
          paidAt: null,
          note: dto.note ?? null,
        };
      },
    );

    const result = await this.prisma.payment.createMany({
      data,
      skipDuplicates: true, // relies on uq_house_fee_period
    });

    return {
      requested: months,
      inserted: result.count,
      skipped: months - result.count,
    };
  }

  async updateStatus(id: bigint, dto: UpdatePaymentStatusDto) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');

    const isPaid = dto.status === PaymentStatusDto.PAID;
    const paidAt = isPaid ? (dto.paidAt ? new Date(dto.paidAt) : new Date()) : null;

    return this.prisma.payment.update({
      where: { id },
      data: {
        status: dto.status as unknown as PaymentStatus,
        paidAt,
      },
    });
  }

  async remove(id: bigint): Promise<{ deleted: true }> {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');

    await this.prisma.payment.delete({ where: { id } });
    return { deleted: true };
  }
}