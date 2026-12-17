import mongoose, { Document, Schema, Types } from 'mongoose';
import { PermissionKey, ROLE_NAMES, RoleName } from '../types';

export interface IRole extends Document {
  organizationId: Types.ObjectId;
  name: RoleName;
  description: string;
  permissions: PermissionKey[];
  isSystemRole: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const roleSchema = new Schema<IRole>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, enum: ROLE_NAMES, required: true },
    description: { type: String, required: true, trim: true },
    permissions: [{ type: String, required: true }],
    isSystemRole: { type: Boolean, default: true },
  },
  { timestamps: true }
);

roleSchema.index({ organizationId: 1, name: 1 }, { unique: true });

export const Role = mongoose.model<IRole>('Role', roleSchema);
