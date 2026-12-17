import mongoose, { Document, Schema } from 'mongoose';

export interface IDemoRequest extends Document {
  fullName: string;
  workEmail: string;
  countryCode: string;
  mobileNumber: string;
  companyName: string;
  preferredDate: string;
  timeSlot: string;
  status: 'Pending Confirmation' | 'Confirmed' | 'Completed' | 'Cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const demoRequestSchema = new Schema<IDemoRequest>(
  {
    fullName: { type: String, required: true, trim: true },
    workEmail: { type: String, required: true, lowercase: true, trim: true },
    countryCode: { type: String, default: '+91 (IN)', trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    companyName: { type: String, required: true, trim: true },
    preferredDate: { type: String, required: true, trim: true },
    timeSlot: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Pending Confirmation', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Pending Confirmation',
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const DemoRequest = mongoose.model<IDemoRequest>('DemoRequest', demoRequestSchema);
