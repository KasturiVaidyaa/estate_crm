import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICall extends Document {
  organizationId: Types.ObjectId;
  leadId?: Types.ObjectId;
  userId: Types.ObjectId;
  contactName: string;
  phoneNumber: string;
  direction: 'Outbound' | 'Inbound';
  channel: 'Browser Dialer' | 'Inbound Call' | 'Manual Log';
  durationSeconds: number;
  outcome:
    | 'Connected'
    | 'Demo Booked'
    | 'Site Visit Scheduled'
    | 'Follow-up'
    | 'No Answer'
    | 'Busy'
    | 'Not Interested';
  notes?: string;
  providerStatus: 'Logged Locally' | 'Provider Dispatched' | 'Provider Not Configured';
  externalCallId?: string;
  calledAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const callSchema = new Schema<ICall>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    contactName: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    direction: { type: String, enum: ['Outbound', 'Inbound'], default: 'Outbound' },
    channel: {
      type: String,
      enum: ['Browser Dialer', 'Inbound Call', 'Manual Log'],
      default: 'Manual Log',
    },
    durationSeconds: { type: Number, default: 0, min: 0 },
    outcome: {
      type: String,
      enum: [
        'Connected',
        'Demo Booked',
        'Site Visit Scheduled',
        'Follow-up',
        'No Answer',
        'Busy',
        'Not Interested',
      ],
      default: 'Connected',
    },
    notes: { type: String, trim: true },
    providerStatus: {
      type: String,
      enum: ['Logged Locally', 'Provider Dispatched', 'Provider Not Configured'],
      default: 'Logged Locally',
    },
    externalCallId: { type: String, trim: true },
    calledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

callSchema.index({ organizationId: 1, calledAt: -1 });

export const Call = mongoose.model<ICall>('Call', callSchema);
