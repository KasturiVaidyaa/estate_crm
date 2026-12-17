import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITeam extends Document {
  organizationId: Types.ObjectId;
  name: string;
  description?: string;
  territory?: string;
  managerId?: Types.ObjectId;
  memberIds: Types.ObjectId[];
  monthlyQuota: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const teamSchema = new Schema<ITeam>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    territory: { type: String, trim: true },
    managerId: { type: Schema.Types.ObjectId, ref: 'User' },
    memberIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    monthlyQuota: { type: Number, default: 50 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

teamSchema.index({ organizationId: 1, name: 1 }, { unique: true });

export const Team = mongoose.model<ITeam>('Team', teamSchema);
