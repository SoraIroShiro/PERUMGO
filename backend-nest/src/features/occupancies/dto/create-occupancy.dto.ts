/* eslint-disable prettier/prettier */
import { IsDateString, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateOccupancyDto {
  @IsInt()
  @Min(1)
  residentId!: number;

  @IsDateString()
  startDate!: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  note?: string;
}