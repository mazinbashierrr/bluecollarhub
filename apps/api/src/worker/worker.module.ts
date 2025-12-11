import { Module } from '@nestjs/common';
import { WorkerController } from './worker.controller';
import { WorkerService } from './worker.service';
import { PrismaService } from '../common/prisma.service';

@Module({
  controllers: [WorkerController],
  providers: [WorkerService, PrismaService],
  exports: [WorkerService],
})
export class WorkerModule {}
