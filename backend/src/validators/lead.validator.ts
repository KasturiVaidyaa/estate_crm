import { z } from 'zod';

export const createLeadSchema = z.object({
  name: z.string().min(2, 'Lead name is required').max(100),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().min(7, 'Phone number is required').max(24),
  company: z.string().max(100).optional(),
  source: z.string().min(1, 'Lead source is required').max(60),
  propertyInterest: z.string().min(2, 'Property interest is required').max(140),
  budget: z.coerce.number().min(0).default(0),
  location: z.string().min(2, 'Location is required').max(120),
  assignedTo: z.string().optional().or(z.literal('')),
  status: z
    .enum(['New', 'Contacted', 'Qualified', 'Negotiation', 'Converted', 'Lost'])
    .default('New'),
  priority: z.enum(['Low', 'Medium', 'High', 'Hot']).default('Medium'),
  score: z.coerce.number().min(0).max(100).optional(),
  followUpDate: z.string().optional().or(z.literal('')),
  notes: z.string().max(2000).optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

export const addLeadNoteSchema = z.object({
  note: z.string().min(1, 'Note cannot be empty').max(2000),
});

export const assignLeadSchema = z.object({
  assignedTo: z.string().min(1, 'Assignee user ID is required'),
});
