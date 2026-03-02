/* eslint-disable prettier/prettier */
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateFeeTypeDto {
  @IsString()
  @MaxLength(30)
  code!: string; // SECURITY, CLEANING

  @IsString()
  @MaxLength(100)
  name!: string;

  // sementara string biar aman untuk decimal
  @IsOptional()
  @IsString()
  defaultAmount?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}