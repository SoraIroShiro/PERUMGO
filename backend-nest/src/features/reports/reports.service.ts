/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable } from '@nestjs/common';
import { PaymentStatus } from '@prisma/client';

import { PrismaService } from '../../shared/database/prisma.service.js';

type MonthSummary = {
  month: number;
  income: number;
  expense: number;
  balance: number; // running balance end of month
};

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private monthStart(year: number, month: number): Date {
    return new Date(Date.UTC(year, month - 1, 1));
  }

  private monthEndExclusive(year: number, month: number): Date {
    return month === 12
      ? new Date(Date.UTC(year + 1, 0, 1))
      : new Date(Date.UTC(year, month, 1));
  }

  async summary(year: number): Promise<{ year: number; months: MonthSummary[] }> {
    if (!Number.isInteger(year)) throw new BadRequestException('Invalid year');

    // income: sum PAID payments by (periodYear, periodMonth)
    const incomeGrouped = await this.prisma.payment.groupBy({
      by: ['periodMonth'],
      where: { periodYear: year, status: PaymentStatus.PAID },
      _sum: { amount: true },
    });

    // expenses: sum by expense_date month
    const start = this.monthStart(year, 1);
    const end = this.monthEndExclusive(year, 12);

    const expenses = await this.prisma.expense.findMany({
      where: {
        expenseDate: {
          gte: start,
          lt: end,
        },
      },
      select: { expenseDate: true, amount: true },
    });

    const incomeMap = new Map<number, number>();
    for (const row of incomeGrouped) {
      const m = row.periodMonth;
      const sum = row._sum.amount ? Number(row._sum.amount) : 0;
      incomeMap.set(m, sum);
    }

    const expenseMap = new Map<number, number>();
    for (const e of expenses) {
      const m = e.expenseDate.getUTCMonth() + 1;
      const prev = expenseMap.get(m) ?? 0;
      expenseMap.set(m, prev + Number(e.amount));
    }

    const months: MonthSummary[] = [];
    let running = 0;

    for (let m = 1; m <= 12; m += 1) {
      const income = incomeMap.get(m) ?? 0;
      const expense = expenseMap.get(m) ?? 0;
      running += income - expense;

      months.push({
        month: m,
        income,
        expense,
        balance: running,
      });
    }

    return { year, months };
  }

  async monthlyDetail(year: number, month: number) {
    if (!Number.isInteger(year)) throw new BadRequestException('Invalid year');
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new BadRequestException('Invalid month');
    }

    const [payments, expenses] = await Promise.all([
      this.prisma.payment.findMany({
        where: { periodYear: year, periodMonth: month },
        include: { house: true, resident: true, feeType: true },
        orderBy: [{ status: 'asc' }, { houseId: 'asc' }],
      }),
      this.prisma.expense.findMany({
        where: {
          expenseDate: {
            gte: this.monthStart(year, month),
            lt: this.monthEndExclusive(year, month),
          },
        },
        orderBy: { expenseDate: 'desc' },
      }),
    ]);

    const incomePaid = payments
      .filter((p) => p.status === PaymentStatus.PAID)
      .reduce((acc, p) => acc + Number(p.amount), 0);

    const expenseTotal = expenses.reduce((acc, e) => acc + Number(e.amount), 0);

    return {
      year,
      month,
      totals: {
        incomePaid,
        expense: expenseTotal,
        net: incomePaid - expenseTotal,
      },
      payments,
      expenses,
    };
  }
}