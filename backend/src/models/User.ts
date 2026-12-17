import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IUser extends Document {
  organizationId: Types.ObjectId;
  roleId: Types.ObjectId;
  teamId?: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  designation?: string;
  territory?: string;
  monthlyTarget: number;
  isActive: boolean;
  lastLoginAt?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  notificationPreferences: {
    emailAlerts: boolean;
    followUpReminders: boolean;
    leadAssignmentAlerts: boolean;
    bookingUpdates: boolean;
    dailyDigest: boolean;
  };
  securitySettings: {
    twoFactorEnabled: boolean;
    loginAlerts: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },
    designation: { type: String, trim: true },
    territory: { type: String, trim: true },
    monthlyTarget: { type: Number, default: 10 },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    passwordResetToken: { type: String },
    passwordResetExpires: { type: Date },
    notificationPreferences: {
      emailAlerts: { type: Boolean, default: true },
      followUpReminders: { type: Boolean, default: true },
      leadAssignmentAlerts: { type: Boolean, default: true },
      bookingUpdates: { type: Boolean, default: true },
      dailyDigest: { type: Boolean, default: false },
    },
    securitySettings: {
      twoFactorEnabled: { type: Boolean, default: false },
      loginAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.index({ organizationId: 1, isActive: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
