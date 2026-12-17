import mongoose, { Document, Schema, Types } from 'mongoose';

export interface INotification extends Document {
  organizationId: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  message: string;
  type: 'Lead' | 'FollowUp' | 'Booking' | 'Automation' | 'Team' | 'Security';
  isRead: boolean;
  link?: string;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Lead', 'FollowUp', 'Booking', 'Automation', 'Team', 'Security'],
      default: 'Lead',
    },
    isRead: { type: Boolean, default: false },
    link: { type: String, trim: true },
  },
  { timestamps: true }
);

notificationSchema.index({ organizationId: 1, userId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
