import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma.service';
import { RegisterDto, LoginDto, AuthResponseDto } from './dto/auth.dto';
import * as bcrypt from 'bcrypt';
import { UserRole } from '@bluecollar/db';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * Register a new user
   * Creates user account and appropriate profile based on role
   */
  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    // Check if user with this email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash the password using bcrypt (10 salt rounds)
    const passwordHash = await bcrypt.hash(dto.password, 10);

    // Create the user in database
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        role: dto.role,
        phone: dto.phone,
      },
    });

    // Create appropriate profile based on user role
    await this.createProfileForRole(user.id, dto.role);

    // Generate JWT tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * Login existing user
   * Validates credentials and returns tokens
   */
  async login(dto: LoginDto): Promise<AuthResponseDto> {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Compare provided password with stored hash
    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user account is active
    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * Create profile based on user role
   * Different roles get different profile types
   */
  private async createProfileForRole(userId: string, role: UserRole) {
    switch (role) {
      case 'CUSTOMER':
        // Create empty customer profile
        await this.prisma.customerProfile.create({
          data: { userId },
        });
        break;
        
      case 'COMPANY':
        // Create company profile with placeholder name
        await this.prisma.companyProfile.create({
          data: {
            userId,
            companyName: 'New Company', // Will be updated during onboarding
          },
        });
        break;
        
      case 'WORKER':
        // Worker profile requires a trade, so it's created later during onboarding
        break;
    }
  }

  /**
   * Generate JWT access and refresh tokens
   */
  private async generateTokens(userId: string, email: string, role: UserRole) {
    // Payload stored in the JWT
    const payload = { sub: userId, email, role };

    // Access token expires in 1 hour
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '1h',
    });

    // Refresh token expires in 7 days
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
