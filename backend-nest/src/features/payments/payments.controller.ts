/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { BulkCreatePaymentsDto } from './dto/bulk-create-payments.dto.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto.js';
import { PaymentsService } from './payments.service.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Get()
  findByMonth(
    @Query('year') year: string,
    @Query('month') month: string,
    @Query('houseId') houseId?: string,
    @Query('feeTypeId') feeTypeId?: string,
  ) {
    return this.service.findByMonth({
      year: Number(year),
      month: Number(month),
      houseId: houseId ? Number(houseId) : undefined,
      feeTypeId: feeTypeId ? Number(feeTypeId) : undefined,
    });
  }

  @Post()
  create(@Body() dto: CreatePaymentDto) {
    return this.service.create(dto);
  }

  @Post('bulk')
  bulk(@Body() dto: BulkCreatePaymentsDto) {
    return this.service.createBulk(dto);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdatePaymentStatusDto) {
    return this.service.updateStatus(BigInt(id), dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(BigInt(id));
  }
}