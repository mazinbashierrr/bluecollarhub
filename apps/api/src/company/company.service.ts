import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateCompanyProfileDto, UpdateCompanyProfileDto, CreateQuoteDto } from './dto/company.dto';

@Injectable()
export class CompanyService {
  constructor(private prisma: PrismaService) {}

  async createProfile(userId: string, dto: CreateCompanyProfileDto) {
    const existing = await this.prisma.companyProfile.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new ConflictException('Company profile already exists');
    }

    return this.prisma.companyProfile.create({
      data: {
        userId,
        ...dto,
      },
    });
  }

  async updateProfile(userId: string, dto: UpdateCompanyProfileDto) {
    const profile = await this.prisma.companyProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Company profile not found');
    }

    return this.prisma.companyProfile.update({
      where: { userId },
      data: dto,
    });
  }

  async getProfile(userId: string) {
    const profile = await this.prisma.companyProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            email: true,
            phone: true,
          },
        },
        services: true,
        receivedReviews: {
          include: {
            customer: true,
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Company profile not found');
    }

    return profile;
  }

  async getNearbyJobRequests(companyId: string, radius: number = 50) {
    const company = await this.prisma.companyProfile.findUnique({
      where: { id: companyId },
    });

    if (!company || !company.lat || !company.lng) {
      return [];
    }

    const allJobRequests = await this.prisma.jobRequest.findMany({
      where: {
        status: 'OPEN',
      },
      include: {
        category: true,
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
      },
    });

    const nearby = allJobRequests.filter((job) => {
      const distance = this.calculateDistance(
        company.lat,
        company.lng,
        job.lat,
        job.lng,
      );
      return distance <= (company.serviceRadius || radius);
    });

    return nearby;
  }

  async createQuote(companyId: string, dto: CreateQuoteDto) {
    const jobRequest = await this.prisma.jobRequest.findUnique({
      where: { id: dto.jobRequestId },
    });

    if (!jobRequest) {
      throw new NotFoundException('Job request not found');
    }

    const quote = await this.prisma.quote.create({
      data: {
        companyId,
        jobRequestId: dto.jobRequestId,
        amount: dto.amount,
        message: dto.message,
      },
      include: {
        jobRequest: {
          include: {
            category: true,
          },
        },
        company: true,
      },
    });

    await this.prisma.jobRequest.update({
      where: { id: dto.jobRequestId },
      data: { status: 'QUOTED' },
    });

    return quote;
  }

  async getMyQuotes(companyId: string) {
    return this.prisma.quote.findMany({
      where: { companyId },
      include: {
        jobRequest: {
          include: {
            category: true,
            customer: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
