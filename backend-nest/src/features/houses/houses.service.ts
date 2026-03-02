/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { House, Prisma } from '@prisma/client';

import { PrismaService } from '../../shared/database/prisma.service.js';
import { CreateHouseDto } from './dto/create-house.dto.js';
import { UpdateHouseDto } from './dto/update-house.dto.js';

@Injectable()
export class HousesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<House[]> {
    return this.prisma.house.findMany({
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number): Promise<House> {
    const house = await this.prisma.house.findUnique({ where: { id } });
    if (!house) throw new NotFoundException('House not found');
    return house;
  }

  async create(dto: CreateHouseDto): Promise<House> {
    const data: Prisma.HouseCreateInput = {
      houseCode: dto.houseCode,
      address: dto.address ?? null,
      isOccupied: dto.isOccupied ?? false,
    };

    try {
      return await this.prisma.house.create({ data });
    } catch (err) {
      // unique constraint on houseCode
      throw new ConflictException('houseCode already exists');
    }
  }

  async update(id: number, dto: UpdateHouseDto): Promise<House> {
    await this.findOne(id);

    const data: Prisma.HouseUpdateInput = {
      houseCode: dto.houseCode,
      address: dto.address ?? undefined,
      isOccupied: dto.isOccupied,
    };

    return this.prisma.house.update({
      where: { id },
      data,
    });
  }

  async remove(id: number): Promise<{ deleted: true }> {
    await this.findOne(id);
    await this.prisma.house.delete({ where: { id } });
    return { deleted: true };
  }
}