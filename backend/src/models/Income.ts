import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IIncome extends Document {
  organizationId: Types.ObjectId;
  title: string;
  category: 'Booking Commission' | 'Brokerage Fee' | 'Token Amount' | 'Consultation Fee' | 'Developer Payout' | 'Other';
  amount: number;
  date: Date;
  paymentMethod: 'Bank Transfer' | 'UPI' | 'Cheque' | 'Card' | 'Cash';
  referenceNumber?: string;
  bookingId?: Types.ObjectId;
  recordedBy?: Types.ObjectId;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const incomeSchema = new Schema<IIncome>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Booking Commission', 'Brokerage Fee', 'Token Amount', 'Consultation Fee', 'Developer Payout', 'Other'],
      default: 'Booking Commission',
    },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true, default: Date.now },
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer', 'UPI', 'Cheque', 'Card', 'Cash'],
      default: 'Bank Transfer',
    },
    referenceNumber: { type: String, trim: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

incomeSchema.index({ organizationId: 1, date: -1 });

export const Income = mongoose.model<IIncome>('Income', incomeSchema);
