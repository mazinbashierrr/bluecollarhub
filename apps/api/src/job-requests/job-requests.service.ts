import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateJobRequestDto } from './dto/job-request.dto';

@Injectable()
export class JobRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(customerId: string, dto: CreateJobRequestDto) {
    return this.prisma.jobRequest.create({
      data: {
        customerId,
        categoryId: dto.categoryId,
        description: dto.description,
        address: dto.address,
        lat: dto.lat,
        lng: dto.lng,
        requestedDate: dto.requestedDate ? new Date(dto.requestedDate) : null,
      },
      include: {
        category: true,
      },
    });
  }

  async findAll(filters?: { status?: string; categoryId?: string }) {
    return this.prisma.jobRequest.findMany({
      where: {
        ...(filters?.status && { status: filters.status as any }),
        ...(filters?.categoryId && { categoryId: filters.categoryId }),
      },
      include: {
        category: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: string) {
    const jobRequest = await this.prisma.jobRequest.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!jobRequest) {
      throw new NotFoundException('Job request not found');
    }

    return jobRequest;
  }
}
