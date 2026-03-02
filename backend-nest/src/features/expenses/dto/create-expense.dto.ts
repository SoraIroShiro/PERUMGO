/* eslint-disable prettier/prettier */
import { IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateExpenseDto {
  @IsDateString()
  expenseDate!: string; // YYYY-MM-DD

  @IsString()
  @MaxLength(60)
  category!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @IsString()
  amount!: string; // decimal string
}