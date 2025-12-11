import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateWorkerProfileDto, UpdateWorkerProfileDto, SearchWorkersDto } from './dto/worker.dto';

/**
 * Worker Service
 * Handles talent marketplace logic
 */
@Injectable()
export class WorkerService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new worker profile
   */
  async createProfile(userId: string, dto: CreateWorkerProfileDto) {
    // Check if profile already exists
    const existing = await this.prisma.workerProfile.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new ConflictException('Worker profile already exists');
    }

    return this.prisma.workerProfile.create({
      data: {
        userId,
        ...dto,
      },
      include: {
        tradePrimary: true,
        tradeSecondary: true,
      },
    });
  }

  /**
   * Update worker profile
   */
  async updateProfile(userId: string, dto: UpdateWorkerProfileDto) {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Worker profile not found');
    }

    return this.prisma.workerProfile.update({
      where: { userId },
      data: dto,
      include: {
        tradePrimary: true,
        tradeSecondary: true,
        skills: true,
        experience: true,
      },
    });
  }

  /**
   * Get worker profile with all details
   */
  async getProfile(userId: string) {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            email: true,
            phone: true,
          },
        },
        tradePrimary: true,
        tradeSecondary: true,
        skills: true,
        experience: {
          orderBy: {
            startDate: 'desc',
          },
        },
        portfolio: true,
        reviews: {
          include: {
            company: {
              select: {
                companyName: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Worker profile not found');
    }

    return profile;
  }

  /**
   * Search for workers with filters
   */
  async searchWorkers(dto: SearchWorkersDto) {
    const {
      tradeId,
      lat,
      lng,
      radius = 50,
      minExperience,
      maxHourlyRate,
    } = dto;

    // Build where clause for database query
    const where: any = {
      isOpenToWork: true,
      isVerified: true, // Only show verified workers
    };

    if (tradeId) {
      where.OR = [
        { tradePrimaryId: tradeId },
        { tradeSecondaryId: tradeId },
      ];
    }

    if (minExperience) {
      where.yearsExperience = {
        gte: minExperience,
      };
    }

    if (maxHourlyRate) {
      where.hourlyRateMin = {
        lte: maxHourlyRate,
      };
    }

    let workers = await this.prisma.workerProfile.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
          },
        },
        tradePrimary: true,
        tradeSecondary: true,
        skills: true,
        reviews: {
          select: {
            rating: true,
          },
        },
      },
    });

    // Filter by distance if coordinates provided
    if (lat && lng) {
      workers = workers.filter((worker) => {
        if (!worker.lat || !worker.lng) return false;
        const distance = this.calculateDistance(lat, lng, worker.lat, worker.lng);
        return distance <= radius;
      });
    }

    // Calculate average rating for each worker
    return workers.map((worker) => {
      const avgRating = worker.reviews.length > 0
        ? worker.reviews.reduce((sum, r) => sum + r.rating, 0) / worker.reviews.length
        : 0;

      return {
        ...worker,
        averageRating: avgRating,
        reviewCount: worker.reviews.length,
      };
    });
  }

  /**
   * List all available workers
   */
  async listAll() {
    return this.prisma.workerProfile.findMany({
      where: {
        isOpenToWork: true,
      },
      include: {
        user: {
          select: {
            email: true,
          },
        },
        tradePrimary: true,
        tradeSecondary: true,
        skills: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Calculate distance between two points using Haversine formula
   * Returns distance in kilometers
   */
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in km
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

  /**
   * Convert degrees to radians
   */
  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
