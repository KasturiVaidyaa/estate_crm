import { Types } from 'mongoose';
import { AutomationRule } from '../models/AutomationRule';
import { FollowUp } from '../models/FollowUp';
import { ILead } from '../models/Lead';
import { LeadActivity } from '../models/LeadActivity';
import { Notification } from '../models/Notification';
import { User } from '../models/User';

export const executeLeadCreatedAutomations = async (
  organizationId: string,
  lead: ILead,
  actorUserId?: string
): Promise<void> => {
  const rules = await AutomationRule.find({
    organizationId,
    trigger: 'LeadCreated',
    isActive: true,
  });

  for (const rule of rules) {
    if (rule.actionType === 'CreateFollowUpTask') {
      const targetUserId =
        lead.assignedTo ??
        (actorUserId ? new Types.ObjectId(actorUserId) : undefined) ??
        (await User.findOne({ organizationId, isActive: true }).select('_id'))?._id;

      if (targetUserId) {
        const dueDate = new Date(Date.now() + Math.max(rule.delayMinutes, 30) * 60 * 1000);
        await FollowUp.create({
          organizationId,
          leadId: lead._id,
          assignedTo: targetUserId,
          title: `Initial follow-up with ${lead.name}`,
          description: `Automated task triggered by rule: ${rule.name}`,
          type: 'Call',
          dueDate,
          priority: lead.priority === 'Hot' ? 'Urgent' : 'High',
          status: 'Pending',
          automatedByRuleId: rule._id,
        });

        await LeadActivity.create({
          organizationId,
          leadId: lead._id,
          userId: targetUserId,
          type: 'Automation',
          title: `Automation: ${rule.name}`,
          description: `Scheduled follow-up task due at ${dueDate.toLocaleString()}`,
        });
      }
    }

    if (rule.actionType === 'SendNotification' && lead.assignedTo) {
      await Notification.create({
        organizationId,
        userId: lead.assignedTo,
        title: `New Lead Assigned: ${lead.name}`,
        message: `${lead.propertyInterest} in ${lead.location} (${lead.source})`,
        type: 'Automation',
        link: '/app/leads',
      });
    }

    rule.executionCount += 1;
    rule.lastExecutedAt = new Date();
    await rule.save();
  }
};
