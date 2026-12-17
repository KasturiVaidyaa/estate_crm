import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAutomationRule extends Document {
  organizationId: Types.ObjectId;
  name: string;
  description: string;
  trigger: 'LeadCreated' | 'LeadStatusChanged' | 'FollowUpOverdue' | 'BookingCreated';
  triggerCondition?: string;
  actionType: 'AssignRoundRobin' | 'CreateFollowUpTask' | 'SendNotification' | 'EscalateToManager';
  delayMinutes: number;
  isActive: boolean;
  executionCount: number;
  lastExecutedAt?: Date;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const automationRuleSchema = new Schema<IAutomationRule>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    trigger: {
      type: String,
      enum: ['LeadCreated', 'LeadStatusChanged', 'FollowUpOverdue', 'BookingCreated'],
      required: true,
    },
    triggerCondition: { type: String, trim: true },
    actionType: {
      type: String,
      enum: ['AssignRoundRobin', 'CreateFollowUpTask', 'SendNotification', 'EscalateToManager'],
      required: true,
    },
    delayMinutes: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    executionCount: { type: Number, default: 0 },
    lastExecutedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const AutomationRule = mongoose.model<IAutomationRule>('AutomationRule', automationRuleSchema);
