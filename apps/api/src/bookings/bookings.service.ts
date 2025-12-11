import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async getCustomerBookings(customerId: string) {
    return this.prisma.booking.findMany({
      where: { customerId },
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
        quote: true,
        payment: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getCompanyBookings(companyId: string) {
    return this.prisma.booking.findMany({
      where: { companyId },
      include: {
        jobRequest: {
          include: {
            category: true,
          },
        },
        customer: {
          include: {
            user: {
              select: {
                email: true,
                phone: true,
              },
            },
          },
        },
        quote: true,
        payment: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getBookingById(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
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
        customer: {
          include: {
            user: {
              select: {
                email: true,
                phone: true,
              },
            },
          },
        },
        quote: true,
        payment: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }
}
