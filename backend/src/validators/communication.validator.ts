import { z } from 'zod';

export const createCallSchema = z.object({
  leadId: z.string().optional().or(z.literal('')),
  contactName: z.string().min(2, 'Contact name is required').max(100),
  phoneNumber: z.string().min(7, 'Phone number is required').max(24),
  direction: z.enum(['Outbound', 'Inbound']).default('Outbound'),
  channel: z.enum(['Browser Dialer', 'Inbound Call', 'Manual Log']).default('Manual Log'),
  durationSeconds: z.coerce.number().min(0).max(86400).default(0),
  outcome: z
    .enum([
      'Connected',
      'Demo Booked',
      'Site Visit Scheduled',
      'Follow-up',
      'No Answer',
      'Busy',
      'Not Interested',
    ])
    .default('Connected'),
  notes: z.string().max(1000).optional(),
});

export const createMessageSchema = z.object({
  leadId: z.string().optional().or(z.literal('')),
  contactName: z.string().min(2, 'Contact name is required').max(100),
  phoneNumber: z.string().min(7, 'Phone number is required').max(24),
  channel: z.enum(['WhatsApp', 'SMS', 'Email']).default('WhatsApp'),
  direction: z.enum(['Outbound', 'Inbound']).default('Outbound'),
  body: z.string().min(1, 'Message text is required').max(2000),
});
