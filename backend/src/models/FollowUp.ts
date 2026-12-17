import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IFollowUp extends Document {
  organizationId: Types.ObjectId;
  leadId: Types.ObjectId;
  assignedTo: Types.ObjectId;
  createdBy?: Types.ObjectId;
  title: string;
  description?: string;
  type: 'Call' | 'WhatsApp' | 'Email' | 'Site Visit' | 'Meeting' | 'Task';
  dueDate: Date;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Pending' | 'Completed' | 'Overdue' | 'Cancelled';
  completedAt?: Date;
  completionNotes?: string;
  automatedByRuleId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const followUpSchema = new Schema<IFollowUp>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    type: {
      type: String,
      enum: ['Call', 'WhatsApp', 'Email', 'Site Visit', 'Meeting', 'Task'],
      default: 'Call',
    },
    dueDate: { type: Date, required: true, index: true },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Overdue', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    completedAt: { type: Date },
    completionNotes: { type: String, trim: true },
    automatedByRuleId: { type: Schema.Types.ObjectId, ref: 'AutomationRule' },
  },
  { timestamps: true }
);

followUpSchema.index({ organizationId: 1, status: 1, dueDate: 1 });

export const FollowUp = mongoose.model<IFollowUp>('FollowUp', followUpSchema);
