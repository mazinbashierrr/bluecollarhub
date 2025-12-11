import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JobRequestsService } from './job-requests.service';
import { CreateJobRequestDto } from './dto/job-request.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@bluecollar/db';

@Controller('job-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class JobRequestsController {
  constructor(private jobRequestsService: JobRequestsService) {}

  @Post()
  @Roles(UserRole.CUSTOMER)
  async create(@CurrentUser() user: any, @Body() dto: CreateJobRequestDto) {
    const customerProfile = await this.jobRequestsService['prisma'].customerProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.jobRequestsService.create(customerProfile.id, dto);
  }

  @Get()
  async findAll(
    @Query('status') status?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    return this.jobRequestsService.findAll({ status, categoryId });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.jobRequestsService.findById(id);
  }
}
