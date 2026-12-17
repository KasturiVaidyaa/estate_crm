import { z } from 'zod';

export const demoRequestSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(100),
  workEmail: z.string().email('Valid work email is required'),
  countryCode: z.string().min(2).max(20).default('+91 (IN)'),
  mobileNumber: z.string().min(7, 'Valid mobile number is required').max(20),
  companyName: z.string().min(2, 'Company name is required').max(120),
  preferredDate: z.string().min(4, 'Preferred date is required'),
  timeSlot: z.string().min(2, 'Please select a time slot (IST)'),
  notes: z.string().max(500).optional(),
});

export const contactEnquirySchema = z.object({
  name: z.string().min(2, 'Name is required').max(100),
  email: z.string().email('Valid email is required'),
  phone: z.string().max(24).optional(),
  company: z.string().max(120).optional(),
  subject: z.string().min(2, 'Subject is required').max(160),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000),
});
