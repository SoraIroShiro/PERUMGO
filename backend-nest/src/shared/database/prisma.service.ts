/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { INestApplication, Injectable, OnModuleDestroy, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
// import * as mariadbClient from 'mariadb';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const poolConfig = {
      host: process.env.DATABASE_HOST || 'localhost',
      user: process.env.DATABASE_USER || 'root',
      password: process.env.DATABASE_PASSWORD || '',
      database: process.env.DATABASE_NAME || 'perumgo',
      port: parseInt(process.env.DATABASE_PORT || '3306', 10),
      connectionLimit: 10,
      acquireTimeout: 60000,
    };

    const adapter = new PrismaMariaDb(poolConfig);

    super({
      adapter,
      log: ['query', 'info', 'warn', 'error'],
    });
  }
  
  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      this.logger.log('Successfully connected to MariaDB');
    } catch (error) {
      this.logger.error('Failed to connect to MariaDB', error);
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Disconnected from MariaDB');
  }

  enableShutdownHooks(app: INestApplication): void {
    const shutdown = async () => {
      await app.close();
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      this.logger.log('Database connection test successful');
      return true;
    } catch (error) {
      this.logger.error('Database connection test failed', error);
      return false;
    }
  }
}