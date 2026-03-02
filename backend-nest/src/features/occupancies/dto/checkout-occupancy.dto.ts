/* eslint-disable prettier/prettier */
import { IsDateString } from 'class-validator';

export class CheckoutOccupancyDto {
  @IsDateString()
  endDate!: string; // YYYY-MM-DD
}