import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IExpense extends Document {
  organizationId: Types.ObjectId;
  title: string;
  category: 'Marketing & Ads' | 'Salaries & Incentives' | 'Office Rent' | 'Software & CRM' | 'Travel & Site Visits' | 'Utilities' | 'Other';
  amount: number;
  date: Date;
  paymentMethod: 'Bank Transfer' | 'UPI' | 'Cheque' | 'Card' | 'Cash';
  vendor?: string;
  referenceNumber?: string;
  recordedBy?: Types.ObjectId;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Marketing & Ads',
        'Salaries & Incentives',
        'Office Rent',
        'Software & CRM',
        'Travel & Site Visits',
        'Utilities',
        'Other',
      ],
      default: 'Marketing & Ads',
    },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true, default: Date.now },
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer', 'UPI', 'Cheque', 'Card', 'Cash'],
      default: 'Bank Transfer',
    },
    vendor: { type: String, trim: true },
    referenceNumber: { type: String, trim: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

expenseSchema.index({ organizationId: 1, date: -1 });

export const Expense = mongoose.model<IExpense>('Expense', expenseSchema);
