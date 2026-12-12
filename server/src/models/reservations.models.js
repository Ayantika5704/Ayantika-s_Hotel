import mongoose, { Schema } from 'mongoose';
import { RESERVATION_STATUSES } from '../constants.js';

const reservationSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    table: {
      type: Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
    },
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
    date: {
      type: Date,
      required: [true, 'Reservation date is required'],
    },
    time: {
      type: String,
      required: [true, 'Reservation time is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: RESERVATION_STATUSES,
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

export const Reservation = mongoose.model('Reservation', reservationSchema);
