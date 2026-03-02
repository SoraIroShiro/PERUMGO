/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Resident } from '@prisma/client';

import { PrismaService } from '../../shared/database/prisma.service.js';
import { CreateResidentDto } from './dto/create-resident.dto.js';
import { UpdateResidentDto } from './dto/update-resident.dto.js';

@Injectable()
export class ResidentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Resident[]> {
    return this.prisma.resident.findMany({
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number): Promise<Resident> {
    const resident = await this.prisma.resident.findUnique({ where: { id } });
    if (!resident) throw new NotFoundException('Resident not found');
    return resident;
  }

  async create(dto: CreateResidentDto): Promise<Resident> {
    const data: Prisma.ResidentCreateInput = {
      fullName: dto.fullName,
      phone: dto.phone ?? null,
      ktpPhotoUrl: dto.ktpPhotoUrl ?? null,
      occupantStatus: dto.occupantStatus,
      maritalStatus: dto.maritalStatus,
    };

    return this.prisma.resident.create({ data });
  }

  async update(id: number, dto: UpdateResidentDto): Promise<Resident> {
    await this.findOne(id);

    const data: Prisma.ResidentUpdateInput = {
      fullName: dto.fullName,
      phone: dto.phone ?? undefined,
      ktpPhotoUrl: dto.ktpPhotoUrl ?? undefined,
      occupantStatus: dto.occupantStatus,
      maritalStatus: dto.maritalStatus,
    };

    return this.prisma.resident.update({
      where: { id },
      data,
    });
  }

  async remove(id: number): Promise<{ deleted: true }> {
    await this.findOne(id);
    await this.prisma.resident.delete({ where: { id } });
    return { deleted: true };
  }
}