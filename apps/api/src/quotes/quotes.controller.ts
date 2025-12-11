import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { UpdateQuoteDto } from './dto/quote.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@bluecollar/db';

@Controller('quotes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuotesController {
  constructor(private quotesService: QuotesService) {}

  @Get('my-quotes')
  @Roles(UserRole.CUSTOMER)
  async getMyQuotes(@CurrentUser() user: any) {
    const customerProfile = await this.quotesService['prisma'].customerProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.quotesService.getQuotesForCustomer(customerProfile.id);
  }

  @Patch(':id')
  @Roles(UserRole.CUSTOMER)
  async updateQuote(
    @Param('id') quoteId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateQuoteDto,
  ) {
    const customerProfile = await this.quotesService['prisma'].customerProfile.findUnique({
      where: { userId: user.userId },
    });
    return this.quotesService.updateQuoteStatus(quoteId, customerProfile.id, dto);
  }
}
