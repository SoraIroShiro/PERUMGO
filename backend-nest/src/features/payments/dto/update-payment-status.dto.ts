/* eslint-disable prettier/prettier */
import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import { PaymentStatusDto } from './create-payment.dto.js';

export class UpdatePaymentStatusDto {
  @IsEnum(PaymentStatusDto)
  status!: PaymentStatusDto;

  @IsOptional()
  @IsDateString()
  paidAt?: string;
}