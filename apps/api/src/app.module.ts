import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { JobRequestsModule } from './job-requests/job-requests.module';
import { WorkerModule } from './worker/worker.module';
import { CompanyModule } from './company/company.module';
import { QuotesModule } from './quotes/quotes.module';
import { BookingsModule } from './bookings/bookings.module';
import { PrismaService } from './common/prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    UsersModule,
    JobRequestsModule,
    WorkerModule,
    CompanyModule,
    QuotesModule,
    BookingsModule,
  ],
  providers: [PrismaService],
})
export class AppModule {}
