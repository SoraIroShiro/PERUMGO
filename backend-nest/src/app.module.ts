import { Module } from '@nestjs/common';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { DatabaseModule } from './shared/database/database.module.js';
import { OccupanciesModule } from './features/occupancies/occupancies.module.js';
import { PaymentsModule } from './features/payments/payments.module.js';
import { HousesModule } from './features/houses/houses.module.js';
import { ResidentsModule } from './features/residents/residents.module.js';
import { ReportsModule } from './features/reports/reports.module.js';

@Module({
  imports: [
    DatabaseModule,
    ResidentsModule,
    HousesModule,
    OccupanciesModule,
    PaymentsModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
