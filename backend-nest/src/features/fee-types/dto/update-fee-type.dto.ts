/* eslint-disable prettier/prettier */
import { PartialType } from '@nestjs/mapped-types';

import { CreateFeeTypeDto } from './create-fee-type.dto.js';

export class UpdateFeeTypeDto extends PartialType(CreateFeeTypeDto) {}