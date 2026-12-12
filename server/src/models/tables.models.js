import mongoose, { Schema } from 'mongoose';
import { TABLE_STATUSES } from '../constants.js';

const tableSchema = new Schema(
  {
    tableNumber: {
      type: Number,
      required: [true, 'Table number is required'],
      min: [1, 'Table number must be at least 1'],
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    floor: {
      type: Number,
      required: [true, 'Floor is required'],
      min: [1, 'Floor must be at least 1'],
    },
    status: {
      type: String,
      enum: TABLE_STATUSES,
      default: 'available',
    },
    image: {
      type: String,
      default: '',
    },
    fileId: {
      type: String,
      default: '',
    },
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
  },
  { timestamps: true }
);

export const Table = mongoose.model('Table', tableSchema);
