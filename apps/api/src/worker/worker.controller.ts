import { Controller, Post, Get, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { WorkerService } from './worker.service';
import { CreateWorkerProfileDto, UpdateWorkerProfileDto, SearchWorkersDto } from './dto/worker.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@bluecollar/db';

/**
 * Worker Controller
 * Handles talent marketplace endpoints
 * Base route: /api/workers
 */
@Controller('workers')
export class WorkerController {
  constructor(private workerService: WorkerService) {}

  /**
   * POST /api/workers/profile
   * Create worker profile (workers only)
   */
  @Post('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.WORKER)
  async createProfile(@CurrentUser() user: any, @Body() dto: CreateWorkerProfileDto) {
    return this.workerService.createProfile(user.userId, dto);
  }

  /**
   * PUT /api/workers/profile
   * Update worker profile (workers only)
   */
  @Put('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.WORKER)
  async updateProfile(@CurrentUser() user: any, @Body() dto: UpdateWorkerProfileDto) {
    return this.workerService.updateProfile(user.userId, dto);
  }

  /**
   * GET /api/workers/profile
   * Get my worker profile (workers only)
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.WORKER)
  async getMyProfile(@CurrentUser() user: any) {
    return this.workerService.getProfile(user.userId);
  }

  /**
   * GET /api/workers/search
   * Search for workers with filters
   */
  @Get('search')
  async searchWorkers(@Query() query: SearchWorkersDto) {
    // Parse numeric query params
    if (query.lat) query.lat = Number(query.lat);
    if (query.lng) query.lng = Number(query.lng);
    if (query.radius) query.radius = Number(query.radius);
    if (query.minExperience) query.minExperience = Number(query.minExperience);
    if (query.maxHourlyRate) query.maxHourlyRate = Number(query.maxHourlyRate);

    return this.workerService.searchWorkers(query);
  }

  /**
   * GET /api/workers
   * List all available workers
   */
  @Get()
  async listAll() {
    return this.workerService.listAll();
  }

  /**
   * GET /api/workers/:userId
   * Get specific worker profile by user ID
   */
  @Get(':userId')
  async getWorkerProfile(@Param('userId') userId: string) {
    return this.workerService.getProfile(userId);
  }
}
