import { NextFunction, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { Booking } from '../models/Booking';
import { Expense } from '../models/Expense';
import { Income } from '../models/Income';
import { Lead } from '../models/Lead';
import { User } from '../models/User';
import { AuthRequest } from '../types';

const escapeCsvCell = (value: unknown): string => {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const toCsv = (headers: string[], rows: Array<Array<unknown>>): string => {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\n');
};

export const getReportsOverview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const [leads, bookings, incomes, expenses, users] = await Promise.all([
      Lead.find({ organizationId }).populate('assignedTo', 'name').sort({ createdAt: -1 }).lean(),
      Booking.find({ organizationId }).populate('assignedTo', 'name').sort({ bookingDate: -1 }).lean(),
      Income.find({ organizationId }).sort({ date: -1 }).lean(),
      Expense.find({ organizationId }).sort({ date: -1 }).lean(),
      User.find({ organizationId }).select('name email designation monthlyTarget').lean(),
    ]);

    const teamReport = users.map((u) => {
      const uid = u._id.toString();
      const userLeads = leads.filter(
        (l) => l.assignedTo && (l.assignedTo as unknown as { _id: { toString(): string } })._id.toString() === uid
      );
      const converted = userLeads.filter((l) => l.status === 'Converted');
      return {
        name: u.name,
        email: u.email,
        designation: u.designation ?? 'Team Member',
        totalLeads: userLeads.length,
        convertedLeads: converted.length,
        conversionRate:
          userLeads.length > 0 ? Number(((converted.length / userLeads.length) * 100).toFixed(1)) : 0,
        target: u.monthlyTarget,
      };
    });

    const sourceSummaryMap = new Map<string, { total: number; converted: number }>();
    for (const lead of leads) {
      const entry = sourceSummaryMap.get(lead.source) ?? { total: 0, converted: 0 };
      entry.total += 1;
      if (lead.status === 'Converted') entry.converted += 1;
      sourceSummaryMap.set(lead.source, entry);
    }

    const conversionReport = Array.from(sourceSummaryMap.entries()).map(([source, s]) => ({
      source,
      totalLeads: s.total,
      convertedLeads: s.converted,
      conversionRate: s.total > 0 ? Number(((s.converted / s.total) * 100).toFixed(1)) : 0,
    }));

    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

    res.json({
      success: true,
      data: {
        leadReports: leads.slice(0, 50),
        salesReports: bookings,
        teamPerformanceReports: teamReport,
        revenueReports: {
          totalIncome,
          totalExpenses,
          netBalance: totalIncome - totalExpenses,
          incomes,
          expenses,
        },
        conversionReports: conversionReport,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const exportReportCsv = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const { type } = req.params;

    let csv = '';
    let filename = `estate-crm-${type}-report.csv`;

    if (type === 'leads') {
      const leads = await Lead.find({ organizationId }).populate('assignedTo', 'name').lean();
      csv = toCsv(
        ['Name', 'Email', 'Phone', 'Source', 'Property Interest', 'Budget', 'Location', 'Status', 'Priority', 'Score', 'Assigned To', 'Created At'],
        leads.map((l) => [
          l.name,
          l.email ?? '',
          l.phone,
          l.source,
          l.propertyInterest,
          l.budget,
          l.location,
          l.status,
          l.priority,
          l.score,
          (l.assignedTo as unknown as { name?: string } | undefined)?.name ?? 'Unassigned',
          new Date(l.createdAt).toISOString(),
        ])
      );
    } else if (type === 'sales' || type === 'bookings') {
      const bookings = await Booking.find({ organizationId }).populate('assignedTo', 'name').lean();
      csv = toCsv(
        ['Booking Code', 'Customer Name', 'Phone', 'Property', 'Type', 'Booking Date', 'Booking Amount', 'Deal Value', 'Status'],
        bookings.map((b) => [
          b.bookingCode,
          b.customerName,
          b.customerPhone,
          b.propertyTitle,
          b.bookingType,
          new Date(b.bookingDate).toISOString().slice(0, 10),
          b.bookingAmount,
          b.totalDealValue,
          b.status,
        ])
      );
    } else if (type === 'revenue') {
      const [incomes, expenses] = await Promise.all([
        Income.find({ organizationId }).lean(),
        Expense.find({ organizationId }).lean(),
      ]);
      csv = toCsv(
        ['Type', 'Title', 'Category', 'Amount', 'Date', 'Payment Method', 'Reference'],
        [
          ...incomes.map((i) => [
            'Income',
            i.title,
            i.category,
            i.amount,
            new Date(i.date).toISOString().slice(0, 10),
            i.paymentMethod,
            i.referenceNumber ?? '',
          ]),
          ...expenses.map((e) => [
            'Expense',
            e.title,
            e.category,
            e.amount,
            new Date(e.date).toISOString().slice(0, 10),
            e.paymentMethod,
            e.referenceNumber ?? '',
          ]),
        ]
      );
    } else if (type === 'team' || type === 'conversion') {
      const [leads, users] = await Promise.all([
        Lead.find({ organizationId }).lean(),
        User.find({ organizationId }).select('name email designation monthlyTarget').lean(),
      ]);
      if (type === 'team') {
        csv = toCsv(
          ['Employee', 'Email', 'Designation', 'Assigned Leads', 'Converted Leads', 'Conversion Rate (%)', 'Monthly Target'],
          users.map((u) => {
            const uid = u._id.toString();
            const uLeads = leads.filter((l) => l.assignedTo?.toString() === uid);
            const conv = uLeads.filter((l) => l.status === 'Converted').length;
            return [
              u.name,
              u.email,
              u.designation ?? '',
              uLeads.length,
              conv,
              uLeads.length > 0 ? ((conv / uLeads.length) * 100).toFixed(1) : '0.0',
              u.monthlyTarget,
            ];
          })
        );
      } else {
        const map = new Map<string, { total: number; converted: number }>();
        for (const l of leads) {
          const cur = map.get(l.source) ?? { total: 0, converted: 0 };
          cur.total += 1;
          if (l.status === 'Converted') cur.converted += 1;
          map.set(l.source, cur);
        }
        csv = toCsv(
          ['Lead Source', 'Total Leads', 'Converted Leads', 'Conversion Rate (%)'],
          Array.from(map.entries()).map(([src, s]) => [
            src,
            s.total,
            s.converted,
            s.total > 0 ? ((s.converted / s.total) * 100).toFixed(1) : '0.0',
          ])
        );
      }
    } else {
      return next(new AppError('Unsupported report export type', 400));
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
};
