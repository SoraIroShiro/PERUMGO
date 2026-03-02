/* eslint-disable prettier/prettier */
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export enum PaymentStatusDto {
  PAID = 'PAID',
  UNPAID = 'UNPAID',
}

export class CreatePaymentDto {
  @IsInt()
  @Min(1)
  houseId!: number;

  @IsInt()
  @Min(1)
  residentId!: number;

  @IsInt()
  @Min(1)
  feeTypeId!: number;

  @IsInt()
  @Min(2000)
  @Max(2100)
  periodYear!: number;

  @IsInt()
  @Min(1)
  @Max(12)
  periodMonth!: number;

  // decimal string
  @IsString()
  amount!: string;

  @IsOptional()
  @IsEnum(PaymentStatusDto)
  status?: PaymentStatusDto;

  @IsOptional()
  @IsDateString()
  paidAt?: string;

  @IsOptional()
  @IsString()
  note?: string;
}