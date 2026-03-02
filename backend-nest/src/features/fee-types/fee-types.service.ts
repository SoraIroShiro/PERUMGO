/* eslint-disable prettier/prettier */
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { FeeType, Prisma } from '@prisma/client';

import { PrismaService } from '../../shared/database/prisma.service.js';
import { CreateFeeTypeDto } from './dto/create-fee-type.dto.js';
import { UpdateFeeTypeDto } from './dto/update-fee-type.dto.js';

@Injectable()
export class FeeTypesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<FeeType[]> {
    return this.prisma.feeType.findMany({ orderBy: { id: 'desc' } });
  }

  async findOne(id: number): Promise<FeeType> {
    const feeType = await this.prisma.feeType.findUnique({ where: { id } });
    if (!feeType) throw new NotFoundException('Fee type not found');
    return feeType;
  }

  async create(dto: CreateFeeTypeDto): Promise<FeeType> {
    const data: Prisma.FeeTypeCreateInput = {
      code: dto.code,
      name: dto.name,
      defaultAmount: dto.defaultAmount ? new Prisma.Decimal(dto.defaultAmount) : new Prisma.Decimal(0),
      isActive: dto.isActive ?? true,
    };

    try {
      return await this.prisma.feeType.create({ data });
    } catch {
      throw new ConflictException('code already exists');
    }
  }

  async update(id: number, dto: UpdateFeeTypeDto): Promise<FeeType> {
    await this.findOne(id);

    const data: Prisma.FeeTypeUpdateInput = {
      code: dto.code,
      name: dto.name,
      defaultAmount: dto.defaultAmount ? new Prisma.Decimal(dto.defaultAmount) : undefined,
      isActive: dto.isActive,
    };

    return this.prisma.feeType.update({ where: { id }, data });
  }

  async remove(id: number): Promise<{ deleted: true }> {
    await this.findOne(id);
    await this.prisma.feeType.delete({ where: { id } });
    return { deleted: true };
  }

  // seed helper
  async ensureDefaults(): Promise<{ created: number }> {
    const defaults = [
      { code: 'SECURITY', name: 'Iuran Satpam' },
      { code: 'CLEANING', name: 'Iuran Kebersihan' },
    ];

    let created = 0;

    for (const d of defaults) {
      const exists = await this.prisma.feeType.findUnique({ where: { code: d.code } });
      if (!exists) {
        await this.prisma.feeType.create({
          data: {
            code: d.code,
            name: d.name,
            defaultAmount: new Prisma.Decimal(0),
            isActive: true,
          },
        });
        created += 1;
      }
    }

    return { created };
  }
}