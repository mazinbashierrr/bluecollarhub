import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@bluecollar/db';

/**
 * PrismaService extends PrismaClient to provide database access
 * It implements lifecycle hooks to manage database connections
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  
  // Called when the module is initialized
  // Establishes connection to the database
  async onModuleInit() {
    await this.$connect();
  }

  // Called when the module is being destroyed
  // Cleanly closes the database connection
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
