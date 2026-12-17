import { NextFunction, Response } from 'express';
import mongoose from 'mongoose';
import { Booking } from '../models/Booking';
import { Expense } from '../models/Expense';
import { Income } from '../models/Income';
import { Lead } from '../models/Lead';
import { User } from '../models/User';
import { AuthRequest } from '../types';

export const getAnalyticsOverview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orgId = new mongoose.Types.ObjectId(req.user!.organizationId);
    const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };

    const dateFilter: Record<string, unknown> = {};
    if (startDate || endDate) {
      const range: Record<string, Date> = {};
      if (startDate) range.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        range.$lte = end;
      }
      dateFilter.createdAt = range;
    }

    const leadMatch = { organizationId: orgId, ...dateFilter };

    const [leads, bookings, incomes, expenses, users] = await Promise.all([
      Lead.find(leadMatch).lean(),
      Booking.find({ organizationId: orgId }).lean(),
      Income.find({ organizationId: orgId }).lean(),
      Expense.find({ organizationId: orgId }).lean(),
      User.find({ organizationId: orgId }).select('name designation monthlyTarget').lean(),
    ]);

    const totalLeads = leads.length;
    const statusOrder = ['New', 'Contacted', 'Qualified', 'Negotiation', 'Converted', 'Lost'] as const;
    const stageCounts: Record<string, number> = {};
    for (const s of statusOrder) stageCounts[s] = 0;

    let totalPipelineValue = 0;
    let convertedValue = 0;
    for (const lead of leads) {
      stageCounts[lead.status] = (stageCounts[lead.status] ?? 0) + 1;
      if (lead.status !== 'Lost') {
        totalPipelineValue += lead.budget || 0;
      }
      if (lead.status === 'Converted') {
        convertedValue += lead.convertedValue || lead.budget || 0;
      }
    }

    const convertedCount = stageCounts.Converted ?? 0;
    const conversionRate =
      totalLeads > 0 ? Number(((convertedCount / totalLeads) * 100).toFixed(1)) : 0;

    const funnel = [
      { stage: 'Captured', count: totalLeads },
      {
        stage: 'Contacted',
        count:
          (stageCounts.Contacted ?? 0) +
          (stageCounts.Qualified ?? 0) +
          (stageCounts.Negotiation ?? 0) +
          convertedCount,
      },
      {
        stage: 'Qualified',
        count:
          (stageCounts.Qualified ?? 0) + (stageCounts.Negotiation ?? 0) + convertedCount,
      },
      { stage: 'Negotiation', count: (stageCounts.Negotiation ?? 0) + convertedCount },
      { stage: 'Converted', count: convertedCount },
    ];

    const sourceMap = new Map<string, { total: number; converted: number; value: number }>();
    for (const lead of leads) {
      const current = sourceMap.get(lead.source) ?? { total: 0, converted: 0, value: 0 };
      current.total += 1;
      if (lead.status === 'Converted') {
        current.converted += 1;
        current.value += lead.convertedValue || lead.budget || 0;
      }
      sourceMap.set(lead.source, current);
    }

    const sourcePerformance = Array.from(sourceMap.entries()).map(([source, stats]) => ({
      source,
      leads: stats.total,
      converted: stats.converted,
      winRate: stats.total > 0 ? Number(((stats.converted / stats.total) * 100).toFixed(1)) : 0,
      revenue: stats.value,
    }));

    const salesPerformance = users.map((user) => {
      const uid = user._id.toString();
      const userLeads = leads.filter((l) => l.assignedTo?.toString() === uid);
      const userConverted = userLeads.filter((l) => l.status === 'Converted');
      const userBookings = bookings.filter((b) => b.assignedTo?.toString() === uid);
      return {
        name: user.name,
        designation: user.designation ?? 'Sales Rep',
        leads: userLeads.length,
        converted: userConverted.length,
        bookings: userBookings.length,
        revenue: userConverted.reduce((s, l) => s + (l.convertedValue || l.budget || 0), 0),
        target: user.monthlyTarget || 10,
      };
    });

    const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    const monthlyMap = new Map<string, { month: string; income: number; expenses: number }>();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (const inc of incomes) {
      const d = new Date(inc.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      const cur = monthlyMap.get(key) ?? { month: label, income: 0, expenses: 0 };
      cur.income += inc.amount;
      monthlyMap.set(key, cur);
    }
    for (const exp of expenses) {
      const d = new Date(exp.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      const cur = monthlyMap.get(key) ?? { month: label, income: 0, expenses: 0 };
      cur.expenses += exp.amount;
      monthlyMap.set(key, cur);
    }

    const revenueTrend = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);

    res.json({
      success: true,
      data: {
        kpis: {
          totalLeads,
          convertedLeads: convertedCount,
          conversionRate,
          totalPipelineValue,
          convertedValue,
          totalIncome,
          totalExpenses,
          netRevenue: totalIncome - totalExpenses,
          totalBookings: bookings.length,
        },
        funnel,
        pipelineBreakdown: statusOrder.map((status) => ({
          status,
          count: stageCounts[status] ?? 0,
        })),
        sourcePerformance,
        salesPerformance,
        revenueTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};
