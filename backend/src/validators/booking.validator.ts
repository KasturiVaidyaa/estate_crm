import { z } from 'zod';

export const createBookingSchema = z.object({
  leadId: z.string().optional().or(z.literal('')),
  propertyId: z.string().optional().or(z.literal('')),
  customerName: z.string().min(2, 'Customer name is required').max(100),
  customerEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  customerPhone: z.string().min(7, 'Customer phone is required').max(24),
  propertyTitle: z.string().min(2, 'Property title is required').max(160),
  unitDetails: z.string().max(120).optional(),
  bookingType: z.enum(['Site Visit', 'Unit Reservation', 'Deal Booking']).default('Site Visit'),
  bookingDate: z.string().min(1, 'Booking date is required'),
  viewingSchedule: z.string().optional().or(z.literal('')),
  bookingAmount: z.coerce.number().min(0).default(0),
  totalDealValue: z.coerce.number().min(0).default(0),
  status: z
    .enum(['Scheduled', 'Confirmed', 'Pending Payment', 'Completed', 'Cancelled'])
    .default('Scheduled'),
  notes: z.string().max(1000).optional(),
});

export const updateBookingSchema = createBookingSchema.partial();

export const createPropertySchema = z.object({
  title: z.string().min(2).max(160),
  projectName: z.string().min(2).max(120),
  type: z.enum(['Apartment', 'Villa', 'Commercial', 'Plot', 'Penthouse', 'Studio']).default('Apartment'),
  location: z.string().min(2).max(120),
  city: z.string().min(2).max(80),
  price: z.coerce.number().min(0),
  areaSqFt: z.coerce.number().min(0).default(1200),
  unitNumber: z.string().max(40).optional(),
  status: z.enum(['Available', 'Reserved', 'Booked', 'Sold']).default('Available'),
  description: z.string().max(1000).optional(),
});
