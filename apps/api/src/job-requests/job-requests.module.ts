import { Module } from '@nestjs/common';
import { JobRequestsController } from './job-requests.controller';
import { JobRequestsService } from './job-requests.service';
import { PrismaService } from '../common/prisma.service';

@Module({
  controllers: [JobRequestsController],
  providers: [JobRequestsService, PrismaService],
  exports: [JobRequestsService],
})
export class JobRequestsModule {}
