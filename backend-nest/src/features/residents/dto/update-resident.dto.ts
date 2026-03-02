/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { PartialType } from '@nestjs/mapped-types';

import { CreateResidentDto } from './create-resident.dto.js';

export class UpdateResidentDto extends PartialType(CreateResidentDto) {}