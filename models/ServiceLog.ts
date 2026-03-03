import mongoose, { Schema } from 'mongoose';

const ServiceLogSchema = new Schema(
  {
    carId: { type: String, required: true },
    servicedAt: { type: String, required: true },
    method: { type: String, enum: ['scan', 'manual'], required: true },
    note: { type: String }
  },
  { timestamps: true }
);

export const ServiceLogModel =
  mongoose.models.ServiceLog || mongoose.model('ServiceLog', ServiceLogSchema);
