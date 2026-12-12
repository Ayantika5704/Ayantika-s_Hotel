import { User } from '../models/user.models.js';
import { COOKIE_OPTIONS } from '../constants.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    isOnline: user.isOnline,
    role: 'user',
    createdAt: user.createdAt,
  };
}

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name?.trim() || !email?.trim() || !password) {
    throw new ApiError(400, 'Name, email, and password are required.');
  }

  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    isOnline: true,
  });

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return res
    .status(201)
    .cookie('userAccessToken', accessToken, COOKIE_OPTIONS)
    .json(
      new ApiResponse(201, { user: sanitizeUser(user) }, 'Account created successfully')
    );
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email?.trim() || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const valid = await user.isPasswordCorrect(password);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  user.isOnline = true;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .cookie('userAccessToken', accessToken, COOKIE_OPTIONS)
    .json(new ApiResponse(200, { user: sanitizeUser(user) }, 'Signed in successfully'));
});

export const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $set: { isOnline: false, refreshToken: '' },
  });

  return res
    .status(200)
    .clearCookie('userAccessToken', { ...COOKIE_OPTIONS, maxAge: 0 })
    .json(new ApiResponse(200, null, 'Signed out successfully'));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { user: sanitizeUser(req.user) }, 'Current customer fetched'));
});
