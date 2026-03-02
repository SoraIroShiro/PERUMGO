/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateHouseDto {
  @IsString()
  @MaxLength(50)
  houseCode!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsBoolean()
  isOccupied?: boolean;
}