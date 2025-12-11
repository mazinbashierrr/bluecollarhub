import { IsString, IsNumber, IsOptional, IsBoolean, IsNotEmpty } from 'class-validator';

export class CreateWorkerProfileDto {
  @IsString()
  @IsNotEmpty()
  tradePrimaryId: string;

  @IsOptional()
  @IsString()
  tradeSecondaryId?: string;

  @IsOptional()
  @IsNumber()
  yearsExperience?: number;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsNumber()
  hourlyRateMin?: number;

  @IsOptional()
  @IsNumber()
  hourlyRateMax?: number;
}

export class UpdateWorkerProfileDto {
  @IsOptional()
  @IsBoolean()
  isOpenToWork?: boolean;
}

export class SearchWorkersDto {
  @IsOptional()
  @IsString()
  tradeId?: string;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsNumber()
  radius?: number;

  @IsOptional()
  @IsNumber()
  minExperience?: number;

  @IsOptional()
  @IsNumber()
  maxHourlyRate?: number;
}
