import { NextFunction, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { Lead } from '../models/Lead';
import { LeadActivity } from '../models/LeadActivity';
import { LeadSource } from '../models/LeadSource';
import { Notification } from '../models/Notification';
import { User } from '../models/User';
import { recordAuditLog } from '../services/audit.service';
import { executeLeadCreatedAutomations } from '../services/automation.service';
import { AuthRequest } from '../types';

export const getLeads = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const {
      search,
      status,
      priority,
      source,
      assignedTo,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = '1',
      limit = '20',
    } = req.query as Record<string, string | undefined>;

    const filter: Record<string, unknown> = { organizationId };

    if (status && status !== 'All') filter.status = status;
    if (priority && priority !== 'All') filter.priority = priority;
    if (source && source !== 'All') filter.source = source;
    if (assignedTo && assignedTo !== 'All') filter.assignedTo = assignedTo;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { propertyInterest: regex },
        { location: regex },
        { company: regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const allowedSortFields = new Set([
      'createdAt',
      'budget',
      'score',
      'followUpDate',
      'name',
      'status',
    ]);
    const safeSortField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';
    const safeSortOrder = sortOrder === 'asc' ? 1 : -1;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort({ [safeSortField]: safeSortOrder })
        .skip(skip)
        .limit(limitNum)
        .populate('assignedTo', 'name email designation'),
      Lead.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        leads,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const lead = await Lead.findOne({ _id: req.params.id, organizationId }).populate(
      'assignedTo',
      'name email phone designation'
    );

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    const activities = await LeadActivity.find({ organizationId, leadId: lead._id })
      .sort({ createdAt: -1 })
      .populate('userId', 'name email');

    res.json({
      success: true,
      data: { lead, activities },
    });
  } catch (error) {
    next(error);
  }
};

export const createLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const body = req.body as Record<string, unknown>;

    const assignedTo =
      typeof body.assignedTo === 'string' && body.assignedTo.trim()
        ? body.assignedTo.trim()
        : undefined;

    if (assignedTo) {
      const assignee = await User.findOne({ _id: assignedTo, organizationId, isActive: true });
      if (!assignee) {
        return next(new AppError('Assigned employee not found in this organization', 400));
      }
    }

    const lead = await Lead.create({
      ...body,
      organizationId,
      email: typeof body.email === 'string' && body.email.trim() ? body.email.trim() : undefined,
      assignedTo,
      followUpDate:
        typeof body.followUpDate === 'string' && body.followUpDate.trim()
          ? new Date(body.followUpDate)
          : undefined,
      createdBy: req.user!.userId,
    });

    await LeadSource.updateOne(
      { organizationId, name: lead.source },
      { $inc: { leadsCount: 1 } }
    );

    await LeadActivity.create({
      organizationId,
      leadId: lead._id,
      userId: req.user!.userId,
      type: 'Created',
      title: 'Lead Created',
      description: `Added from ${lead.source} for ${lead.propertyInterest} in ${lead.location}`,
    });

    await executeLeadCreatedAutomations(organizationId, lead, req.user!.userId);

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'CREATE_LEAD',
      resource: 'Lead',
      resourceId: lead._id.toString(),
      details: { name: lead.name, source: lead.source },
    });

    const populated = await Lead.findById(lead._id).populate(
      'assignedTo',
      'name email designation'
    );

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const existing = await Lead.findOne({ _id: req.params.id, organizationId });
    if (!existing) {
      return next(new AppError('Lead not found', 404));
    }

    const updates = { ...(req.body as Record<string, unknown>) };
    const previousStatus = existing.status;

    if (updates.assignedTo === '') updates.assignedTo = undefined;
    if (updates.email === '') updates.email = undefined;
    if (typeof updates.followUpDate === 'string') {
      updates.followUpDate = updates.followUpDate ? new Date(updates.followUpDate) : undefined;
    }

    if (updates.status === 'Converted' && previousStatus !== 'Converted') {
      updates.convertedAt = new Date();
      if (!updates.convertedValue && existing.budget) {
        updates.convertedValue = existing.budget;
      }
    }

    const updated = await Lead.findOneAndUpdate(
      { _id: req.params.id, organizationId },
      { $set: updates },
      { new: true }
    ).populate('assignedTo', 'name email designation');

    if (updated && updates.status && updates.status !== previousStatus) {
      await LeadActivity.create({
        organizationId,
        leadId: updated._id,
        userId: req.user!.userId,
        type: 'StatusChange',
        title: 'Status Updated',
        description: `Stage moved from ${previousStatus} to ${updated.status}`,
      });
    }

    res.json({
      success: true,
      message: 'Lead updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const deleted = await Lead.findOneAndDelete({ _id: req.params.id, organizationId });
    if (!deleted) {
      return next(new AppError('Lead not found', 404));
    }

    await LeadActivity.deleteMany({ organizationId, leadId: deleted._id });

    await recordAuditLog({
      organizationId,
      userId: req.user!.userId,
      userEmail: req.user!.email,
      action: 'DELETE_LEAD',
      resource: 'Lead',
      resourceId: deleted._id.toString(),
      details: { name: deleted.name },
    });

    res.json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const assignLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const { assignedTo } = req.body as { assignedTo: string };

    const assignee = await User.findOne({ _id: assignedTo, organizationId, isActive: true });
    if (!assignee) {
      return next(new AppError('Target team member not found or inactive', 404));
    }

    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, organizationId },
      { $set: { assignedTo: assignee._id } },
      { new: true }
    ).populate('assignedTo', 'name email designation');

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    await LeadActivity.create({
      organizationId,
      leadId: lead._id,
      userId: req.user!.userId,
      type: 'Assignment',
      title: 'Lead Assigned',
      description: `Assigned to ${assignee.name}`,
    });

    await Notification.create({
      organizationId,
      userId: assignee._id,
      title: `Lead Assigned: ${lead.name}`,
      message: `${lead.propertyInterest} (${lead.location}) was assigned to you.`,
      type: 'Lead',
      link: '/app/leads',
    });

    res.json({
      success: true,
      message: `Lead assigned to ${assignee.name}`,
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

export const addLeadNote = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const { note } = req.body as { note: string };

    const lead = await Lead.findOne({ _id: req.params.id, organizationId });
    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    const activity = await LeadActivity.create({
      organizationId,
      leadId: lead._id,
      userId: req.user!.userId,
      type: 'Note',
      title: 'Note Added',
      description: note,
    });

    res.status(201).json({
      success: true,
      message: 'Note added to lead timeline',
      data: activity,
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadSources = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sources = await LeadSource.find({
      organizationId: req.user!.organizationId,
    }).sort({ name: 1 });

    res.json({ success: true, data: sources });
  } catch (error) {
    next(error);
  }
};
