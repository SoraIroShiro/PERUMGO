/* eslint-disable prettier/prettier */
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class BulkCreatePaymentsDto {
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
  startYear!: number;

  @IsInt()
  @Min(1)
  @Max(12)
  startMonth!: number;

  // default 12 (tahunan), boleh 1..24
  @IsInt()
  @Min(1)
  @Max(24)
  months: number = 12;

  // decimal string per bulan
  @IsString()
  amount!: string;

  @IsOptional()
  @IsString()
  note?: string;
}