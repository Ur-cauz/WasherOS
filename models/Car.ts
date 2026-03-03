import mongoose, { Schema } from 'mongoose';

const CarSchema = new Schema(
  {
    carId: { type: String, required: true, unique: true },
    ownerName: { type: String, required: true },
    flatNumber: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    monthlyPrice: { type: Number, required: true },
    qrData: { type: String, required: true },
    lastServiceAt: { type: String }
  },
  { timestamps: true }
);

export const CarModel = mongoose.models.Car || mongoose.model('Car', CarSchema);
