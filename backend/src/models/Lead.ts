import mongoose, { Document, Schema, Types } from 'mongoose';
import { LeadPriority, LeadStatus } from '../types';

export interface ILead extends Document {
  organizationId: Types.ObjectId;
  name: string;
  email?: string;
  phone: string;
  company?: string;
  source: string;
  sourceId?: Types.ObjectId;
  propertyInterest: string;
  budget: number;
  budgetLabel?: string;
  location: string;
  assignedTo?: Types.ObjectId;
  status: LeadStatus;
  priority: LeadPriority;
  score: number;
  followUpDate?: Date;
  notes?: string;
  tags: string[];
  convertedValue?: number;
  convertedAt?: Date;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    source: { type: String, required: true, default: 'Website', trim: true },
    sourceId: { type: Schema.Types.ObjectId, ref: 'LeadSource' },
    propertyInterest: { type: String, required: true, trim: true },
    budget: { type: Number, default: 0, min: 0 },
    budgetLabel: { type: String, trim: true },
    location: { type: String, required: true, trim: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Negotiation', 'Converted', 'Lost'],
      default: 'New',
      index: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Hot'],
      default: 'Medium',
    },
    score: { type: Number, default: 65, min: 0, max: 100 },
    followUpDate: { type: Date },
    notes: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
    convertedValue: { type: Number, min: 0 },
    convertedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

leadSchema.index({ organizationId: 1, status: 1, createdAt: -1 });
leadSchema.index({ organizationId: 1, phone: 1 });

export const Lead = mongoose.model<ILead>('Lead', leadSchema);
