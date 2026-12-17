import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILeadSource extends Document {
  organizationId: Types.ObjectId;
  name: string;
  channelType: 'Website' | 'WhatsApp' | 'Meta Ads' | 'Google Ads' | 'Portal' | 'Referral' | 'Walk-in' | 'Other';
  isActive: boolean;
  leadsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const leadSourceSchema = new Schema<ILeadSource>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true },
    channelType: {
      type: String,
      enum: ['Website', 'WhatsApp', 'Meta Ads', 'Google Ads', 'Portal', 'Referral', 'Walk-in', 'Other'],
      default: 'Website',
    },
    isActive: { type: Boolean, default: true },
    leadsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

leadSourceSchema.index({ organizationId: 1, name: 1 }, { unique: true });

export const LeadSource = mongoose.model<ILeadSource>('LeadSource', leadSourceSchema);
