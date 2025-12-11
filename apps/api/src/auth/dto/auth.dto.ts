import { IsEmail, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '@bluecollar/db';

/**
 * DTO (Data Transfer Object) for user registration
 * Defines what data is required to create a new user
 */
export class RegisterDto {
  @IsEmail()  // Must be a valid email format
  email: string;

  @IsString()
  @MinLength(8)  // Password must be at least 8 characters
  password: string;

  @IsEnum(UserRole)  // Must be one of: CUSTOMER, COMPANY, WORKER, ADMIN
  role: UserRole;

  @IsOptional()  // Phone is optional
  @IsString()
  phone?: string;
}

/**
 * DTO for user login
 * Only requires email and password
 */
export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

/**
 * Response object returned after successful authentication
 * Contains tokens and basic user info
 */
export class AuthResponseDto {
  accessToken: string;   // JWT token for authenticating requests (expires in 1 hour)
  refreshToken: string;  // JWT token for getting new access tokens (expires in 7 days)
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
}
