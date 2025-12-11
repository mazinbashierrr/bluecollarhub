import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@bluecollar/db';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Get('my-bookings')
  @Roles(UserRole.CUSTOMER)
  async getCustomerBookings(@CurrentUser() user: any) {
    const customerProfile = await this.bookingsService['prisma'].customerProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.bookingsService.getCustomerBookings(customerProfile.id);
  }

  @Get('company-bookings')
  @Roles(UserRole.COMPANY)
  async getCompanyBookings(@CurrentUser() user: any) {
    const companyProfile = await this.bookingsService['prisma'].companyProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.bookingsService.getCompanyBookings(companyProfile.id);
  }

  @Get(':id')
  async getBooking(@Param('id') id: string) {
    return this.bookingsService.getBookingById(id);
  }
}
