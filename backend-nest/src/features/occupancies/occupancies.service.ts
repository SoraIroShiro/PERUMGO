/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../shared/database/prisma.service.js';
import { CheckoutOccupancyDto } from './dto/checkout-occupancy.dto.js';
import { CreateOccupancyDto } from './dto/create-occupancy.dto.js';

@Injectable()
export class OccupanciesService {
  constructor(private readonly prisma: PrismaService) {}

  async assignResidentToHouse(houseId: number, dto: CreateOccupancyDto) {
    const house = await this.prisma.house.findUnique({ where: { id: houseId } });
    if (!house) throw new NotFoundException('House not found');

    const resident = await this.prisma.resident.findUnique({ where: { id: dto.residentId } });
    if (!resident) throw new NotFoundException('Resident not found');

    const start = new Date(dto.startDate);

    return this.prisma.$transaction(async (tx) => {
      const active = await tx.houseOccupancy.findFirst({
        where: { houseId, endDate: null },
        orderBy: { startDate: 'desc' },
      });

      if (active) {
        const end = new Date(start);
        end.setDate(end.getDate() - 1);

        if (end < active.startDate) {
          throw new BadRequestException('startDate overlaps with existing occupancy');
        }

        await tx.houseOccupancy.update({
          where: { id: active.id },
          data: { endDate: end },
        });
      }

      const created = await tx.houseOccupancy.create({
        data: {
          houseId,
          residentId: dto.residentId,
          startDate: start,
          note: dto.note,
        },
      });

      await tx.house.update({
        where: { id: houseId },
        data: { isOccupied: true },
      });

      return created;
    });
  }

  async checkout(occupancyId: number, dto: CheckoutOccupancyDto) {
    const occ = await this.prisma.houseOccupancy.findUnique({ where: { id: occupancyId } });
    if (!occ) throw new NotFoundException('Occupancy not found');

    if (occ.endDate) throw new BadRequestException('Occupancy already ended');

    const end = new Date(dto.endDate);
    if (end < occ.startDate) throw new BadRequestException('endDate must be >= startDate');

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.houseOccupancy.update({
        where: { id: occupancyId },
        data: { endDate: end },
      });

      const stillActive = await tx.houseOccupancy.findFirst({
        where: { houseId: occ.houseId, endDate: null },
      });

      if (!stillActive) {
        await tx.house.update({
          where: { id: occ.houseId },
          data: { isOccupied: false },
        });
      }

      return updated;
    });
  }
}