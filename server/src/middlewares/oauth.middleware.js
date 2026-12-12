import jwt from 'jsonwebtoken';
import { env } from '../configs/env.js';
import { User } from '../models/user.models.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const verifyUser = asyncHandler(async (req, _res, next) => {
  const token =
    req.cookies?.userAccessToken ||
    req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    throw new ApiError(401, 'Authentication required. Please sign in.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.accessTokenSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired session token.');
  }

  if (decoded?.role !== 'user') {
    throw new ApiError(403, 'Customer access required.');
  }

  const user = await User.findById(decoded._id).select('-password -refreshToken');
  if (!user) {
    throw new ApiError(401, 'User account not found.');
  }

  req.user = user;
  next();
});
