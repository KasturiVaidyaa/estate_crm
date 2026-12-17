import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILeadActivity extends Document {
  organizationId: Types.ObjectId;
  leadId: Types.ObjectId;
  userId?: Types.ObjectId;
  type:
    | 'Created'
    | 'StatusChange'
    | 'Assignment'
    | 'Note'
    | 'Call'
    | 'Message'
    | 'FollowUp'
    | 'Booking'
    | 'Automation';
  title: string;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const leadActivitySchema = new Schema<ILeadActivity>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: [
        'Created',
        'StatusChange',
        'Assignment',
        'Note',
        'Call',
        'Message',
        'FollowUp',
        'Booking',
        'Automation',
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

leadActivitySchema.index({ organizationId: 1, leadId: 1, createdAt: -1 });

export const LeadActivity = mongoose.model<ILeadActivity>('LeadActivity', leadActivitySchema);
