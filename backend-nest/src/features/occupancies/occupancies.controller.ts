/* eslint-disable prettier/prettier */
import { Body, Controller, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';

import { OccupanciesService } from './occupancies.service.js';
import { CheckoutOccupancyDto } from './dto/checkout-occupancy.dto.js';
import { CreateOccupancyDto } from './dto/create-occupancy.dto.js';

@Controller()
export class OccupanciesController {
  constructor(private readonly service: OccupanciesService) {}

  @Post('houses/:houseId/occupancies')
  create(
    @Param('houseId', ParseIntPipe) houseId: number,
    @Body() dto: CreateOccupancyDto,
  ) {
    return this.service.assignResidentToHouse(houseId, dto);
  }

  @Patch('occupancies/:id/checkout')
  checkout(@Param('id', ParseIntPipe) id: number, @Body() dto: CheckoutOccupancyDto) {
    return this.service.checkout(id, dto);
  }
}