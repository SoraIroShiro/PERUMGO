/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { Expense, Prisma } from '@prisma/client';

import { PrismaService } from '../../shared/database/prisma.service.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { UpdateExpenseDto } from './dto/update-expense.dto.js';

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Expense[]> {
    return this.prisma.expense.findMany({ orderBy: { expenseDate: 'desc' } });
  }

  async findOne(id: bigint): Promise<Expense> {
    const expense = await this.prisma.expense.findUnique({ where: { id } });
    if (!expense) throw new NotFoundException('Expense not found');
    return expense;
  }

  async create(dto: CreateExpenseDto): Promise<Expense> {
    return this.prisma.expense.create({
      data: {
        expenseDate: new Date(dto.expenseDate),
        category: dto.category,
        description: dto.description ?? null,
        amount: new Prisma.Decimal(dto.amount),
      },
    });
  }

  async update(id: bigint, dto: UpdateExpenseDto): Promise<Expense> {
    await this.findOne(id);

    return this.prisma.expense.update({
      where: { id },
      data: {
        expenseDate: dto.expenseDate ? new Date(dto.expenseDate) : undefined,
        category: dto.category,
        description: dto.description ?? undefined,
        amount: dto.amount ? new Prisma.Decimal(dto.amount) : undefined,
      },
    });
  }

  async remove(id: bigint): Promise<{ deleted: true }> {
    await this.findOne(id);
    await this.prisma.expense.delete({ where: { id } });
    return { deleted: true };
  }
}