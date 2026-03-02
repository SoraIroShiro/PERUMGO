/* eslint-disable prettier/prettier */
import { Controller, Get, Query } from '@nestjs/common';

import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get('summary')
  summary(@Query('year') year: string) {
    return this.service.summary(Number(year));
  }

  @Get('monthly-detail')
  monthlyDetail(@Query('year') year: string, @Query('month') month: string) {
    return this.service.monthlyDetail(Number(year), Number(month));
  }
}