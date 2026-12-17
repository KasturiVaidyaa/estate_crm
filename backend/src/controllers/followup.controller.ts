import { NextFunction, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { AutomationRule } from '../models/AutomationRule';
import { FollowUp } from '../models/FollowUp';
import { Lead } from '../models/Lead';
import { LeadActivity } from '../models/LeadActivity';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../types';

export const getFollowUps = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const { status } = req.query as { status?: string };

    // Auto-flag overdue pending follow-ups
    await FollowUp.updateMany(
      {
        organizationId,
        status: 'Pending',
        dueDate: { $lt: new Date() },
      },
      { $set: { status: 'Overdue' } }
    );

    const filter: Record<string, unknown> = { organizationId };
    if (status && status !== 'All') filter.status = status;

    const [followUps, rules] = await Promise.all([
      FollowUp.find(filter)
        .sort({ dueDate: 1 })
        .populate('leadId', 'name phone email propertyInterest status')
        .populate('assignedTo', 'name email designation'),
      AutomationRule.find({ organizationId }).sort({ createdAt: -1 }),
    ]);

    res.json({
      success: true,
      data: { followUps, automationRules: rules },
    });
  } catch (error) {
    next(error);
  }
};

export const createFollowUp = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const body = req.body as {
      leadId: string;
      assignedTo?: string;
      title: string;
      description?: string;
      type: 'Call' | 'WhatsApp' | 'Email' | 'Site Visit' | 'Meeting' | 'Task';
      dueDate: string;
      priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    };

    const lead = await Lead.findOne({ _id: body.leadId, organizationId });
    if (!lead) {
      return next(new AppError('Lead not found in organization', 404));
    }

    const assigneeId = body.assignedTo || lead.assignedTo?.toString() || req.user!.userId;

    const followUp = await FollowUp.create({
      organizationId,
      leadId: lead._id,
      assignedTo: assigneeId,
      createdBy: req.user!.userId,
      title: body.title,
      description: body.description,
      type: body.type,
      dueDate: new Date(body.dueDate),
      priority: body.priority,
      status: 'Pending',
    });

    await LeadActivity.create({
      organizationId,
      leadId: lead._id,
      userId: req.user!.userId,
      type: 'FollowUp',
      title: `Follow-up Scheduled (${body.type})`,
      description: `${body.title} due on ${new Date(body.dueDate).toLocaleString()}`,
    });

    await Notification.create({
      organizationId,
      userId: assigneeId,
      title: `Follow-up Reminder: ${lead.name}`,
      message: `${body.title} scheduled for ${new Date(body.dueDate).toLocaleString()}`,
      type: 'FollowUp',
      link: '/app/followups',
    });

    const populated = await FollowUp.findById(followUp._id)
      .populate('leadId', 'name phone email propertyInterest status')
      .populate('assignedTo', 'name email designation');

    res.status(201).json({
      success: true,
      message: 'Follow-up scheduled successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateFollowUp = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.user!.organizationId;
    const updates = { ...(req.body as Record<string, unknown>) };

    if (typeof updates.dueDate === 'string' && updates.dueDate) {
      updates.dueDate = new Date(updates.dueDate);
    }
    if (updates.status === 'Completed') {
      updates.completedAt = new Date();
    }

    const updated = await FollowUp.findOneAndUpdate(
      { _id: req.params.id, organizationId },
      { $set: updates },
      { new: true }
    )
      .populate('leadId', 'name phone email propertyInterest status')
      .populate('assignedTo', 'name email designation');

    if (!updated) {
      return next(new AppError('Follow-up not found', 404));
    }

    res.json({
      success: true,
      message: 'Follow-up updated',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const createAutomationRule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rule = await AutomationRule.create({
      ...(req.body as Record<string, unknown>),
      organizationId: req.user!.organizationId,
      createdBy: req.user!.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Automation rule created',
      data: rule,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleAutomationRule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rule = await AutomationRule.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    });

    if (!rule) {
      return next(new AppError('Automation rule not found', 404));
    }

    rule.isActive = !rule.isActive;
    await rule.save();

    res.json({
      success: true,
      message: `Rule ${rule.isActive ? 'activated' : 'paused'}`,
      data: rule,
    });
  } catch (error) {
    next(error);
  }
};
