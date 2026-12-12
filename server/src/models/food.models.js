import mongoose, { Schema } from 'mongoose';
import { DIETARY_TAGS, FOOD_CATEGORIES } from '../constants.js';

const foodSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Dish description is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: FOOD_CATEGORIES,
      required: [true, 'Category is required'],
    },
    dietaryTags: {
      type: [String],
      enum: DIETARY_TAGS,
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be non-negative'],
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

export const Food = mongoose.model('Food', foodSchema);
