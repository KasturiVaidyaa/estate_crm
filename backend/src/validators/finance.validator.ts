import { z } from 'zod';

export const createIncomeSchema = z.object({
  title: z.string().min(2, 'Title is required').max(140),
  category: z
    .enum([
      'Booking Commission',
      'Brokerage Fee',
      'Token Amount',
      'Consultation Fee',
      'Developer Payout',
      'Other',
    ])
    .default('Booking Commission'),
  amount: z.coerce.number().positive('Amount must be greater than zero'),
  date: z.string().min(1, 'Date is required'),
  paymentMethod: z.enum(['Bank Transfer', 'UPI', 'Cheque', 'Card', 'Cash']).default('Bank Transfer'),
  referenceNumber: z.string().max(80).optional(),
  bookingId: z.string().optional().or(z.literal('')),
  notes: z.string().max(500).optional(),
});

export const createExpenseSchema = z.object({
  title: z.string().min(2, 'Title is required').max(140),
  category: z
    .enum([
      'Marketing & Ads',
      'Salaries & Incentives',
      'Office Rent',
      'Software & CRM',
      'Travel & Site Visits',
      'Utilities',
      'Other',
    ])
    .default('Marketing & Ads'),
  amount: z.coerce.number().positive('Amount must be greater than zero'),
  date: z.string().min(1, 'Date is required'),
  paymentMethod: z.enum(['Bank Transfer', 'UPI', 'Cheque', 'Card', 'Cash']).default('Bank Transfer'),
  vendor: z.string().max(120).optional(),
  referenceNumber: z.string().max(80).optional(),
  notes: z.string().max(500).optional(),
});
