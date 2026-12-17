import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBooking extends Document {
  organizationId: Types.ObjectId;
  bookingCode: string;
  leadId?: Types.ObjectId;
  propertyId?: Types.ObjectId;
  assignedTo?: Types.ObjectId;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  propertyTitle: string;
  unitDetails?: string;
  bookingType: 'Site Visit' | 'Unit Reservation' | 'Deal Booking';
  bookingDate: Date;
  viewingSchedule?: Date;
  bookingAmount: number;
  totalDealValue: number;
  status: 'Scheduled' | 'Confirmed' | 'Pending Payment' | 'Completed' | 'Cancelled';
  notes?: string;
  history: Array<{
    action: string;
    status: string;
    note?: string;
    updatedBy?: Types.ObjectId;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    bookingCode: { type: String, required: true, trim: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property' },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, lowercase: true },
    customerPhone: { type: String, required: true, trim: true },
    propertyTitle: { type: String, required: true, trim: true },
    unitDetails: { type: String, trim: true },
    bookingType: {
      type: String,
      enum: ['Site Visit', 'Unit Reservation', 'Deal Booking'],
      default: 'Site Visit',
    },
    bookingDate: { type: Date, required: true },
    viewingSchedule: { type: Date },
    bookingAmount: { type: Number, default: 0, min: 0 },
    totalDealValue: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['Scheduled', 'Confirmed', 'Pending Payment', 'Completed', 'Cancelled'],
      default: 'Scheduled',
      index: true,
    },
    notes: { type: String, trim: true },
    history: [
      {
        action: { type: String, required: true },
        status: { type: String, required: true },
        note: { type: String },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

bookingSchema.index({ organizationId: 1, bookingCode: 1 }, { unique: true });

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
