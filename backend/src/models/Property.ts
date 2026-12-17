import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProperty extends Document {
  organizationId: Types.ObjectId;
  title: string;
  projectName: string;
  type: 'Apartment' | 'Villa' | 'Commercial' | 'Plot' | 'Penthouse' | 'Studio';
  location: string;
  city: string;
  price: number;
  areaSqFt: number;
  unitNumber?: string;
  status: 'Available' | 'Reserved' | 'Booked' | 'Sold';
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const propertySchema = new Schema<IProperty>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    title: { type: String, required: true, trim: true },
    projectName: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Apartment', 'Villa', 'Commercial', 'Plot', 'Penthouse', 'Studio'],
      default: 'Apartment',
    },
    location: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    areaSqFt: { type: Number, default: 1200, min: 0 },
    unitNumber: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Booked', 'Sold'],
      default: 'Available',
    },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Property = mongoose.model<IProperty>('Property', propertySchema);
