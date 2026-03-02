/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { OccupantStatus, MaritalStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum OccupantStatusDto {
  CONTRACT = 'CONTRACT',
  PERMANENT = 'PERMANENT',
}

export enum MaritalStatusDto {
  SINGLE = 'SINGLE',
  MARRIED = 'MARRIED',
}

export class CreateResidentDto {
  @IsString()
  @MaxLength(150)
  fullName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  ktpPhotoUrl?: string;

  @IsEnum(OccupantStatus)
  occupantStatus!: OccupantStatus;

  @IsEnum(MaritalStatus)
  maritalStatus!: MaritalStatus;
}
