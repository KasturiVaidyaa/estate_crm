import { z } from 'zod';

export const createFollowUpSchema = z.object({
  leadId: z.string().min(1, 'Lead is required'),
  assignedTo: z.string().optional(),
  title: z.string().min(2, 'Title is required').max(160),
  description: z.string().max(1000).optional(),
  type: z.enum(['Call', 'WhatsApp', 'Email', 'Site Visit', 'Meeting', 'Task']).default('Call'),
  dueDate: z.string().min(1, 'Due date is required'),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
});

export const updateFollowUpSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  description: z.string().max(1000).optional(),
  type: z.enum(['Call', 'WhatsApp', 'Email', 'Site Visit', 'Meeting', 'Task']).optional(),
  dueDate: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
  status: z.enum(['Pending', 'Completed', 'Overdue', 'Cancelled']).optional(),
  completionNotes: z.string().max(1000).optional(),
});

export const createAutomationRuleSchema = z.object({
  name: z.string().min(2, 'Rule name is required').max(120),
  description: z.string().min(5, 'Description is required').max(500),
  trigger: z.enum(['LeadCreated', 'LeadStatusChanged', 'FollowUpOverdue', 'BookingCreated']),
  triggerCondition: z.string().max(200).optional(),
  actionType: z.enum([
    'AssignRoundRobin',
    'CreateFollowUpTask',
    'SendNotification',
    'EscalateToManager',
  ]),
  delayMinutes: z.coerce.number().min(0).max(43200).default(0),
  isActive: z.boolean().default(true),
});
