import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IMessage extends Document {
  organizationId: Types.ObjectId;
  leadId?: Types.ObjectId;
  userId?: Types.ObjectId;
  contactName: string;
  phoneNumber: string;
  channel: 'WhatsApp' | 'SMS' | 'Email';
  direction: 'Outbound' | 'Inbound';
  body: string;
  deliveryStatus: 'Logged Locally' | 'Queued' | 'Sent via Provider' | 'Provider Not Configured';
  externalMessageId?: string;
  sentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    contactName: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    channel: { type: String, enum: ['WhatsApp', 'SMS', 'Email'], default: 'WhatsApp' },
    direction: { type: String, enum: ['Outbound', 'Inbound'], default: 'Outbound' },
    body: { type: String, required: true, trim: true },
    deliveryStatus: {
      type: String,
      enum: ['Logged Locally', 'Queued', 'Sent via Provider', 'Provider Not Configured'],
      default: 'Logged Locally',
    },
    externalMessageId: { type: String, trim: true },
    sentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

messageSchema.index({ organizationId: 1, sentAt: -1 });

export const Message = mongoose.model<IMessage>('Message', messageSchema);
