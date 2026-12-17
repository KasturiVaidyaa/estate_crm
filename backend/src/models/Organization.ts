import mongoose, { Document, Schema } from 'mongoose';

export interface IOrganization extends Document {
  name: string;
  slug: string;
  industry: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country: string;
  timezone: string;
  currency: string;
  website?: string;
  settings: {
    autoAssignLeads: boolean;
    duplicateCheckEnabled: boolean;
    defaultFollowUpHours: number;
    requireTwoFactorForAdmins: boolean;
    sessionTimeoutMinutes: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    industry: { type: String, default: 'Real Estate', trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    country: { type: String, default: 'India', trim: true },
    timezone: { type: String, default: 'Asia/Kolkata', trim: true },
    currency: { type: String, default: 'INR', trim: true },
    website: { type: String, trim: true },
    settings: {
      autoAssignLeads: { type: Boolean, default: true },
      duplicateCheckEnabled: { type: Boolean, default: true },
      defaultFollowUpHours: { type: Number, default: 24 },
      requireTwoFactorForAdmins: { type: Boolean, default: false },
      sessionTimeoutMinutes: { type: Number, default: 480 },
    },
  },
  { timestamps: true }
);

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
