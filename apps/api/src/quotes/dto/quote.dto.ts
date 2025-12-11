import { IsEnum, IsString, IsOptional } from 'class-validator';

export class UpdateQuoteDto {
  @IsEnum(['ACCEPTED', 'REJECTED'])
  status: 'ACCEPTED' | 'REJECTED';

  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
