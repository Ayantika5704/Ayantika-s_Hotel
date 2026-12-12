import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../configs/env.js';

const restaurantSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    address: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    opening_Time: {
      type: String,
      default: '12:00 PM',
      trim: true,
    },
    closing_Time: {
      type: String,
      default: '11:30 PM',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    fileId: {
      type: String,
      default: '',
    },
    refreshToken: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

restaurantSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

restaurantSchema.methods.isPasswordCorrect = async function (password) {
  return bcrypt.compare(password, this.password);
};

restaurantSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      name: this.name,
      role: 'restaurant',
    },
    env.accessTokenSecret,
    { expiresIn: env.accessTokenExpiry }
  );
};

restaurantSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      role: 'restaurant',
    },
    env.refreshTokenSecret,
    { expiresIn: env.refreshTokenExpiry }
  );
};

export const Restaurant = mongoose.model('Restaurant', restaurantSchema);
