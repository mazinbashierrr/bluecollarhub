import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma.service';

/**
 * JWT payload structure
 * This is what's encoded in the JWT token
 */
export interface JwtPayload {
  sub: string;    // Subject (user ID)
  email: string;
  role: string;
}

/**
 * JWT Strategy for Passport
 * This validates JWT tokens on protected routes
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      // Extract JWT from Authorization header as Bearer token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      
      // Don't ignore expired tokens
      ignoreExpiration: false,
      
      // Secret key used to verify token signature
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key-change-me',
    });
  }

  /**
   * Validate method is called after JWT is verified
   * Returns user object that will be attached to request
   */
  async validate(payload: JwtPayload) {
    // Find the user in database
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    // If user not found or inactive, reject the request
    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    // Return user data that will be available as req.user
    return {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
