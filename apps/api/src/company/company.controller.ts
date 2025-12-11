import { Controller, Post, Get, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CreateCompanyProfileDto, UpdateCompanyProfileDto, CreateQuoteDto } from './dto/company.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@bluecollar/db';

@Controller('company')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CompanyController {
  constructor(private companyService: CompanyService) {}

  @Post('profile')
  @Roles(UserRole.COMPANY)
  async createProfile(@CurrentUser() user: any, @Body() dto: CreateCompanyProfileDto) {
    return this.companyService.createProfile(user.userId, dto);
  }

  @Put('profile')
  @Roles(UserRole.COMPANY)
  async updateProfile(@CurrentUser() user: any, @Body() dto: UpdateCompanyProfileDto) {
    return this.companyService.updateProfile(user.userId, dto);
  }

  @Get('profile')
  @Roles(UserRole.COMPANY)
  async getMyProfile(@CurrentUser() user: any) {
    return this.companyService.getProfile(user.userId);
  }

  @Get('nearby-jobs')
  @Roles(UserRole.COMPANY)
  async getNearbyJobs(@CurrentUser() user: any, @Query('radius') radius?: string) {
    const companyProfile = await this.companyService['prisma'].companyProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.companyService.getNearbyJobRequests(companyProfile.id, radius ? Number(radius) : 50);
  }

  @Post('quotes')
  @Roles(UserRole.COMPANY)
  async createQuote(@CurrentUser() user: any, @Body() dto: CreateQuoteDto) {
    const companyProfile = await this.companyService['prisma'].companyProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.companyService.createQuote(companyProfile.id, dto);
  }

  @Get('quotes')
  @Roles(UserRole.COMPANY)
  async getMyQuotes(@CurrentUser() user: any) {
    const companyProfile = await this.companyService['prisma'].companyProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.companyService.getMyQuotes(companyProfile.id);
  }
}
