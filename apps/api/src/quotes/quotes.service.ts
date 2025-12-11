import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { UpdateQuoteDto } from './dto/quote.dto';

@Injectable()
export class QuotesService {
  constructor(private prisma: PrismaService) {}

  async getQuotesForCustomer(customerId: string) {
    return this.prisma.quote.findMany({
      where: {
        jobRequest: {
          customerId,
        },
      },
      include: {
        jobRequest: {
          include: {
            category: true,
          },
        },
        company: {
          include: {
            user: {
              select: {
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateQuoteStatus(quoteId: string, customerId: string, dto: UpdateQuoteDto) {
    const quote = await this.prisma.quote.findUnique({
      where: { id: quoteId },
      include: {
        jobRequest: true,
      },
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    if (quote.jobRequest.customerId !== customerId) {
      throw new BadRequestException('Not your job request');
    }

    if (quote.status !== 'PENDING') {
      throw new BadRequestException('Quote already processed');
    }

    const updatedQuote = await this.prisma.quote.update({
      where: { id: quoteId },
      data: {
        status: dto.status,
      },
      include: {
        jobRequest: true,
        company: true,
      },
    });

    if (dto.status === 'ACCEPTED') {
      await this.prisma.jobRequest.update({
        where: { id: quote.jobRequestId },
        data: { status: 'ACCEPTED' },
      });

      await this.prisma.booking.create({
        data: {
          jobRequestId: quote.jobRequestId,
          companyId: quote.companyId,
          customerId: quote.jobRequest.customerId,
          quoteId: quote.id,
          finalPrice: quote.amount,
          status: 'PENDING_PAYMENT',
        },
      });
    }

    return updatedQuote;
  }
}
