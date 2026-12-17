import { NextFunction, Response } from 'express';
import mongoose from 'mongoose';
import { Booking } from '../models/Booking';
import { Call } from '../models/Call';
import { Expense } from '../models/Expense';
import { FollowUp } from '../models/FollowUp';
import { Income } from '../models/Income';
import { Lead } from '../models/Lead';
import { LeadActivity } from '../models/LeadActivity';
import { AuthRequest } from '../types';

export const getDashboardSummary = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orgId = new mongoose.Types.ObjectId(req.user!.organizationId);
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      statusCounts,
      totalLeads,
      hotLeads,
      leadsToday,
      followUpsDueToday,
      bookingsToday,
      siteVisitsToday,
      incomeAgg,
      expenseAgg,
      upcomingFollowUps,
      recentActivities,
      callsToday,
      sourceBreakdown,
    ] = await Promise.all([
      Lead.aggregate([
        { $match: { organizationId: orgId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Lead.countDocuments({ organizationId: orgId }),
      Lead.countDocuments({ organizationId: orgId, priority: 'Hot' }),
      Lead.countDocuments({ organizationId: orgId, createdAt: { $gte: startOfToday } }),
      FollowUp.countDocuments({
        organizationId: orgId,
        status: { $in: ['Pending', 'Overdue'] },
      }),
      Booking.countDocuments({
        organizationId: orgId,
        bookingType: { $in: ['Unit Reservation', 'Deal Booking'] },
      }),
      Booking.countDocuments({
        organizationId: orgId,
        bookingType: 'Site Visit',
      }),
      Income.aggregate([
        { $match: { organizationId: orgId } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate([
        { $match: { organizationId: orgId } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      FollowUp.find({
        organizationId: orgId,
        status: { $in: ['Pending', 'Overdue'] },
      })
        .sort({ dueDate: 1 })
        .limit(5)
        .populate('leadId', 'name phone propertyInterest')
        .populate('assignedTo', 'name'),
      LeadActivity.find({ organizationId: orgId })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('leadId', 'name')
        .populate('userId', 'name'),
      Call.countDocuments({ organizationId: orgId, calledAt: { $gte: startOfToday } }),
      Lead.aggregate([
        { $match: { organizationId: orgId } },
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const byStatus: Record<string, number> = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Negotiation: 0,
      Converted: 0,
      Lost: 0,
    };

    for (const row of statusCounts) {
      if (typeof row._id === 'string') {
        byStatus[row._id] = row.count as number;
      }
    }

    const totalIncome = (incomeAgg[0]?.total as number | undefined) ?? 0;
    const totalExpenses = (expenseAgg[0]?.total as number | undefined) ?? 0;

    res.json({
      success: true,
      data: {
        leadSummary: {
          totalLeads,
          newLeads: byStatus.New,
          contactedLeads: byStatus.Contacted,
          qualifiedLeads: byStatus.Qualified,
          negotiationLeads: byStatus.Negotiation,
          convertedLeads: byStatus.Converted,
          lostLeads: byStatus.Lost,
          hotLeads,
          pendingFollowUps: followUpsDueToday,
        },
        todaysActivity: {
          leadsAdded: leadsToday,
          followUps: followUpsDueToday,
          bookings: bookingsToday,
          siteVisits: siteVisitsToday,
          callsLogged: callsToday,
        },
        revenueOverview: {
          totalIncome,
          totalExpenses,
          netBalance: totalIncome - totalExpenses,
        },
        pipelineChart: [
          { stage: 'New', count: byStatus.New },
          { stage: 'Contacted', count: byStatus.Contacted },
          { stage: 'Qualified', count: byStatus.Qualified },
          { stage: 'Negotiation', count: byStatus.Negotiation },
          { stage: 'Converted', count: byStatus.Converted },
          { stage: 'Lost', count: byStatus.Lost },
        ],
        sourceChart: sourceBreakdown.map((item) => ({
          source: (item._id as string) || 'Other',
          count: item.count as number,
        })),
        upcomingFollowUps,
        recentActivities,
      },
    });
  } catch (error) {
    next(error);
  }
};
