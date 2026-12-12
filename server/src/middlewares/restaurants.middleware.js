import jwt from 'jsonwebtoken';
import { env } from '../configs/env.js';
import { Restaurant } from '../models/restaurants.models.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const verifyRestaurants = asyncHandler(async (req, _res, next) => {
  const token =
    req.cookies?.restaurantAccessToken ||
    req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    throw new ApiError(401, 'Restaurant admin authentication required.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.accessTokenSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired restaurant session.');
  }

  if (decoded?.role !== 'restaurant') {
    throw new ApiError(403, 'Restaurant admin privileges required.');
  }

  const restaurant = await Restaurant.findById(decoded._id).select('-password -refreshToken');
  if (!restaurant) {
    throw new ApiError(401, 'Restaurant account not found.');
  }

  req.restaurant = restaurant;
  next();
});
