/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';

import { FeeTypesController } from './fee-types.controller.js';
import { FeeTypesService } from './fee-types.service.js';

@Module({
  controllers: [FeeTypesController],
  providers: [FeeTypesService],
  exports: [FeeTypesService],
})
export class FeeTypesModule {}