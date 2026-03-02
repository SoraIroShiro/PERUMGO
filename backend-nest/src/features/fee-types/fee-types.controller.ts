/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';

import { CreateFeeTypeDto } from './dto/create-fee-type.dto.js';
import { UpdateFeeTypeDto } from './dto/update-fee-type.dto.js';
import { FeeTypesService } from './fee-types.service.js';

@Controller('fee-types')
export class FeeTypesController {
  constructor(private readonly service: FeeTypesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() dto: CreateFeeTypeDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFeeTypeDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  // gampang buat seed manual dulu
  @Post('seed/defaults')
  seedDefaults() {
    return this.service.ensureDefaults();
  }
}