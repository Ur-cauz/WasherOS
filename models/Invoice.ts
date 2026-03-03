import mongoose, { Schema } from 'mongoose';

const InvoiceSchema = new Schema(
  {
    invoiceId: { type: String, required: true, unique: true },
    carId: { type: String, required: true },
    ownerName: { type: String, required: true },
    month: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['paid', 'unpaid'], default: 'unpaid' },
    paidAt: { type: String }
  },
  { timestamps: true }
);

export const InvoiceModel = mongoose.models.Invoice || mongoose.model('Invoice', InvoiceSchema);
